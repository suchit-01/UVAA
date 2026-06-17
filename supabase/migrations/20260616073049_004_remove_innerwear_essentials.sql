-- Delete products in innerwear and essentials categories
DELETE FROM public.products 
WHERE category_id IN (
  SELECT id FROM public.categories 
  WHERE slug IN ('innerwear', 'essentials')
);

-- Delete the categories
DELETE FROM public.categories 
WHERE slug IN ('innerwear', 'essentials');
