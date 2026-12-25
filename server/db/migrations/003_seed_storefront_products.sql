-- Seed the 16 storefront products into PostgreSQL with real image URLs,
-- and hide the old empty-image sample placeholders without breaking existing orders.

UPDATE products
SET is_active = FALSE
WHERE name LIKE '%Sample%' AND cardinality(images) = 0;

INSERT INTO products (name, slug, description, price, mrp, category_id, images, sizes, age_group, stock, is_trending, is_active)
VALUES
  -- Dresses
  (
    'Blush Floral Party Dress',
    'blush-floral-party-dress',
    'Soft blush floral party dress tailored for special celebrations and comfortable all-day wear.',
    2499, 2999,
    (SELECT id FROM categories WHERE slug = 'dresses'),
    ARRAY['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=85'],
    ARRAY['1-2Y', '2-3Y', '3-4Y'],
    '1-3 Years', 15, TRUE, TRUE
  ),
  (
    'Little Princess Tulle Dress',
    'little-princess-tulle-dress',
    'Delicate tulle celebration dress designed for weddings, birthdays, and joyful moments.',
    2899, 3499,
    (SELECT id FROM categories WHERE slug = 'dresses'),
    ARRAY['https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=800&q=85'],
    ARRAY['2-3Y', '3-4Y', '4-5Y'],
    '3-5 Years', 12, TRUE, TRUE
  ),
  (
    'Elegant Everyday Dress',
    'elegant-everyday-dress',
    'Breathable everyday kids dress with a classic silhouette for effortless comfort.',
    1799, 2199,
    (SELECT id FROM categories WHERE slug = 'dresses'),
    ARRAY['https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=800&q=85'],
    ARRAY['3-4Y', '4-5Y', '5-6Y'],
    '3-5 Years', 20, FALSE, TRUE
  ),
  (
    'Rose Garden Celebration Dress',
    'rose-garden-celebration-dress',
    'Festive rose-toned dress crafted with soft lining and timeless boutique detailing.',
    2699, 3199,
    (SELECT id FROM categories WHERE slug = 'dresses'),
    ARRAY['https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=800&q=85'],
    ARRAY['4-5Y', '5-6Y', '7-8Y'],
    '5-8 Years', 14, TRUE, TRUE
  ),

  -- Accessories
  (
    'Baby Pink Satin Bow Clip',
    'baby-pink-satin-bow-clip',
    'Gentle satin hair bow clip in signature baby pink.',
    149, 199,
    (SELECT id FROM categories WHERE slug = 'accessories'),
    ARRAY['https://www.childrensalon.com/media/catalog/product/cache/0/image/1000x1000/9df78eab33525d08d6e5fb8d27136e95/p/e/peach-ribbons-candy-pink-bow-hair-clip-12cm-11035-76535934c915a52af9dfdce68651a82f.jpg'],
    ARRAY[]::TEXT[],
    '1-3 Years', 30, FALSE, TRUE
  ),
  (
    'Floral Princess Headband',
    'floral-princess-headband',
    'Organza floral headband designed for comfort and party styling.',
    599, 799,
    (SELECT id FROM categories WHERE slug = 'accessories'),
    ARRAY['https://assets.abelandlula.com/images/t_default/f_auto%2Cw_1920/v1759852444/26-05475-006-XL-1/cerchietto-organza-fiori-bambina-rosa-XL-1.jpg'],
    ARRAY[]::TEXT[],
    '3-5 Years', 25, TRUE, TRUE
  ),
  (
    'Little Princess Mini Bag',
    'little-princess-mini-bag',
    'Charming mini handbag for little outings and festive outfits.',
    899, 1099,
    (SELECT id FROM categories WHERE slug = 'accessories'),
    ARRAY['https://i5.walmartimages.com/asr/2be08f77-cd2e-45f7-bce5-f93ebaa3e21c.90290c54e5621fa72a0c3a92a6b355c4.jpeg?odnBg=FFFFFF&odnHeight=768&odnWidth=768'],
    ARRAY[]::TEXT[],
    '5-8 Years', 18, FALSE, TRUE
  ),
  (
    'Little Flower Jewellery Set',
    'little-flower-jewellery-set',
    'Playful flower-themed kids necklace and bracelet set.',
    499, 649,
    (SELECT id FROM categories WHERE slug = 'accessories'),
    ARRAY['https://www.cdiscount.com/pdt2/3/9/4/3/700x700/auc8859744058394/rw/10-pcs-bijoux-enfant-fille-collier-bracelet-set-po.jpg'],
    ARRAY[]::TEXT[],
    '3-5 Years', 22, FALSE, TRUE
  ),

  -- Essentials
  (
    'Organic Cotton Baby Bodysuit',
    'organic-cotton-baby-bodysuit',
    'Ultra-soft organic cotton bodysuit gentle on newborn skin.',
    899, 1099,
    (SELECT id FROM categories WHERE slug = 'essentials'),
    ARRAY['https://www.babyforest.in/cdn/shop/files/1_4380c234-2b1a-4d90-8de3-55061a1b6d50.jpg?v=1712321494'],
    ARRAY['0-3M', '3-6M', '6-12M'],
    '0-1 Years', 25, TRUE, TRUE
  ),
  (
    'Floral Muslin Baby Swaddle',
    'floral-muslin-baby-swaddle',
    'Breathable floral muslin swaddle blanket for cozy naps.',
    799, 999,
    (SELECT id FROM categories WHERE slug = 'essentials'),
    ARRAY['https://www.lollybanks.com/cdn/shop/products/TulipSwaddle2_1200x1200.jpg?v=1734005833'],
    ARRAY[]::TEXT[],
    '0-1 Years', 20, FALSE, TRUE
  ),
  (
    'Blush Pink Baby Feeding Set',
    'blush-pink-baby-feeding-set',
    'Safe, easy-to-clean blush pink feeding essentials set for toddlers.',
    1199, 1499,
    (SELECT id FROM categories WHERE slug = 'essentials'),
    ARRAY['https://peek-a-boo-ae.com/cdn/shop/collections/19.jpg?v=1681501734'],
    ARRAY[]::TEXT[],
    '1-3 Years', 16, FALSE, TRUE
  ),
  (
    'Soft Cotton Newborn Gift Set',
    'soft-cotton-newborn-gift-set',
    'Curated newborn clothing and essentials gift box in soft cotton.',
    1499, 1799,
    (SELECT id FROM categories WHERE slug = 'essentials'),
    ARRAY['https://cotandcandybaby.com/cdn/shop/files/Z1233826.jpg?v=1752494283&width=1946'],
    ARRAY['0-3M', '3-6M'],
    '0-1 Years', 14, TRUE, TRUE
  ),

  -- Toys
  (
    'Little Bear Soft Toy',
    'little-bear-soft-toy',
    'Cuddly plush teddy bear companion for little ones.',
    899, 1099,
    (SELECT id FROM categories WHERE slug = 'toys'),
    ARRAY['https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=800&q=85'],
    ARRAY[]::TEXT[],
    '1-3 Years', 20, TRUE, TRUE
  ),
  (
    'Wooden Learning Blocks',
    'wooden-learning-blocks',
    'Smooth natural wooden learning blocks to spark early creativity.',
    1299, 1599,
    (SELECT id FROM categories WHERE slug = 'toys'),
    ARRAY['https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=800&q=85'],
    ARRAY[]::TEXT[],
    '3-5 Years', 15, FALSE, TRUE
  ),
  (
    'Little Kitchen Play Set',
    'little-kitchen-play-set',
    'Imaginative pretend-play wooden kitchen set for kids.',
    1599, 1999,
    (SELECT id FROM categories WHERE slug = 'toys'),
    ARRAY['https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=85'],
    ARRAY[]::TEXT[],
    '3-5 Years', 10, TRUE, TRUE
  ),
  (
    'Wooden Stacking Toy',
    'wooden-stacking-toy',
    'Classic pastel wooden stacking rings for motor skill play.',
    749, 899,
    (SELECT id FROM categories WHERE slug = 'toys'),
    ARRAY['https://images.unsplash.com/photo-1560961911-ba7ef651a56c?auto=format&fit=crop&w=800&q=85'],
    ARRAY[]::TEXT[],
    '1-3 Years', 18, FALSE, TRUE
  )
ON CONFLICT (slug) DO NOTHING;
