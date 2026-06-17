SELECT p.id, p.name, p.slug, p.price, p.compare_at_price, p.inventory, p.is_featured, p.is_active, c.name as category_name
FROM public.products p
LEFT JOIN public.categories c ON p.category_id = c.id
ORDER BY p.created_at;