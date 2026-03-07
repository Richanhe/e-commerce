import { supabase } from './supabase';
import type { CartItem, Order } from '../types';

export const processCheckout = async (
  items: CartItem[]
): Promise<string> => {
  const rpcPayload = items.map(item => ({
    product_id: item.product.id,
    quantity: item.quantity,
  }));

  const { data, error } = await supabase.rpc('process_checkout', {
    p_items: rpcPayload,
  });

  if (error) {
    console.error('Error processing checkout:', error);
    throw error;
  }

  return data;
};

export const getOrderHistory = async (): Promise<Order[]> => {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items (
        id,
        quantity,
        unit_price,
        product:products (*)
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching order history:', error);
    throw error;
  }

  return data as Order[];
};
