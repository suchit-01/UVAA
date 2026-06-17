-- Make sure Women Lounge Wear category exists
INSERT INTO public.categories (name, slug, description, image_url)
SELECT 
  'Women Lounge Wear',
  'women-lounge-wear',
  'Soft and relaxed lounge wear for women',
  '/products/1.jpg'
WHERE NOT EXISTS (
  SELECT 1 FROM public.categories WHERE slug = 'women-lounge-wear'
);

-- Delete same product if already added
DELETE FROM public.products 
WHERE slug = 'uvaa-womens-solid-black-shirt';

-- Add UVAA product
INSERT INTO public.products 
(
  name, 
  slug, 
  description, 
  price, 
  compare_at_price, 
  category_id, 
  images, 
  sizes, 
  colors, 
  inventory, 
  is_featured, 
  is_active
) 
VALUES 
(
  'UVAA Women Solid Black Shirt',
  'uvaa-womens-solid-black-shirt',
  'The UVAA Women''s Solid Black Shirt combines elegance and comfort for everyday wear. Designed with a classic collar, button-down front, and short sleeves, it offers a polished look suitable for office, college, travel, and casual outings. Crafted from breathable fabric for all-day comfort.',
  750.00,
  1000.00,
  (SELECT id FROM public.categories WHERE slug = 'women-lounge-wear' LIMIT 1),
  ARRAY[
    '/products/1.jpg',
    '/products/2.jpg',
    '/products/3.jpg',
    '/products/4.jpg',
    '/products/5.jpg',
    '/products/6.jpg'
  ],
  ARRAY['S', 'M'],
  ARRAY['Midnight Black'],
  18,
  TRUE,
  TRUE
);