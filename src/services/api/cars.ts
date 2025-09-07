import { supabase } from "@/lib/supabase";
import type { Car } from "@/types/database";

export interface CarFilters {
  query: string;
  location: string;
  price_min?: number;
  price_max?: number;
  year_min?: number;
  year_max?: number;
  fuel_types?: string[];
  transmissions?: string[];
}

export const fetchCarById = async (id: string): Promise<Car | null> => {
  const { data, error } = await supabase
    .from('cars')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116: "exact-one-row-not-found"
    throw new Error(error.message);
  }
  return data;
};

export const fetchAllCars = async (filters: CarFilters): Promise<Car[]> => {
  let query = supabase
    .from('cars')
    .select('*')
    .eq('status', 'available'); // Always filter for available cars

  if (filters.query) {
    query = query.or(`make.ilike.%${filters.query}%,model.ilike.%${filters.query}%`);
  }
  if (filters.location) {
    query = query.eq('location', filters.location);
  }
  if (filters.price_min) {
    query = query.gte('price', filters.price_min);
  }
  if (filters.price_max && filters.price_max > 0) {
    query = query.lte('price', filters.price_max);
  }
  if (filters.year_min) {
    query = query.gte('year', filters.year_min);
  }
  if (filters.year_max) {
    query = query.lte('year', filters.year_max);
  }
  if (filters.fuel_types && filters.fuel_types.length > 0) {
    query = query.in('fuel_type', filters.fuel_types);
  }
  if (filters.transmissions && filters.transmissions.length > 0) {
    query = query.in('transmission', filters.transmissions);
  }

  const { data, error } = await query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
};
