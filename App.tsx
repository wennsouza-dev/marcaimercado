import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, useNavigate, useParams, Link } from 'react-router-dom';
import { ShoppingList, UserProfile, ShoppingItem, Category } from './types';
import { getStoreData, saveStoreData } from './store';
import { CATEGORY_ICONS, CATEGORY_EMOJIS, MOCK_IMAGES } from './constants';
import { categorizeItem } from './services/geminiService';
import { supabase } from './supabaseClient';

// --- Shared Components ---

const Sidebar: React.FC<{ profile: UserProfile }> = ({ profile }) => (
  <aside className="hidden lg:flex flex-col w-72 bg-white dark:bg-surface-dark border-r border-gray-100 dark:border-gray-800 h-full p-6 justify-between transition-colors">
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary">
          <span className="material-symbols-outlined filled text-2xl">shopping_cart</span>
        </div>
        <div className="flex flex-col">
          <h1 className="text-gray-900 dark:text-white text-xl font-bold leading-tight">MarcAI</h1>
          <p className="text-primary text-xs font-semibold uppercase tracking-wider">Mercado Inteligente</p>
        </div>
      </div>
      <nav className="flex flex-col gap-2">
        <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium text-secondary dark:text-gray-400">
          <span className="material-symbols-outlined">home</span>
          Home
        </Link>
        <Link to="/settings" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors font-medium text-secondary dark:text-gray-400">
          <span className="material-symbols-outlined">settings</span>
          Configurações
        </Link>
      </nav>
    </div>
    <div className="flex items-center gap-3 pt-6 border-t border-gray-100 dark:border-gray-800">
      <div className="bg-center bg-no-repeat bg-cover rounded-full size-10 border-2 border-white dark:border-gray-700 shadow-sm" style={{ backgroundImage: `url(${profile.avatar})` }}></div>
      <div className="flex flex-col">
        <p className="text-sm font-bold text-gray-900 dark:text-white">{profile.name}</p>
        <p className="text-xs text-secondary dark:text-gray-500">{profile.plan}</p>
      </div>
    </div>
  </aside>
);

const Navbar: React.FC<{ title: string; subtitle?: string; onAction?: () => void }> = ({ title, subtitle, onAction }) => (
  <header className="flex items-center justify-between px-6 lg:px-8 py-5 bg-white/80 dark:bg-surface-dark/80 backdrop-blur-sm sticky top-0 z-20 border-b border-gray-100 dark:border-gray-800 transition-colors">
    <div className="flex flex-col">
      <h2 className="text-xl lg:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-secondary dark:text-gray-400 mt-1">{subtitle}</p>}
    </div>
    <div className="flex items-center gap-4">
      <button onClick={onAction} className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 transition-all flex items-center gap-2 transform active:scale-95">
        <span className="material-symbols-outlined text-lg">add</span>
        <span className="hidden sm:inline">Novo Item</span>
      </button>
    </div>
  </header>
);

// --- Pages ---

const HomePage: React.FC<{ lists: ShoppingList[]; onAddList: (title: string) => void; onDeleteList: (id: string) => void }> = ({ lists, onAddList, onDeleteList }) => {
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState('');

  const handleCreate = () => {
    if (newListName.trim()) {
      onAddList(newListName.trim());
      setNewListName('');
      setIsCreating(false);
    }
  }; return (
    <div className="flex flex-col gap-10 p-6 lg:p-12 overflow-y-auto h-full">
      <section className="rounded-[2rem] overflow-hidden relative bg-gradient-to-br from-primary to-primary-dark shadow-xl text-white min-h-[420px] flex items-center">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between p-8 lg:p-12 gap-8 w-full">
          <div className="flex flex-col gap-4 max-w-xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 w-fit mx-auto md:mx-0 backdrop-blur-sm border border-white/10">
              <span className="material-symbols-outlined text-sm">waving_hand</span>
              <span className="text-xs font-bold tracking-wide uppercase">Bem-vindo ao MarcAI!</span>
            </div>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight">Sua lista de mercado sempre organizada.</h2>
            <p className="text-white/90 text-base md:text-lg font-medium max-w-md mx-auto md:mx-0">Crie listas inteligentes com categorização automática via IA.</p>
            <div className="pt-4 flex justify-center md:justify-start">
              {isCreating ? (
                <div className="flex gap-2">
                  <input
                    autoFocus
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                    placeholder="Nome da lista..."
                    className="px-6 py-4 rounded-xl text-gray-900 font-bold border-none focus:ring-2 focus:ring-white/50 bg-white/90 w-64"
                  />
                  <button onClick={handleCreate} className="bg-white text-primary-dark hover:bg-gray-50 transition-colors px-6 py-4 rounded-xl font-bold text-lg shadow-lg transform hover:-translate-y-1">
                    Criar
                  </button>
                  <button onClick={() => setIsCreating(false)} className="bg-white/20 text-white hover:bg-white/30 transition-colors px-4 py-4 rounded-xl font-bold text-lg backdrop-blur-sm">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              ) : (
                <button onClick={() => setIsCreating(true)} className="bg-white text-primary-dark hover:bg-gray-50 transition-colors px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-2 shadow-lg transform hover:-translate-y-1">
                  <span className="material-symbols-outlined">add_circle</span>
                  Criar nova lista
                </button>
              )}
            </div>
          </div>
          <div className="hidden md:block w-1/3 max-w-[320px]">
            <img src={MOCK_IMAGES.hero} alt="Shopping" className="w-full drop-shadow-2xl" />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">history</span>
          Listas Recentes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lists.map(list => {
            const completed = list.items.filter(i => i.completed).length;
            const progress = list.items.length ? (completed / list.items.length) * 100 : 0;
            return (
              <div
                key={list.id}
                onClick={() => navigate(`/list/${list.id}`)}
                className="group bg-white dark:bg-surface-dark rounded-2xl p-5 shadow-sm hover:shadow-xl border border-transparent hover:border-primary/20 transition-all cursor-pointer flex flex-col gap-4 relative"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Tem certeza que deseja excluir esta lista?')) {
                      onDeleteList(list.id);
                    }
                  }}
                  className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-red-50 text-secondary hover:text-red-500 rounded-lg transition-all z-10 opacity-0 group-hover:opacity-100"
                  title="Excluir lista"
                >
                  <span className="material-symbols-outlined text-xl">delete</span>
                </button>
                <div className="flex items-start gap-4">
                  <div className="size-16 rounded-xl bg-cover bg-center shrink-0 shadow-inner group-hover:scale-105 transition-transform" style={{ backgroundImage: `url(${list.image})` }}></div>
                  <div className="flex flex-col overflow-hidden">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white leading-tight truncate">{list.title}</h4>
                    <span className="text-xs font-medium text-secondary mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                      {new Date(list.lastEdited).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold text-secondary uppercase tracking-wider">
                    <span>Progresso</span>
                    <span className="text-primary">{completed}/{list.items.length} itens</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Categorias Populares</h3>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {Object.entries(CATEGORY_EMOJIS).map(([cat, emoji]) => (
            <button key={cat} className="flex items-center gap-2 px-4 py-3 bg-white dark:bg-surface-dark border border-gray-100 dark:border-gray-800 rounded-xl shadow-sm hover:border-primary/30 transition-all min-w-max">
              <span className="text-xl">{emoji}</span>
              <span className="font-bold text-sm text-gray-900 dark:text-white">{cat}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

const PriceInput: React.FC<{
  value: number;
  onChange: (val: number) => void;
  className?: string;
}> = ({ value, onChange, className }) => {
  const [localValue, setLocalValue] = useState(value.toString());

  // Sync with prop when prop changes externally (e.g. from DB or another source)
  // BUT avoid syncing if we are focusing to prevent cursor jumps if remote update happens?
  // Actually, if we optimistic update, value passed back will match.
  useEffect(() => {
    // Only update if significantly different to allow formatting?
    // Or just simple sync.
    if (parseFloat(localValue) !== value) {
      setLocalValue(value.toString());
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalValue(val);

    // Only update parent if it's a valid number
    const parsed = parseFloat(val);
    if (!isNaN(parsed)) {
      onChange(parsed);
    }
  };

  return (
    <input
      type="number"
      value={localValue}
      onChange={handleChange}
      className={className}
    />
  );
};

const ListDetailPage: React.FC<{
  list: ShoppingList;
  allLists: ShoppingList[];
  onUpdateItem: (itemId: string, updates: Partial<ShoppingItem>) => void;
  onAddItem: (name: string) => void;
  onRemoveItem: (itemId: string) => void;
  onTitleChange: (newTitle: string) => void;
  onDuplicateItem: (originalItem: ShoppingItem) => void;
  onImportItems: (items: ShoppingItem[]) => void;
}> = ({ list, allLists, onUpdateItem, onAddItem, onRemoveItem, onTitleChange, onDuplicateItem, onImportItems }) => {
  const [newItemName, setNewItemName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    if (newItemName.trim()) {
      setIsAdding(true);
      onAddItem(newItemName.trim());
      setNewItemName('');

      // Keep focus for rapid entry
      setTimeout(() => {
        setIsAdding(false);
        inputRef.current?.focus();
      }, 500);
    } else {
      // UX Improvement: Focus input if user clicks Add without typing
      inputRef.current?.focus();
    }
  };

  // Fixed 'unknown' type error by explicitly casting to Category[]
  const categoriesInList = Array.from(new Set(list.items.map(i => i.category))) as Category[];
  const completedCount = list.items.filter(i => i.completed).length;
  const progress = list.items.length ? (completedCount / list.items.length) * 100 : 0;

  // Helper to parse quantity string to number
  const parseQuantity = (qty: string): number => {
    const match = qty.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : 1;
  };

  const calculateTotal = () => {
    return list.items.reduce((acc, item) => {
      if (item.completed) {
        const qty = parseQuantity(item.quantity);
        return acc + (item.price * qty);
      }
      return acc;
    }, 0);
  };

  const totalSpend = calculateTotal();

  const [showImportModal, setShowImportModal] = useState(false);
  const [importSourceListId, setImportSourceListId] = useState<string>('');
  const [selectedImportItems, setSelectedImportItems] = useState<Set<string>>(new Set());

  const availableLists = allLists.filter(l => l.id !== list.id);
  const sourceList = allLists.find(l => l.id === importSourceListId);

  const handleImport = async () => {
    if (!sourceList) return;

    const itemsToImport = sourceList.items.filter(i => selectedImportItems.has(i.id));
    if (itemsToImport.length === 0) return;

    onImportItems(itemsToImport);

    setShowImportModal(false);
    setImportSourceListId('');
    setSelectedImportItems(new Set());
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative">

      {/* Import Modal */}
      {showImportModal && (
        <div className="absolute inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-surface-dark w-full max-w-lg rounded-3xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b dark:border-gray-800 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Importar Lista</h3>
              <button onClick={() => setShowImportModal(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">
              {!importSourceListId ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm font-bold text-secondary uppercase">Escolha uma lista para copiar</p>
                  {availableLists.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Nenhuma outra lista disponível.</p>
                  ) : (
                    availableLists.map(l => (
                      <button
                        key={l.id}
                        onClick={() => setImportSourceListId(l.id)}
                        className="flex items-center gap-4 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all text-left group"
                      >
                        <div className="size-12 rounded-xl bg-gray-100 dark:bg-gray-700 bg-cover bg-center" style={{ backgroundImage: `url(${l.image})` }}></div>
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">{l.title}</h4>
                          <p className="text-xs text-secondary">{l.items.length} itens</p>
                        </div>
                        <span className="material-symbols-outlined text-gray-400 group-hover:text-primary">chevron_right</span>
                      </button>
                    ))
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <button onClick={() => setImportSourceListId('')} className="flex items-center gap-2 text-sm font-bold text-secondary hover:text-primary self-start">
                    <span className="material-symbols-outlined text-lg">arrow_back</span> Voltar
                  </button>
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-white">Selecione os itens</h4>
                    <button
                      onClick={() => {
                        if (sourceList?.items.every(i => selectedImportItems.has(i.id))) {
                          setSelectedImportItems(new Set());
                        } else {
                          setSelectedImportItems(new Set(sourceList?.items.map(i => i.id)));
                        }
                      }}
                      className="text-sm font-bold text-primary"
                    >
                      {sourceList?.items.every(i => selectedImportItems.has(i.id)) ? 'Desmarcar todos' : 'Marcar todos'}
                    </button>
                  </div>
                  <div className="flex flex-col gap-2">
                    {sourceList?.items.map(item => (
                      <label key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedImportItems.has(item.id)}
                          onChange={() => {
                            const newSet = new Set(selectedImportItems);
                            if (newSet.has(item.id)) newSet.delete(item.id);
                            else newSet.add(item.id);
                            setSelectedImportItems(newSet);
                          }}
                          className="rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-gray-900 dark:text-white font-medium">{item.name}</span>
                        <span className="text-xs text-gray-400 ml-auto">{item.quantity}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {importSourceListId && (
              <div className="p-6 border-t dark:border-gray-800">
                <button
                  onClick={handleImport}
                  disabled={selectedImportItems.size === 0}
                  className="w-full bg-primary hover:bg-primary-dark text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  Importar {selectedImportItems.size} itens
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <header className="px-6 py-6 bg-white dark:bg-surface-dark border-b dark:border-gray-800 transition-colors">
        <div className="max-w-4xl mx-auto flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              <span className="material-symbols-outlined">arrow_back</span>
            </Link>
            <input
              value={list.title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="text-2xl lg:text-3xl font-black bg-transparent border-none focus:ring-0 w-full text-gray-900 dark:text-white"
            />
            <button
              onClick={() => setShowImportModal(true)}
              className="ml-auto flex items-center gap-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-xl font-bold transition-all text-sm"
            >
              <span className="material-symbols-outlined">download</span>
              <span className="hidden sm:inline">Importar</span>
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl flex flex-col gap-3 flex-1">
              <div className="flex justify-between items-end">
                <p className="text-sm font-bold text-secondary">Progresso: {completedCount} de {list.items.length} itens</p>
                <span className="text-xl font-black text-primary">{Math.round(progress)}%</span>
              </div>
              <div className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-700" style={{ width: `${progress}%` }}></div>
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-2xl flex flex-col justify-between w-full md:w-48">
              <p className="text-sm font-bold text-green-700 dark:text-green-400">Total Gasto</p>
              <p className="text-2xl font-black text-green-800 dark:text-green-300">
                {totalSpend.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            </div>
          </div>

        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="max-w-4xl mx-auto flex flex-col gap-8 pb-32">
          {/* Quick Add Bar */}
          <div className="flex gap-2 bg-white dark:bg-surface-dark p-2 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <input
              ref={inputRef}
              placeholder="Digite o nome do produto aqui..."
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              className="flex-1 bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white px-4 placeholder:text-gray-400 font-medium"
            />
            <button
              onClick={handleAdd}
              disabled={isAdding}
              className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all disabled:opacity-50 whitespace-nowrap"
            >
              {isAdding ? <span className="material-symbols-outlined animate-spin">sync</span> : <span className="material-symbols-outlined">add</span>}
              Adicionar
            </button>
          </div>

          {categoriesInList.sort().map(cat => {
            const items = list.items.filter(i => i.category === cat);
            return (
              <div key={cat} className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined">{CATEGORY_ICONS[cat] || 'category'}</span>
                  </div>
                  <h4 className="text-lg font-extrabold text-gray-900 dark:text-white">{cat}</h4>
                  <span className="text-xs font-bold text-secondary bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">{items.length} itens</span>
                </div>
                <div className="flex flex-col gap-2">
                  {items.map(item => (
                    <div key={item.id} className={`group flex flex-col gap-3 p-4 rounded-2xl border transition-all ${item.completed ? 'bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900/30' : 'bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-800 shadow-sm'}`}>
                      <div className="flex items-center gap-4">
                        <label className="relative flex items-center p-2 rounded-full cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => onUpdateItem(item.id, { completed: !item.completed })}
                            className="peer appearance-none size-6 border-2 border-gray-300 dark:border-gray-600 rounded-lg checked:bg-primary checked:border-primary transition-all cursor-pointer"
                          />
                          <span className="material-symbols-outlined absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white text-sm font-bold opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity">check</span>
                        </label>

                        <div className="flex-1 flex flex-col">
                          <span className={`font-bold transition-all ${item.completed ? 'text-gray-900 dark:text-white' : 'text-gray-900 dark:text-white'}`}>{item.name}</span>
                        </div>

                        <button onClick={() => onRemoveItem(item.id)} className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all">
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>

                      {item.completed && (
                        <div className="flex flex-col gap-3 pl-12 animate-in fade-in slide-in-from-top-1 duration-200">
                          <div className="flex gap-4">
                            <div className="flex flex-col gap-1 w-24">
                              <label className="text-[10px] font-bold text-secondary uppercase">Qtd</label>
                              <input
                                type="text"
                                value={item.quantity}
                                onChange={(e) => onUpdateItem(item.id, { quantity: e.target.value })}
                                className="w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold p-2 focus:ring-1 focus:ring-primary"
                              />
                            </div>
                            <div className="flex flex-col gap-1 w-32">
                              <label className="text-[10px] font-bold text-secondary uppercase">Preço Unit.</label>
                              <div className="relative">
                                <span className="absolute left-2 top-2 text-gray-500 text-xs">R$</span>
                                <PriceInput
                                  value={item.price}
                                  onChange={(val) => onUpdateItem(item.id, { price: val })}
                                  className="w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold p-2 pl-7 focus:ring-1 focus:ring-primary"
                                />
                              </div>
                            </div>
                            <div className="flex flex-col gap-1 flex-1 items-end justify-center">
                              <span className="text-xs font-medium text-secondary">Total Item</span>
                              <span className="font-bold text-gray-900 dark:text-white">
                                {(item.price * parseQuantity(item.quantity)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </span>
                            </div>
                          </div>

                          <label className="flex items-center gap-2 cursor-pointer self-start py-1 px-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                            <input
                              type="checkbox"
                              checked={false} // Always false as it's a trigger
                              onChange={() => onDuplicateItem(item)}
                              className="size-4 border-2 border-gray-300 dark:border-gray-600 rounded bg-transparent checked:bg-primary checked:border-primary text-primary focus:ring-0 cursor-pointer"
                            />
                            <span className="text-sm font-semibold text-secondary">Mesmo item de marca diferente</span>
                          </label>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {progress === 100 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-lg px-6">
          <button className="w-full bg-primary hover:bg-primary-dark text-white py-5 rounded-3xl font-black text-xl shadow-2xl flex items-center justify-center gap-3 transform hover:scale-105 transition-all">
            <span className="material-symbols-outlined">shopping_cart_checkout</span>
            Finalizar Compra
          </button>
        </div>
      )}
    </div>
  );
};

const SettingsPage: React.FC<{ profile: UserProfile; setProfile: React.Dispatch<React.SetStateAction<UserProfile>> }> = ({ profile, setProfile }) => {
  return (
    <div className="max-w-2xl mx-auto w-full p-8 md:p-12 pb-24 flex flex-col gap-8 h-full overflow-y-auto">
      <header className="mb-4">
        <h2 className="text-4xl font-black text-gray-900 dark:text-white tracking-tight">Configurações</h2>
        <p className="text-secondary dark:text-gray-400 mt-2 text-lg">Gerencie suas preferências e conta</p>
      </header>

      <section className="bg-white dark:bg-surface-dark rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">person</span>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Perfil</h3>
        </div>
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <div className="size-24 rounded-full bg-cover bg-center border-4 border-white dark:border-gray-700 shadow-lg" style={{ backgroundImage: `url(${profile.avatar})` }}></div>
          <div className="flex-1 w-full flex flex-col gap-4">
            <label className="block">
              <span className="text-sm font-bold text-gray-500 mb-1.5 block">Nome de exibição</span>
              <input
                value={profile.name}
                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary/20 text-gray-900 dark:text-white"
              />
            </label>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-surface-dark rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col gap-6">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary">tune</span>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">Preferências</h3>
        </div>
        <div className="flex flex-col divide-y dark:divide-gray-800">
          <div className="py-4 flex items-center justify-between">
            <div className="flex gap-4 items-center">
              <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
                <span className="material-symbols-outlined">dark_mode</span>
              </div>
              <div className="flex flex-col">
                <p className="font-bold text-gray-900 dark:text-white">Modo Escuro</p>
                <p className="text-sm text-secondary">Alterar entre tema claro e escuro</p>
              </div>
            </div>
            <button
              onClick={() => {
                const newVal = !profile.darkMode;
                setProfile(prev => ({ ...prev, darkMode: newVal }));
                if (newVal) document.documentElement.classList.add('dark');
                else document.documentElement.classList.remove('dark');
              }}
              className={`w-12 h-6 rounded-full relative transition-colors ${profile.darkMode ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div className={`size-4 bg-white rounded-full absolute top-1 transition-all ${profile.darkMode ? 'right-1' : 'left-1'}`}></div>
            </button>
          </div>
          <div className="py-4 flex items-center justify-between">
            <div className="flex gap-4 items-center">
              <div className="size-10 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 flex items-center justify-center">
                <span className="material-symbols-outlined">notifications</span>
              </div>
              <div className="flex flex-col">
                <p className="font-bold text-gray-900 dark:text-white">Notificações</p>
                <p className="text-sm text-secondary">Alertas de itens faltantes</p>
              </div>
            </div>
            <button
              onClick={() => setProfile(prev => ({ ...prev, notifications: !prev.notifications }))}
              className={`w-12 h-6 rounded-full relative transition-colors ${profile.notifications ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div className={`size-4 bg-white rounded-full absolute top-1 transition-all ${profile.notifications ? 'right-1' : 'left-1'}`}></div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

// --- Main App Component ---



const ListDetailWrapper: React.FC<{
  lists: ShoppingList[];
  setLists: React.Dispatch<React.SetStateAction<ShoppingList[]>>;
}> = ({ lists, setLists }) => {
  const { id } = useParams();
  const list = lists.find(l => l.id === id);

  if (!list) return <div>Lista não encontrada</div>;

  const onUpdateItem = async (itemId: string, updates: Partial<ShoppingItem>) => {
    // Optimistic
    const newItems = list.items.map(i => i.id === itemId ? { ...i, ...updates } : i);
    setLists(prev => prev.map(l => l.id === list.id ? { ...l, items: newItems } : l));

    await supabase.from('shopping_items').update(updates).eq('id', itemId);
  };

  const onRemoveItem = async (itemId: string) => {
    // Optimistic
    const newItems = list.items.filter(i => i.id !== itemId);
    setLists(prev => prev.map(l => l.id === list.id ? { ...l, items: newItems } : l));

    await supabase.from('shopping_items').delete().eq('id', itemId);
  };

  const onAddItem = async (name: string) => {
    // 1. Optimistic Update
    const tempId = Math.random().toString();
    const cat = await categorizeItem(name);

    const newItemOptimistic: ShoppingItem = {
      id: tempId,
      name,
      quantity: '1 un',
      price: 0,
      category: cat,
      completed: false
    };

    setLists(prev => prev.map(l => l.id === list.id ? { ...l, items: [newItemOptimistic, ...l.items] } : l));

    // 2. DB Insert
    const { data, error } = await supabase.from('shopping_items').insert({
      list_id: list.id,
      name,
      quantity: '1 un',
      price: 0,
      category: cat,
      completed: false
    }).select().single();

    if (data) {
      // 3. Update with real ID
      setLists(prev => prev.map(l => {
        if (l.id !== list.id) return l;
        return {
          ...l,
          items: l.items.map(i => i.id === tempId ? { ...i, id: data.id } : i)
        };
      }));
    } else {
      // 4. Rollback on error
      console.error('Error adding item:', error);
      alert('Erro ao salvar item. Verifique sua conexão.');
      setLists(prev => prev.map(l => l.id === list.id ? { ...l, items: l.items.filter(i => i.id !== tempId) } : l));
    }
  };

  const onDuplicateItem = async (originalItem: ShoppingItem) => {
    // Optimistic
    const tempId = Math.random().toString();
    const newItem: ShoppingItem = {
      ...originalItem,
      id: tempId,
      name: `${originalItem.name} (Outra marca)`,
      completed: false,
      price: 0,
      quantity: '1 un'
    };

    setLists(prev => prev.map(l => l.id === list.id ? { ...l, items: [...l.items, newItem] } : l));

    // DB Insert logic would go here if we were syncing purely via creating "actions", but insert works locally first
    const { data, error } = await supabase.from('shopping_items').insert({
      list_id: list.id,
      name: newItem.name,
      quantity: newItem.quantity,
      price: newItem.price,
      category: newItem.category,
      completed: false
    }).select().single();

    if (data) {
      setLists(prev => prev.map(l => {
        if (l.id !== list.id) return l;
        return {
          ...l,
          items: l.items.map(i => i.id === tempId ? { ...i, id: data.id } : i)
        };
      }));
    } else {
      console.error("Error duplicating item", error);
    }
  };

  const onTitleChange = async (newTitle: string) => {
    setLists(prev => prev.map(l => l.id === list.id ? { ...l, title: newTitle } : l));
    await supabase.from('shopping_lists').update({ title: newTitle }).eq('id', list.id);
  };

  const onImportItems = async (items: ShoppingItem[]) => {
    // Optimistic
    const newItems = items.map(i => ({
      ...i,
      id: Math.random().toString(),
      completed: false, // Reset status
      // Keep price/qty as reference
    }));

    setLists(prev => prev.map(l => l.id === list.id ? { ...l, items: [...l.items, ...newItems] } : l));

    // DB Insert
    const itemsForDb = items.map(i => ({
      list_id: list.id,
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      category: i.category,
      completed: false
    }));

    const { data, error } = await supabase.from('shopping_items').insert(itemsForDb).select();

    if (data && data.length > 0) {
      // Ideally syncing back IDs, but for bulk it's complex. 
      // We rely on next fetch or simple optimistic match if critical.
      // Given the usage, simple append is fine.
    } else {
      console.error("Error importing items", error);
      alert("Erro ao importar itens.");
    }
  };

  return <ListDetailPage list={list} allLists={lists} onUpdateItem={onUpdateItem} onAddItem={onAddItem} onRemoveItem={onRemoveItem} onTitleChange={onTitleChange} onDuplicateItem={onDuplicateItem} onImportItems={onImportItems} />;
};

const App: React.FC = () => {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [profile, setProfile] = useState<UserProfile>(getStoreData().profile); // Keep local profile for now or fetch
  const [isLoading, setIsLoading] = useState(true);

  // Initial Fetch
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    // Fetch Profile
    const { data: profileData } = await supabase.from('profiles').select('*').eq('id', 'default-user').single();
    if (profileData) {
      setProfile({
        name: profileData.name,
        avatar: profileData.avatar,
        plan: profileData.plan,
        darkMode: profileData.dark_mode,
        notifications: profileData.notifications
      });
      if (profileData.dark_mode) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }

    // Fetch Lists and Items
    const { data: listsData } = await supabase.from('shopping_lists').select('*').order('created_at', { ascending: false });
    const { data: itemsData } = await supabase.from('shopping_items').select('*');

    if (listsData) {
      const formattedLists: ShoppingList[] = listsData.map(l => ({
        id: l.id,
        title: l.title,
        image: l.image || MOCK_IMAGES.list1,
        lastEdited: Number(l.last_edited),
        items: itemsData ? itemsData.filter(i => i.list_id === l.id).map(i => ({
          id: i.id,
          name: i.name,
          quantity: i.quantity,
          price: Number(i.price),
          category: i.category as Category,
          completed: i.completed
        })) : []
      }));
      setLists(formattedLists);
    }
    setIsLoading(false);
  };

  const handleAddList = useCallback(async (title: string) => {
    const newListTitle = title || 'Nova Lista de Compras';
    const newListImage = MOCK_IMAGES.list1;
    const now = Date.now();

    const { data, error } = await supabase.from('shopping_lists').insert({
      title: newListTitle,
      image: newListImage,
      last_edited: now
    }).select().single();

    if (data) {
      const newList: ShoppingList = {
        id: data.id,
        title: data.title,
        image: data.image,
        lastEdited: Number(data.last_edited),
        items: []
      };
      setLists(prev => [newList, ...prev]);
    } else if (error) {
      console.error('Error creating list:', error);
    }
  }, []);

  const handleDeleteList = useCallback(async (listId: string) => {
    // Optimistic update
    setLists(prev => prev.filter(l => l.id !== listId));
    await supabase.from('shopping_lists').delete().eq('id', listId);
  }, []);



  // Profile updates
  const handleSetProfile = async (action: React.SetStateAction<UserProfile>) => {
    const newProfile = typeof action === 'function' ? action(profile) : action;
    setProfile(newProfile);

    if (newProfile.darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');

    await supabase.from('profiles').update({
      name: newProfile.name,
      dark_mode: newProfile.darkMode,
      notifications: newProfile.notifications
    }).eq('id', 'default-user');
  };

  return (
    <HashRouter>
      <div className="flex h-screen w-full bg-background-light dark:bg-background-dark transition-colors overflow-hidden">
        <Sidebar profile={profile} />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<HomePage lists={lists} onAddList={handleAddList} onDeleteList={handleDeleteList} />} />
            <Route path="/list/:id" element={<ListDetailWrapper lists={lists} setLists={setLists} />} />
            <Route path="/settings" element={<SettingsPage profile={profile} setProfile={handleSetProfile} />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
};

export default App;