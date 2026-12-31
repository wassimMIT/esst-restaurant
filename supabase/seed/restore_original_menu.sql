-- Restore the 22 original ESST Restaurant menu dishes and their original DA prices.
-- Safe to run more than once: categories are upserted by name and dishes by slug.
-- Existing orders are not modified.

with category_seed(name, sort_order) as (
  values
    ('Traditional', 1),
    ('Sandwiches', 2),
    ('Pizza & Snacks', 3),
    ('Salads', 4),
    ('Drinks', 5),
    ('Desserts', 6)
)
insert into public.menu_categories (name, sort_order, is_active)
select name, sort_order, true from category_seed
on conflict (name) do update
set sort_order = excluded.sort_order,
    is_active = true;

with dish_seed(category_name, slug, name, description, price_da) as (
  values
    ('Traditional', 'chorba-frik', 'Chorba Frik', 'Traditional Algerian soup with frik.', 350),
    ('Traditional', 'chicken-couscous', 'Chicken Couscous', 'Couscous served with chicken and vegetables.', 700),
    ('Traditional', 'chakhchoukha', 'Chakhchoukha', 'Traditional Algerian chakhchoukha.', 650),
    ('Traditional', 'rechta', 'Rechta', 'Traditional Algerian rechta noodles.', 600),

    ('Sandwiches', 'ham-cheese', 'Ham & Cheese', 'Ham and cheese sandwich.', 400),
    ('Sandwiches', 'tuna-sandwich', 'Tuna Sandwich', 'Tuna sandwich.', 350),
    ('Sandwiches', 'chicken-panini', 'Chicken Panini', 'Grilled chicken panini.', 550),

    ('Pizza & Snacks', 'margherita-pizza', 'Margherita Pizza', 'Classic Margherita pizza.', 800),
    ('Pizza & Snacks', 'pepperoni-pizza', 'Pepperoni Pizza', 'Pepperoni pizza.', 900),
    ('Pizza & Snacks', 'four-cheese-pizza', 'Four Cheese Pizza', 'Pizza topped with four cheeses.', 950),
    ('Pizza & Snacks', 'chicken-wings', 'Chicken Wings', 'Chicken wings.', 600),
    ('Pizza & Snacks', 'mozzarella-sticks', 'Mozzarella Sticks', 'Breaded mozzarella sticks.', 450),

    ('Salads', 'green-salad', 'Green Salad', 'Fresh green salad.', 300),
    ('Salads', 'tuna-salad', 'Tuna Salad', 'Fresh salad with tuna.', 450),

    ('Drinks', 'water', 'Water', 'Bottled water.', 50),
    ('Drinks', 'orange-juice', 'Orange Juice', 'Orange juice.', 150),
    ('Drinks', 'soda', 'Soda', 'Soft drink.', 120),
    ('Drinks', 'coffee', 'Coffee', 'Coffee.', 100),
    ('Drinks', 'mint-tea', 'Mint Tea', 'Mint tea.', 80),

    ('Desserts', 'chocolate-cake', 'Chocolate Cake', 'Chocolate cake.', 250),
    ('Desserts', 'creme-caramel', 'Crème Caramel', 'Crème caramel.', 200),
    ('Desserts', 'fruit-cup', 'Fruit Cup', 'Fresh fruit cup.', 200)
)
insert into public.menu_items
  (category_id, slug, name, description, price_da, is_available)
select
  c.id, d.slug, d.name, d.description, d.price_da, true
from dish_seed d
join public.menu_categories c on c.name = d.category_name
on conflict (slug) do update
set category_id = excluded.category_id,
    name = excluded.name,
    description = excluded.description,
    price_da = excluded.price_da,
    is_available = true,
    updated_at = now();

-- Verify the restored menu: expected total is 22, all available.
select
  count(*) as total_dishes,
  count(*) filter (where is_available) as available_dishes,
  count(*) filter (where not is_available) as unavailable_dishes
from public.menu_items;
