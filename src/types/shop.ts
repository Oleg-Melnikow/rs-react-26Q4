export type Theme = 'light' | 'dark';

export interface ThemeContextValue {
  theme: Theme;
  storageError: boolean;
  toggleTheme: () => void;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
