import { supabase } from '../api/supabase';

export function getProductImageUrl(imagePath: string | null | undefined): string {
  if (!imagePath) return '';
  
  // If it's already a full URL (like the Unsplash mocks or an external link), return it
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If the path accidentally includes the bucket name, remove it since .from() already specifies it
  const cleanPath = imagePath.replace(/^product-images\//, '');
  
  const { data } = supabase.storage.from('product-images').getPublicUrl(cleanPath);
  return data.publicUrl;
}
