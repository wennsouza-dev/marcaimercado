
import { ShoppingList, UserProfile, ShoppingItem } from './types';
import { MOCK_IMAGES } from './constants';

const STORAGE_KEY = 'marcai_mercado_v1';

const INITIAL_LISTS: ShoppingList[] = [
  {
    id: '1',
    title: 'Mercado da Semana',
    lastEdited: Date.now() - 7200000,
    image: MOCK_IMAGES.list1,
    items: [
      { id: '1a', name: 'Maçã Gala', quantity: '1 kg', price: 0, category: 'Hortifruti', completed: false },
      { id: '1b', name: 'Alface Americana', quantity: '2 un', price: 0, category: 'Hortifruti', completed: false },
      { id: '1c', name: 'Tomate Cereja', quantity: '1 bj', price: 0, category: 'Hortifruti', completed: true },
    ]
  },
  {
    id: '2',
    title: 'Churrasco Domingo',
    lastEdited: Date.now() - 86400000,
    image: MOCK_IMAGES.list2,
    items: [
      { id: '2a', name: 'Picanha', quantity: '2 kg', price: 120, category: 'Açougue', completed: true },
      { id: '2b', name: 'Carvão', quantity: '1 sc', price: 25, category: 'Geral', completed: true },
    ]
  },
  {
    id: '3',
    title: 'Farmácia',
    lastEdited: Date.now() - 259200000,
    image: MOCK_IMAGES.list3,
    items: [
      { id: '3a', name: 'Shampoo', quantity: '1 un', price: 0, category: 'Higiene', completed: false },
      { id: '3b', name: 'Sabonete', quantity: '4 un', price: 0, category: 'Higiene', completed: false },
    ]
  }
];

const INITIAL_PROFILE: UserProfile = {
  name: 'Carlos Silva',
  avatar: MOCK_IMAGES.profile,
  plan: 'Plano Grátis',
  darkMode: false,
  notifications: true
};

export const getStoreData = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return { lists: INITIAL_LISTS, profile: INITIAL_PROFILE };
};

export const saveStoreData = (data: { lists: ShoppingList[], profile: UserProfile }) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};
