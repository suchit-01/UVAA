-- Insert categories
INSERT INTO categories (name, slug, description, image_url) VALUES
('Innerwear', 'innerwear', 'Comfortable and supportive innerwear for everyday wear', 'https://images.pexels.com/photos/6934728/pexels-photo-6934728.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Loungewear', 'loungewear', 'Relax in style with our cozy loungewear collection', 'https://images.pexels.com/photos/6311392/pexels-photo-6311392.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Sleepwear', 'sleepwear', 'Dreamy sleepwear for a restful night', 'https://images.pexels.com/photos/6945634/pexels-photo-6945634.jpeg?auto=compress&cs=tinysrgb&w=800'),
('Essentials', 'essentials', 'Everyday basics that you cannot live without', 'https://images.pexels.com/photos/6567608/pexels-photo-6567608.jpeg?auto=compress&cs=tinysrgb&w=800');

-- Insert sample products
INSERT INTO products (name, slug, description, price, compare_at_price, category_id, images, sizes, colors, inventory, is_featured, is_active) VALUES
-- Innerwear
('Soft Cotton Bralette', 'soft-cotton-bralette', 'Ultra-soft cotton bralette with wireless comfort. Perfect for everyday wear with gentle support and breathable fabric.', 599.00, 799.00, (SELECT id FROM categories WHERE slug = 'innerwear'), ARRAY['https://images.pexels.com/photos/6934728/pexels-photo-6934728.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/6934730/pexels-photo-6934730.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['XS', 'S', 'M', 'L', 'XL'], ARRAY['Black', 'White', 'Nude', 'Dusty Pink'], 150, TRUE, TRUE),

('Seamless Brief Pack', 'seamless-brief-pack', 'Pack of 3 seamless briefs with no visible panty lines. Ultra-soft microfiber fabric that moves with you.', 449.00, NULL, (SELECT id FROM categories WHERE slug = 'innerwear'), ARRAY['https://images.pexels.com/photos/6945898/pexels-photo-6945898.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L', 'XL'], ARRAY['Black', 'White', 'Beige'], 200, TRUE, TRUE),

('Lace Trim Camisole', 'lace-trim-camisole', 'Elegant camisole with delicate lace trim. Adjustable straps and a flattering fit that works as inner or outerwear.', 699.00, 899.00, (SELECT id FROM categories WHERE slug = 'innerwear'), ARRAY['https://images.pexels.com/photos/6945634/pexels-photo-6945634.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['XS', 'S', 'M', 'L'], ARRAY['Black', 'White', 'Rose'], 120, FALSE, TRUE),

('Wireless Support Bra', 'wireless-support-br', 'Full coverage wireless bra with padded cups and wide band for all-day comfort and support.', 899.00, 1199.00, (SELECT id FROM categories WHERE slug = 'innerwear'), ARRAY['https://images.pexels.com/photos/6945703/pexels-photo-6945703.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['32B', '32C', '34B', '34C', '36B', '36C'], ARRAY['Black', 'Nude', 'White'], 180, TRUE, TRUE),

-- Loungewear
('Cozy Jogger Set', 'cozy-jogger-set', 'Matching loungewear set with relaxed fit joggers and a comfortable crop top. Made from soft brushed cotton.', 1499.00, 1999.00, (SELECT id FROM categories WHERE slug = 'loungewear'), ARRAY['https://images.pexels.com/photos/6311392/pexels-photo-6311392.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/6311395/pexels-photo-6311395.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['XS', 'S', 'M', 'L', 'XL'], ARRAY['Sage Green', 'Dusty Rose', 'Heather Grey', 'Navy'], 100, TRUE, TRUE),

('Relaxed Fit Shorts', 'relaxed-fit-shorts', 'Super soft cotton shorts with an elastic waistband. Perfect for lounging at home.', 549.00, NULL, (SELECT id FROM categories WHERE slug = 'loungewear'), ARRAY['https://images.pexels.com/photos/6567608/pexels-photo-6567608.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L', 'XL'], ARRAY['Black', 'Grey', 'Navy', 'Pink'], 180, FALSE, TRUE),

('Oversized Sleep Shirt', 'oversized-sleep-shirt', 'Loose-fitting sleep shirt in breathable cotton. Can be worn as loungewear or sleepwear.', 799.00, 999.00, (SELECT id FROM categories WHERE slug = 'loungewear'), ARRAY['https://images.pexels.com/photos/6945702/pexels-photo-6945702.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S/M', 'L/XL'], ARRAY['White', 'Blush', 'Lavender'], 120, TRUE, TRUE),

('Knit Cardigan Robe', 'knit-cardigan-robe', 'Luxuriously soft knit robe perfect for cozy evenings. Features a belted waist and pockets.', 1999.00, 2499.00, (SELECT id FROM categories WHERE slug = 'loungewear'), ARRAY['https://images.pexels.com/photos/6945669/pexels-photo-6945669.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L'], ARRAY['Cream', 'Grey', 'Dusty Blue'], 80, TRUE, TRUE),

-- Sleepwear
('Silky Pajama Set', 'silky-pajama-set', 'Elegant satin pajama set with a button-up top and relaxed fit pants. Smooth and cooling against skin.', 1799.00, 2299.00, (SELECT id FROM categories WHERE slug = 'sleepwear'), ARRAY['https://images.pexels.com/photos/6945634/pexels-photo-6945634.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/6945636/pexels-photo-6945636.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['XS', 'S', 'M', 'L', 'XL'], ARRAY['Champagne', 'Navy', 'Burgundy', 'Black'], 90, TRUE, TRUE),

('Cotton Nightgown', 'cotton-nightgown', 'Classic cotton nightgown with delicate embroidered details. Knee-length with a relaxed fit.', 899.00, NULL, (SELECT id FROM categories WHERE slug = 'sleepwear'), ARRAY['https://images.pexels.com/photos/6934730/pexels-photo-6934730.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L', 'XL'], ARRAY['White', 'Pink', 'Sky Blue'], 150, FALSE, TRUE),

('Sleep Shorts Set', 'sleep-shorts-set', 'Comfortable sleep set with a breathable tank top and matching shorts. Light and airy for warm nights.', 999.00, 1299.00, (SELECT id FROM categories WHERE slug = 'sleepwear'), ARRAY['https://images.pexels.com/photos/6945898/pexels-photo-6945898.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['XS', 'S', 'M', 'L'], ARRAY['Peach', 'Mint', 'Lavender', 'White'], 130, TRUE, TRUE),

('Flannel Nightdress', 'flannel-nightdress', 'Warm flannel nightdress perfect for cooler nights. Button-front with a cozy collar.', 1299.00, 1599.00, (SELECT id FROM categories WHERE slug = 'sleepwear'), ARRAY['https://images.pexels.com/photos/6945703/pexels-photo-6945703.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L', 'XL'], ARRAY['Plaid Red', 'Plaid Blue', 'Solid Navy'], 100, FALSE, TRUE),

-- Essentials
('Everyday Cotton Panty Pack', 'everyday-cotton-panty-pack', 'Pack of 5 pure cotton panties in assorted colors. Breathable and comfortable for daily wear.', 599.00, NULL, (SELECT id FROM categories WHERE slug = 'essentials'), ARRAY['https://images.pexels.com/photos/6945898/pexels-photo-6945898.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L', 'XL'], ARRAY['Assorted'], 300, TRUE, TRUE),

('Bamboo Socks Set', 'bamboo-socks-set', 'Set of 3 pairs of bamboo socks. Naturally antibacterial and moisture-wicking for all-day freshness.', 399.00, 499.00, (SELECT id FROM categories WHERE slug = 'essentials'), ARRAY['https://images.pexels.com/photos/6945669/pexels-photo-6945669.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L'], ARRAY['Assorted Neutrals', 'Black Pack', 'White Pack'], 250, FALSE, TRUE),

('Cami Tank Basic', 'cami-tank-basic', 'Essential camisole tank with built-in shelf bra. Perfect for layering or wearing alone.', 449.00, NULL, (SELECT id FROM categories WHERE slug = 'essentials'), ARRAY['https://images.pexels.com/photos/6567608/pexels-photo-6567608.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['XS', 'S', 'M', 'L', 'XL'], ARRAY['Black', 'White', 'Grey', 'Nude'], 200, TRUE, TRUE),

('High Waisted Shaper', 'high-waisted-shaper', 'Seamless high-waisted shaper short. Light compression for a smooth silhouette under any outfit.', 799.00, 999.00, (SELECT id FROM categories WHERE slug = 'essentials'), ARRAY['https://images.pexels.com/photos/6945702/pexels-photo-6945702.jpeg?auto=compress&cs=tinysrgb&w=800'], ARRAY['S', 'M', 'L', 'XL'], ARRAY['Black', 'Nude'], 150, FALSE, TRUE);
