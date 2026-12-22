import type { ProductItem } from '../types';

export interface CategoryTile {
  id: ProductItem['category'];
  label: string;
  bg: string;
  kind: 'medicines' | 'wellness' | 'baby' | 'personal' | 'essentials';
}

export const CATEGORIES: CategoryTile[] = [
  { id: 'Medicines', label: 'Medicines', bg: '#E7F7EE', kind: 'medicines' },
  { id: 'Wellness', label: 'Wellness', bg: '#E7F7EE', kind: 'wellness' },
  { id: 'Baby Care', label: 'Baby Care', bg: '#FFF1E3', kind: 'baby' },
  { id: 'Personal Care', label: 'Personal Care', bg: '#E9F3FC', kind: 'personal' },
  { id: 'Health Essentials', label: 'Health Essentials', bg: '#E7F7EE', kind: 'essentials' },
];

export const WELLNESS_PRODUCTS: ProductItem[] = [
  {
    id: 'ors',
    name: 'ORS',
    subtitle: 'Stay Hydrated',
    price: 10,
    category: 'Health Essentials',
    art: 'ors',
  },
  {
    id: 'first-aid',
    name: 'First Aid Kit',
    subtitle: 'Be Prepared',
    price: 99,
    category: 'Health Essentials',
    art: 'firstaid',
  },
  {
    id: 'revital',
    name: 'Revital H',
    subtitle: 'Daily Vitality (10s)',
    price: 120,
    category: 'Wellness',
    art: 'vitamins',
  },
  {
    id: 'glow-cream',
    name: 'Fairness Cream',
    subtitle: 'Glow & Lovely 50g',
    price: 135,
    category: 'Personal Care',
    art: 'cream',
  },
  {
    id: 'baby-pants',
    name: 'Baby Diapers',
    subtitle: 'Soft Pants (M, 14s)',
    price: 249,
    category: 'Baby Care',
    art: 'baby',
  },
  {
    id: 'dolo-info',
    name: 'Dolo 650mg',
    subtitle: 'Fever & Pain (Rx/OTC)',
    price: 34,
    category: 'Medicines',
    art: 'vitamins',
  },
];
