// Type definitions for FinditBW
import React from 'react';

export interface Ad {
  id: string;
  title: string;
  price: string;
  location: string;
  image: string;
  discount?: string | null;
  category: string;
  qrCode: string;
  url: string;
  description?: string;
  sellerContact?: {
    name: string;
    phone: string;
    email?: string;
  };
  gallery?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  name: string;
  icon: React.ComponentType<{ className?: string }>; // Lucide React icon component
  color: string;
  id: string;
  href: string;
}

export interface UserLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface SearchFilters {
  query: string;
  category?: string;
  location?: UserLocation;
  priceMin?: number;
  priceMax?: number;
  radius?: number; // in km
}

export interface SavedSearch {
  id: string;
  query: string;
  filters: SearchFilters;
  createdAt: string;
  lastChecked: string;
}

export interface TrendingAd {
  title: string;
  category: string;
  views: number;
  shares: number;
  clicks: number;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Lovable integration types
export interface LovableAction {
  action: string;
  data: Record<string, unknown>;
  timestamp: number;
}
