export type BottomTab = 'home' | 'categories' | 'orders' | 'profile';

export type OrderModalMode = 'rx' | 'strip' | null;

export interface GeoLocation {
  lat: number;
  lng: number;
  label: string;
  city: string;
  isLiveGps: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  category: 'Medicines' | 'Wellness' | 'Baby Care' | 'Personal Care' | 'Health Essentials';
  art: 'ors' | 'firstaid' | 'vitamins' | 'cream' | 'thermometer' | 'baby';
}

export interface PlacedOrder {
  id: string;
  createdAt: string;
  type: 'rx' | 'strip' | 'wellness';
  summary: string;
  total: number | null;
  status: 'Searching Shops' | 'Quote Ready' | 'Packed & Verified' | 'Out for Delivery' | 'Delivered';
  shopName?: string;
  locationLabel: string;
}
