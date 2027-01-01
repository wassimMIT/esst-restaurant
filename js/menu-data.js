/* ESST menu catalogue and fallback artwork. Kept separate from UI behaviour. */
(() => {
  "use strict";
  /* ---------- Settings you can change ---------- */

  /* ---------- Menu data (prices are SAMPLE values, replace with yours) ----------
     To add a dish: copy one line, give it a unique id, and put a photo in images/<id>.jpg */
  const CATS = ["Sandwiches", "Pizza & Snacks", "Drinks"];
  const MENU = [
    { id: "ham-cheese",  name: "Ham & Cheese",       cat: "Sandwiches",     price: 400, prep: 8,  desc: "Ham, cream cheese and chives on fresh bread.", image: "https://images.unsplash.com/photo-1553909489-cd47e0ef937f?auto=format&fit=crop&w=900&q=85" },
    { id: "tuna-sand",   name: "Tuna Sandwich",      cat: "Sandwiches",     price: 350, prep: 8,  desc: "Tuna, tomato, lettuce and a squeeze of lemon.", image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85" },
    { id: "panini",      name: "Chicken Panini",     cat: "Sandwiches",     price: 550, prep: 10, desc: "Grilled chicken and melted cheese, pressed hot.", image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85" },
    { id: "margherita",  name: "Margherita Pizza",   cat: "Pizza & Snacks", price: 800, prep: 15, desc: "Tomato sauce, mozzarella and fresh basil.", image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85" },
    { id: "pepperoni",   name: "Pepperoni Pizza",    cat: "Pizza & Snacks", price: 900, prep: 15, desc: "Mozzarella and pepperoni slices.", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85" },
    { id: "four-cheese", name: "Four Cheese Pizza",  cat: "Pizza & Snacks", price: 950, prep: 15, desc: "Mozzarella, emmental and two more cheeses.", image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=900&q=85" },
    { id: "wings",       name: "Chicken Wings",      cat: "Pizza & Snacks", price: 600, prep: 12, desc: "Crispy wings with a spicy glaze.", spicy: true, image: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=85" },
    { id: "mozza-sticks",name: "Mozzarella Sticks",  cat: "Pizza & Snacks", price: 450, prep: 8,  desc: "Golden outside, stretchy inside.", image: "https://images.unsplash.com/photo-1548340748-6d2b7d7da280?auto=format&fit=crop&w=900&q=85" },
    { id: "water",       name: "Water",              cat: "Drinks",         price: 50,  prep: 1,  desc: "Fresh bottled water.", image: "https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=900&q=85" },
    { id: "orange-juice",name: "Orange Juice",       cat: "Drinks",         price: 150, prep: 3,  desc: "Squeezed to order.", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85" },
    { id: "soda",        name: "Soda",               cat: "Drinks",         price: 120, prep: 1,  desc: "Cold can of your choice.", image: "https://images.unsplash.com/photo-1513558161293-cdasd6b7f1e7?auto=format&fit=crop&w=900&q=85" },
    { id: "coffee",      name: "Coffee",             cat: "Drinks",         price: 100, prep: 3,  desc: "Strong and hot.", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85" },
    { id: "mint-tea",    name: "Mint Tea",           cat: "Drinks",         price: 80,  prep: 4,  desc: "Fresh mint, lightly sweet.", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85" },
  ];
  const PHOTO_BY_ID = Object.fromEntries(MENU.map(d => [d.id, d.image]));
  const DISH_KEY_BY_SLUG = {
    "ham-cheese": "ham-cheese", "tuna-sandwich": "tuna-sand", "chicken-panini": "panini",
    "margherita-pizza": "margherita", "pepperoni-pizza": "pepperoni", "four-cheese-pizza": "four-cheese",
    "chicken-wings": "wings", "mozzarella-sticks": "mozza-sticks", "water": "water",
    "orange-juice": "orange-juice", "soda": "soda", "coffee": "coffee", "mint-tea": "mint-tea"
  };
  let byId = Object.fromEntries(MENU.map(d => [d.id, d]));
  window.ESST_MENU_DATA = { CATS, MENU, PHOTO_BY_ID, DISH_KEY_BY_SLUG, ART };
})();
