-- Seed initial admin content for Offers, Gallery Images, Visual Assets, Banners, and Coupons.

INSERT INTO offers (title, description, badge, starts_at, ends_at, is_active)
SELECT 'Festive Little Luxury Sale', 'Flat 15% off on party dresses and newborn gift sets.', '15% OFF', NOW(), NOW() + INTERVAL '30 days', TRUE
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE title = 'Festive Little Luxury Sale');

INSERT INTO offers (title, description, badge, starts_at, ends_at, is_active)
SELECT 'Free Shipping Weekend', 'Complimentary shipping on all boutique orders above ₹999.', 'FREE SHIP', NOW(), NOW() + INTERVAL '14 days', TRUE
WHERE NOT EXISTS (SELECT 1 FROM offers WHERE title = 'Free Shipping Weekend');

INSERT INTO gallery_images (image, caption, sort_order, is_active)
SELECT 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85', 'Little Dreamers — Party Wear', 1, TRUE
WHERE NOT EXISTS (SELECT 1 FROM gallery_images WHERE caption = 'Little Dreamers — Party Wear');

INSERT INTO gallery_images (image, caption, sort_order, is_active)
SELECT 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=85', 'Tiny Treasures — Newborn Care', 2, TRUE
WHERE NOT EXISTS (SELECT 1 FROM gallery_images WHERE caption = 'Tiny Treasures — Newborn Care');

INSERT INTO gallery_images (image, caption, sort_order, is_active)
SELECT 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=900&q=85', 'Playful Wonders — Soft Toys', 3, TRUE
WHERE NOT EXISTS (SELECT 1 FROM gallery_images WHERE caption = 'Playful Wonders — Soft Toys');

INSERT INTO visual_assets (key, label, url)
VALUES
  ('logo', 'Cutibo Brand Logo', '/images/cutibo.png'),
  ('favicon', 'Cutibo Favicon', '/images/cutibo.png')
ON CONFLICT (key) DO NOTHING;

INSERT INTO banners (title, image, link, position, sort_order, is_active)
SELECT 'Spring Boutique Collection', 'https://eirenestudio.com/cdn/shop/files/SS26160_SS26161_SS26162_3_copy.jpg?v=1777065919&width=1600', '/dresses', 'home-hero', 1, TRUE
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE title = 'Spring Boutique Collection');

INSERT INTO banners (title, image, link, position, sort_order, is_active)
SELECT 'Newborn & Soft Toys Edit', 'https://neubabystores.com/cdn/shop/files/Artboard_2_d1525c56-5f6f-4459-a84f-b84edc5577db.jpg?v=1776232268&width=800', '/essentials', 'home-hero', 2, TRUE
WHERE NOT EXISTS (SELECT 1 FROM banners WHERE title = 'Newborn & Soft Toys Edit');

INSERT INTO coupons (code, type, value, min_order, max_discount, usage_limit, is_active)
VALUES
  ('WELCOME10', 'percent', 10, 499, 250, 100, TRUE),
  ('CUTIBO150', 'flat', 150, 999, NULL, 50, TRUE)
ON CONFLICT (code) DO NOTHING;
