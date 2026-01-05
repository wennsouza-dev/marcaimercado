
export type Category = 'Hortifruti' | 'Açougue' | 'Limpeza' | 'Bebidas' | 'Padaria' | 'Higiene' | 'Geral';

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  price: number;
  category: Category;
  completed: boolean;
  notes?: string;
}

export interface ShoppingList {
  id: string;
  title: string;
  lastEdited: number;
  items: ShoppingItem[];
  image: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  plan: string;
  darkMode: boolean;
  notifications: boolean;
}
