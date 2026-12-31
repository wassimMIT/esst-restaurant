(() => {
  "use strict";

  /* Missing pictures are removed here: inline handlers are blocked by the security policy */
  document.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.remove(); }, true);
  document.querySelectorAll(".logo img").forEach(i => { if (i.complete && !i.naturalWidth) i.remove(); });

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
  let byId = Object.fromEntries(MENU.map(d => [d.id, d]));
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  /* ---------- Dish pictures ----------
     Simple illustrations that show on every card. To use a real photo instead, save it as
     images/<dish id>.jpg (for example images/margherita.jpg): it covers the illustration. */
  const art = inner => `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" focusable="false">${inner}</svg>`;
  const shade = (cx = 150, cy = 158, rx = 70) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="8" fill="#062f6e" opacity=".14"/>`;
  const plate = (cx = 150, cy = 130, rx = 98, ry = 34) =>
    `<ellipse cx="${cx}" cy="${cy + 6}" rx="${rx}" ry="${ry}" fill="#062f6e" opacity=".12"/>` +
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/>` +
    `<ellipse cx="${cx}" cy="${cy - 2}" rx="${rx - 18}" ry="${ry - 9}" fill="#eaf0fa"/>`;
  const crust = `<circle cx="154" cy="106" r="76" fill="#062f6e" opacity=".12"/><circle cx="150" cy="100" r="76" fill="#d49a4c"/><circle cx="150" cy="100" r="70" fill="#e8b868"/>`;
  const cuts = `<g stroke="#8a5a2b" stroke-width="2" opacity=".35" stroke-linecap="round"><path d="M150 32V168M91 66L209 134M91 134L209 66"/></g>`;
  const pep = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#b8322b"/><circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#8c221d" stroke-width="2"/><circle cx="${x - 3}" cy="${y - 3}" r="1.6" fill="#e0685a"/><circle cx="${x + 4}" cy="${y + 2}" r="1.6" fill="#e0685a"/>`;
  const wing = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})">
      <path d="M-34 0C-34-20-6-26 14-18C34-10 36 12 14 18C-6 24-34 20-34 0Z" fill="#b9561f"/>
      <path d="M-24-6C-10-17 8-15 22-6" stroke="#e58b4b" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>
      <rect x="28" y="-5" width="16" height="10" rx="5" fill="#f4e8d2"/><circle cx="46" cy="-4" r="5" fill="#f4e8d2"/><circle cx="46" cy="4" r="5" fill="#f4e8d2"/></g>`;
  const stick = (x, y, r, cut) => `<g transform="translate(${x} ${y}) rotate(${r})">
      <rect x="-42" y="-11" width="84" height="22" rx="11" fill="#d9993a"/>
      <rect x="-37" y="-8" width="74" height="5" rx="2.5" fill="#efbb62" opacity=".85"/>
      <g fill="#a9661a"><circle cx="-24" cy="3" r="1.6"/><circle cx="-6" cy="5" r="1.6"/><circle cx="14" cy="3" r="1.6"/><circle cx="28" cy="5" r="1.6"/></g>
      ${cut ? '<ellipse cx="41" cy="0" rx="5" ry="9" fill="#fff6d8"/><path d="M45 0C60 4 66 12 82 14" stroke="#fff1c4" stroke-width="5" fill="none" stroke-linecap="round"/>' : ""}</g>`;

  const ART = {
    "margherita": art(crust + `<circle cx="150" cy="100" r="62" fill="#d4412b"/>
      <g fill="#fbeab2"><circle cx="124" cy="76" r="15"/><circle cx="170" cy="70" r="13"/><circle cx="190" cy="104" r="16"/><circle cx="150" cy="102" r="15"/><circle cx="112" cy="116" r="13"/><circle cx="160" cy="138" r="14"/><circle cx="190" cy="132" r="9"/><circle cx="126" cy="140" r="9"/></g>
      <g fill="#3d8b46"><ellipse cx="136" cy="94" rx="10" ry="5.5" transform="rotate(-35 136 94)"/><ellipse cx="176" cy="88" rx="9" ry="5" transform="rotate(30 176 88)"/><ellipse cx="143" cy="126" rx="9" ry="5" transform="rotate(20 143 126)"/><ellipse cx="110" cy="92" rx="8" ry="4.5" transform="rotate(-20 110 92)"/><ellipse cx="174" cy="122" rx="8" ry="4.5" transform="rotate(-25 174 122)"/></g>` + cuts),

    "pepperoni": art(crust + `<circle cx="150" cy="100" r="62" fill="#f0c65c"/><circle cx="150" cy="100" r="62" fill="none" stroke="#e0a83e" stroke-width="3" opacity=".6"/>` +
      [[122, 76], [172, 70], [194, 106], [158, 106], [116, 112], [144, 138], [186, 138], [112, 138], [140, 66]].map(p => pep(...p)).join("") + cuts),

    "four-cheese": art(crust + `
      <path d="M150 100L150 38A62 62 0 0 1 212 100Z" fill="#f5d77a"/>
      <path d="M150 100L212 100A62 62 0 0 1 150 162Z" fill="#fbf1d0"/>
      <path d="M150 100L150 162A62 62 0 0 1 88 100Z" fill="#efe8c4"/>
      <path d="M150 100L88 100A62 62 0 0 1 150 38Z" fill="#efb658"/>
      <g fill="#7ea99f"><circle cx="124" cy="132" r="3.2"/><circle cx="140" cy="146" r="3"/><circle cx="108" cy="116" r="3"/><circle cx="132" cy="118" r="2.6"/><circle cx="118" cy="144" r="2.4"/></g>
      <g fill="#fff" opacity=".7"><circle cx="186" cy="130" r="4"/><circle cx="170" cy="146" r="3.4"/></g>` + cuts),

    "wings": art(plate() + wing(104, 108, -24) + wing(190, 104, 204) + wing(150, 134, 8) +
      `<path d="M206 146q16-6 22-22" stroke="#d1362a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M227 122l5-6" stroke="#3d8b46" stroke-width="4" stroke-linecap="round"/>`),

    "mozza-sticks": art(plate(140, 132, 100, 32) + stick(112, 122, -10, false) + stick(150, 104, 8, true) + stick(134, 142, -4, false) +
      `<ellipse cx="228" cy="128" rx="26" ry="10" fill="#fff"/><path d="M202 128Q204 150 228 150Q252 150 254 128Z" fill="#fff" stroke="#dfe5f0"/><ellipse cx="228" cy="127" rx="20" ry="6.5" fill="#c9372b"/>`),

    "ham-cheese": art(shade(150, 156, 78) +
      `<rect x="78" y="128" width="144" height="24" rx="9" fill="#e8bd7c"/><rect x="78" y="146" width="144" height="6" rx="3" fill="#c48a45"/>
       <path d="M78 128q12-10 24 0t24 0t24 0t24 0t24 0t24 0v8H78z" fill="#ee9b9a"/>
       <rect x="76" y="112" width="148" height="12" rx="3" fill="#f8dc6f"/><path d="M222 112L240 119L222 124Z" fill="#f0cc52"/>
       <path d="M76 112q9-12 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0v6H76z" fill="#78b967"/>
       <path d="M80 104Q80 66 150 66Q220 66 220 104Z" fill="#e8bd7c"/><path d="M80 104Q80 66 150 66Q220 66 220 104" fill="none" stroke="#c48a45" stroke-width="4"/>
       <path d="M94 98Q98 78 150 74" stroke="#f7dba4" stroke-width="5" fill="none" stroke-linecap="round"/>
       <g fill="#3d8b46"><circle cx="104" cy="118" r="2.2"/><circle cx="132" cy="119" r="2.2"/><circle cx="168" cy="118" r="2.2"/><circle cx="198" cy="119" r="2.2"/></g>`),

    "tuna-sand": art(shade(146, 156, 80) +
      `<path d="M84 136H216Q216 154 190 154H110Q84 154 84 136Z" fill="#d89c55"/>
       <path d="M86 136q-4-14 14-16q10-10 26-6q12-8 28-2q18-4 26 8q16 2 14 16Z" fill="#d9b8a8"/>
       <ellipse cx="112" cy="120" rx="20" ry="6.5" fill="#d6422d"/><ellipse cx="160" cy="116" rx="20" ry="6.5" fill="#d6422d"/><ellipse cx="196" cy="122" rx="14" ry="5.5" fill="#d6422d"/>
       <path d="M84 118q9-11 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0v5H84z" fill="#78b967"/>
       <path d="M82 108Q82 56 150 56Q218 56 218 108Z" fill="#e3a757"/>
       <path d="M96 100Q100 72 150 66" stroke="#f3cd8b" stroke-width="5" fill="none" stroke-linecap="round"/>
       <g fill="#fbefd0"><ellipse cx="128" cy="78" rx="4" ry="2" transform="rotate(-20 128 78)"/><ellipse cx="158" cy="72" rx="4" ry="2"/><ellipse cx="184" cy="84" rx="4" ry="2" transform="rotate(25 184 84)"/><ellipse cx="146" cy="92" rx="4" ry="2" transform="rotate(10 146 92)"/><ellipse cx="108" cy="92" rx="4" ry="2" transform="rotate(-30 108 92)"/></g>
       <path d="M228 154a20 20 0 0 1 40 0Z" fill="#f6d447"/><path d="M233 152a15 15 0 0 1 30 0Z" fill="#fbe98c"/>`),

    "panini": art(shade(150, 156, 84) +
      `<rect x="68" y="126" width="164" height="26" rx="10" fill="#d89c55"/>
       <path d="M78 116q10-12 20 0t20 0t20 0t20 0t20 0t20 0t20 0t14 0v10H78z" fill="#6fb460"/>
       <rect x="70" y="104" width="160" height="20" rx="9" fill="#f3dfc3"/><g stroke="#c79a62" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M92 110l8 8M130 110l8 8M168 110l8 8M206 110l8 8"/></g>
       <path d="M72 104H228V112Q226 126 218 126Q212 126 212 112H186Q184 134 176 134Q168 134 168 112H110Q108 124 100 124Q92 124 92 112H72Z" fill="#f7d35a"/>
       <rect x="68" y="66" width="164" height="40" rx="14" fill="#dfa860"/>
       <g stroke="#8a5a2b" stroke-width="6" stroke-linecap="round" opacity=".5"><path d="M94 74l14 24M124 74l14 24M154 74l14 24M184 74l14 24"/></g>
       <path d="M82 78Q120 70 200 72" stroke="#f3cd8b" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`),

    "water": art(shade(150, 160, 46) +
      `<g transform="translate(150 160) scale(1.22) translate(-150 -160)"><rect x="128" y="76" width="44" height="84" rx="14" fill="#cfe9f5"/><rect x="138" y="52" width="24" height="28" rx="6" fill="#cfe9f5"/>
       <rect x="136" y="38" width="28" height="16" rx="4" fill="#2a7fba"/><g stroke="#1f6aa0" stroke-width="2" opacity=".7"><path d="M142 40v12M150 40v12M158 40v12"/></g>
       <rect x="128" y="104" width="44" height="28" fill="#fff" opacity=".92"/><path d="M128 120q7-8 14 0t14 0t16 0" stroke="#2a7fba" stroke-width="3" fill="none"/>
       <rect x="128" y="132" width="44" height="28" rx="14" fill="#9fd2ea" opacity=".65"/>
       <rect x="134" y="82" width="6" height="68" rx="3" fill="#fff" opacity=".6"/></g>`),

    "orange-juice": art(shade(150, 160, 52) +
      `<path d="M138 46L158 128" stroke="#d63f3a" stroke-width="6" stroke-linecap="round"/><path d="M146 66L151 88" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
       <path d="M110 72H190L182 158Q181 162 177 162H123Q119 162 118 158Z" fill="#eef6f9" opacity=".9"/>
       <path d="M114 92H186L182 158Q181 162 177 162H123Q119 162 118 158Z" fill="#f6a21c"/><path d="M114 92H186" stroke="#fbc65a" stroke-width="4"/>
       <path d="M120 98L125 154" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>
       <g transform="translate(192 74)"><circle r="21" fill="#f58f14"/><circle r="17" fill="#fbc65a"/><g stroke="#fff3d0" stroke-width="2"><path d="M0-17V17M-17 0H17M-12-12L12 12M-12 12L12-12"/></g></g>`),

    "soda": art(shade(150, 160, 48) +
      `<g transform="translate(150 160) scale(1.2) translate(-150 -160)"><rect x="118" y="52" width="64" height="108" rx="10" fill="#d23a35"/>
       <rect x="118" y="52" width="64" height="12" rx="6" fill="#cdd6d3"/><rect x="118" y="148" width="64" height="12" rx="6" fill="#cdd6d3"/>
       <path d="M118 96Q134 84 150 96T182 96V118Q166 130 150 118T118 118Z" fill="#fff"/>
       <circle cx="150" cy="58" r="3" fill="#aab6b2"/>
       <rect x="126" y="70" width="6" height="74" rx="3" fill="#fff" opacity=".35"/>
       <g fill="#fff" opacity=".7"><circle cx="164" cy="134" r="2.4"/><circle cx="172" cy="124" r="1.8"/><circle cx="136" cy="76" r="1.8"/><circle cx="170" cy="78" r="2.2"/></g></g>`),

    "coffee": art(
      `<g fill="none" stroke="#a8bcb3" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M132 62q-8-10 0-20t0-18"/><path d="M152 66q-8-10 0-20t0-18"/><path d="M172 62q-8-10 0-20t0-18"/></g>
       <ellipse cx="150" cy="160" rx="72" ry="13" fill="#062f6e" opacity=".12"/><ellipse cx="150" cy="154" rx="70" ry="13" fill="#fff"/><ellipse cx="150" cy="152" rx="52" ry="8" fill="#eaf0fa"/>
       <path d="M196 98C228 92 230 134 192 130" stroke="#dbe6e1" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M196 98C228 92 230 134 192 130" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>
       <path d="M102 88H198C198 132 182 152 150 152C118 152 102 132 102 88Z" fill="#fff"/><path d="M110 100Q112 130 132 142" stroke="#e1ebe6" stroke-width="5" fill="none" stroke-linecap="round"/>
       <ellipse cx="150" cy="88" rx="48" ry="12" fill="#f3f7f5"/><ellipse cx="150" cy="89" rx="42" ry="9" fill="#5a3320"/><ellipse cx="150" cy="88" rx="30" ry="5.5" fill="#7a4a2c"/><ellipse cx="144" cy="87" rx="12" ry="2.4" fill="#a8744a" opacity=".8"/>`),

    "mint-tea": art(
      `<ellipse cx="150" cy="160" rx="62" ry="11" fill="#062f6e" opacity=".12"/><ellipse cx="150" cy="154" rx="60" ry="11" fill="#fff"/><ellipse cx="150" cy="152" rx="44" ry="7" fill="#eaf0fa"/>
       <path d="M112 82H188L180 148Q179 154 173 154H127Q121 154 120 148Z" fill="#eef6f3"/><path d="M115 96H185L180 148Q179 154 173 154H127Q121 154 120 148Z" fill="#dcae3a"/><path d="M115 96H185" stroke="#efcf6e" stroke-width="3"/>
       <path d="M112 82H188L180 148Q179 154 173 154H127Q121 154 120 148Z" fill="none" stroke="#c8d8d1" stroke-width="3"/>
       <rect x="109" y="79" width="82" height="5" rx="2.5" fill="#d9b44a"/><g fill="#fff" opacity=".6"><circle cx="160" cy="118" r="2.2"/><circle cx="168" cy="132" r="1.8"/><circle cx="142" cy="126" r="1.6"/></g>
       <path d="M124 94L128 142" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
       <g fill="#3f9a4d"><ellipse cx="134" cy="70" rx="15" ry="7" transform="rotate(-40 134 70)"/><ellipse cx="166" cy="70" rx="15" ry="7" transform="rotate(40 166 70)"/><ellipse cx="150" cy="58" rx="14" ry="7" transform="rotate(-90 150 58)"/><ellipse cx="124" cy="82" rx="13" ry="6" transform="rotate(-15 124 82)"/><ellipse cx="176" cy="82" rx="13" ry="6" transform="rotate(15 176 82)"/></g>
       <g stroke="#2f7a3b" stroke-width="2" stroke-linecap="round"><path d="M150 82L150 52M148 80L128 66M152 80L172 66"/></g>`)
  };

  /* ---------- Helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = n => n.toLocaleString("fr-FR") + " DA";
  const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const toHHMM = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
  };

  /* ---------- Server ---------- */
  let user = null;
  async function api(path,body){
    const sb=window.esstSupabase;if(!sb)throw new Error("Supabase is not connected. Add the project URL and publishable key in the configuration block in index.html.");
    const fail=e=>{if(e)throw new Error(e.message||"The request failed.");};
    if(path==="/api/login"){const {data,error}=await sb.auth.signInWithPassword({email:body.email,password:body.password});fail(error);const {data:p,error:pe}=await sb.from("profiles").select("full_name,role").eq("id",data.user.id).single();fail(pe);return {email:data.user.email,name:p.full_name||data.user.email.split("@")[0],role:p.role,method:"email"};}
    if(path==="/api/logout"){const {error}=await sb.auth.signOut();fail(error);return {};}
    if(path==="/api/me"){const {data:{user:u},error}=await sb.auth.getUser();if(error&&error.name!=="AuthSessionMissingError")fail(error);if(!u)return {};const {data:p,error:pe}=await sb.from("profiles").select("full_name,role").eq("id",u.id).single();fail(pe);return {email:u.email,name:p.full_name||u.email.split("@")[0],role:p.role,method:"email"};}
    if(path==="/api/menu"){const [{data:c,error:ce},{data:d,error:de}]=await Promise.all([sb.from("menu_categories").select("id,name,sort_order").eq("is_active",true).order("sort_order"),sb.from("menu_items").select("id,slug,name,description,price_da,image_url,category_id,menu_categories(name)").eq("is_available",true).order("name")]);fail(ce);fail(de);return {categories:c.map(x=>x.name),dishes:d.map(x=>({id:x.id,name:x.name,cat:x.menu_categories.name,price:x.price_da,prep:10,desc:x.description,image:x.image_url || PHOTO_BY_ID[x.slug] || null}))};}
    if(path==="/api/orders"){const {data,error}=await sb.rpc("place_order",{p_items:body.items,p_note:body.note||""});fail(error);const o=Array.isArray(data)?data[0]:data;return {id:String(o.order_id).slice(0,8).toUpperCase(),pickup:"11:30 AM",total:o.total_da};}
    throw new Error("Unsupported request.");
  }

  /* ---------- State ---------- */
  let cart = store.get("esst_cart", {});
  let activeCat = "All";

  const cartIds = () => Object.keys(cart).filter(id => byId[id] && cart[id] > 0);
  const cartCount = () => cartIds().reduce((s, id) => s + cart[id], 0);
  const cartTotal = () => cartIds().reduce((s, id) => s + byId[id].price * cart[id], 0);
  const prepTime = () => Math.max(10, ...cartIds().map(id => byId[id].prep));
  const PICKUP = "11:30";
  let menuReady = false;

  /* ---------- Rendering ---------- */
  function renderChips() {
    const all = ["All", ...CATS];
    $("#chips").innerHTML = all.map(c => {
      const n = c === "All" ? MENU.length : MENU.filter(d => d.cat === c).length;
      return `<button class="chip${c === activeCat ? " active" : ""}" type="button" data-cat="${esc(c)}">${esc(c)} <b>${n}</b></button>`;
    }).join("");
  }

  function dishCard(d) {
    return `<article class="dish">
      <div class="dish-img">
        <span class="dish-art" aria-hidden="true">${ART[d.id] || ""}</span>
        <img src="${d.image || PHOTO_BY_ID[d.id] || ""}" alt="${esc(d.name)}" loading="lazy">
        ${d.spicy ? '<span class="tag">Spicy</span>' : ""}
        <span class="prep"><svg class="icon"><use href="#i-clock"/></svg> ${d.prep} min</span>
      </div>
      <div class="dish-body">
        <h3>${esc(d.name)}</h3>
        <p class="price">${fmt(d.price)}</p>
        <p class="desc">${esc(d.desc)}</p>
        <button class="add" type="button" data-add="${d.id}" aria-label="Add ${esc(d.name)} to your tray">+</button>
      </div>
    </article>`;
  }

  function renderDishes() {
    const list = activeCat === "All" ? MENU : MENU.filter(d => d.cat === activeCat);
    $("#dishes").innerHTML = list.length
      ? list.map(dishCard).join("")
      : '<p class="empty">Nothing here yet. Check back soon.</p>';
  }

  let lastCount = null, bumpTimer = 0;
  function bumpCart() {
    const btn = document.querySelector(".cart-btn");
    if (!btn) return;
    btn.classList.remove("bump");
    void btn.offsetWidth;                       // restart the animation if it is still running
    btn.classList.add("bump");
    clearTimeout(bumpTimer);
    bumpTimer = setTimeout(() => btn.classList.remove("bump"), 650);
  }

  function renderTray() {
    const ids = cartIds();
    const n = cartCount();
    if (lastCount !== null && n > lastCount) bumpCart();
    lastCount = n;
    $("#trayTitle").textContent = n ? `${n} item${n > 1 ? "s" : ""} on your tray` : "Empty tray";
    const badge = $("#cartCount");
    badge.textContent = n;
    badge.hidden = !n;
    $("#trayEmpty").hidden = n > 0;
    $("#trayList").innerHTML = ids.map(id => {
      const d = byId[id];
      return `<li>
        <span class="nm">${esc(d.name)}<small>${fmt(d.price)} each</small></span>
        <span class="qty">
          <button type="button" data-dec="${id}" aria-label="Remove one ${esc(d.name)}">&minus;</button>
          <b>${cart[id]}</b>
          <button type="button" data-inc="${id}" aria-label="Add one ${esc(d.name)}">+</button>
        </span>
      </li>`;
    }).join("");
    validate();
  }

  function validate() {
    $("#total").textContent = fmt(cartTotal());
    let msg = "", ok = false;
    if (!menuReady) msg = "Loading the menu…";
    else if (!cartIds().length) msg = "Add a dish to your tray";
    else { ok = true; msg = `Ready at ${PICKUP} AM`; }
    $("#status").className = "status" + (ok ? " ok" : "");
    $("#statusText").textContent = msg;
    $("#placeOrder").disabled = !ok;
    return ok;
  }


  function change(id, delta) {
    const next = Math.max(0, (cart[id] || 0) + delta);
    if (next) cart[id] = next; else delete cart[id];
    store.set("esst_cart", cart);
    renderTray();
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-add],[data-inc],[data-dec],[data-cat]");
    if (!el) return;
    if (el.dataset.add) change(el.dataset.add, 1);
    else if (el.dataset.inc) change(el.dataset.inc, 1);
    else if (el.dataset.dec) change(el.dataset.dec, -1);
    else if (el.dataset.cat) { activeCat = el.dataset.cat; renderChips(); renderDishes(); }
  });


  $("#placeOrder").addEventListener("click", async () => {
    if (!validate()) return;
    if (!user) return openLogin();
    const btn = $("#placeOrder");
    btn.disabled = true;
    try {
      if (!menuReady) await reloadMenu();
      const ids = cartIds();
      if (!ids.length) throw new Error("Please add a dish from the loaded menu and try again.");
      const validId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (ids.some(id => !validId.test(id))) {
        cart = {}; store.set("esst_cart", cart); renderTray();
        throw new Error("Your tray had outdated dish IDs. Please add your dishes again.");
      }
      const order = await api("/api/orders", {
        note: $("#note").value,
        items: ids.map(id => ({ id, qty: Number(cart[id]) }))
      });
      cart = {};
      store.set("esst_cart", cart);
      $("#doneId").textContent = "#" + order.id;
      $("#donePickup").textContent = order.pickup;
      $("#doneTotal").textContent = fmt(order.total);
      $("#trayForm").hidden = true;
      $("#trayDone").hidden = false;
      $("#note").value = "";
      renderTray();
    } catch (err) {
      validate();
      $("#status").className = "status";
      $("#statusText").textContent = err.message;
    }
  });

  $("#newOrder").addEventListener("click", () => {
    $("#trayDone").hidden = true;
    $("#trayForm").hidden = false;
  });

  /* Log in (demo: checks the format only, nothing leaves this page) */
  const dlg = $("#login");
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const CARD_RE  = /^[A-Za-z0-9][A-Za-z0-9._:\/-]{3,63}$/;
  let stream = null, scanTimer = null;

  const currentUser = () => user;
  function renderUser() {
    const u = currentUser();
    const lab = $("#loginLabel");
    lab.textContent = "";
    if (u) {
      const hi = document.createElement("span");
      hi.className = "hi";
      hi.textContent = "Hi, ";
      lab.append(hi, u.name);   // text nodes only, so a name can never inject markup
    } else {
      lab.textContent = "Log in";
    }
  }

  /* Single sign-in method: email and password via Supabase Auth. */
  function setTab() {
    $("#tabEmail").setAttribute("aria-selected", "true");
    $("#tabEmail").tabIndex = 0;
    $("#panelEmail").hidden = false;
  }
  $("#tabEmail").addEventListener("click", setTab);

  /* Open / close */
  function resetForms() {
    $("#emailForm").reset();
    $("#emailMsg").textContent = "";
    $("#loginPassword").type = "password";
    $("#pwToggle").textContent = "Show";
    $("#pwToggle").setAttribute("aria-pressed", "false");
  }
  function openLogin() {
    const u = currentUser();
    $("#loginView").hidden = !!u;
    $("#accountView").hidden = !u;
    $("#adminLink").hidden = u?.role !== "admin";
    $("#adminPanel").hidden = u?.role !== "admin";
    if(u?.role==="admin") refreshAdminPanel().catch(err=>setAdminMessage(err.message));
    if (u) {
      $("#accountInfo").textContent = u.method === "card"
        ? `Student card ${u.card}`
        : u.email;
    } else {
      resetForms();
      setTab("email");
    }
    if (typeof dlg.showModal === "function" && !dlg.open) dlg.showModal();
    if (!u) $("#loginEmail").focus();
  }
  $("#loginBtn").addEventListener("click", openLogin);
  $("#openAdminPanel").addEventListener("click",e=>{e.preventDefault();dlg.close();$("#adminPanel").hidden=false;$("#adminPanel").scrollIntoView({behavior:"smooth",block:"start"});refreshAdminPanel().catch(err=>setAdminMessage(err.message));});
  $("#openAdminLogs").addEventListener("click",e=>{e.preventDefault();dlg.close();$("#adminPanel").hidden=false;refreshAdminPanel().catch(err=>setAdminMessage(err.message));$("#adminPanel").scrollIntoView({behavior:"smooth",block:"start"});setTimeout(()=>$("#adminOrders").scrollIntoView({behavior:"smooth",block:"start"}),180);});
  $("#footLogin").addEventListener("click", e => { e.preventDefault(); openLogin(); });
  $$("[data-close]", dlg).forEach(b => b.addEventListener("click", () => dlg.close()));
  dlg.addEventListener("close", () => { stopScan(); resetForms(); });

  async function login(data, msg) {
    msg.textContent = "";
    try {
      user = await api("/api/login", data);
      renderUser();
      dlg.close();
    } catch (err) { msg.textContent = err.message; }
  }

  /* Email + password */
  $("#pwToggle").addEventListener("click", () => {
    const f = $("#loginPassword");
    const show = f.type === "password";
    f.type = show ? "text" : "password";
    $("#pwToggle").textContent = show ? "Hide" : "Show";
    $("#pwToggle").setAttribute("aria-pressed", String(show));
  });
  $("#emailForm").addEventListener("submit", e => {
    e.preventDefault();
    const msg = $("#emailMsg");
    const email = $("#loginEmail").value.trim().toLowerCase();
    const pw = $("#loginPassword").value;
    msg.classList.remove("ok");
    if (!EMAIL_RE.test(email)) {
      msg.textContent = "Please enter a valid email, like wassim.oudjani@esst-sup.com.";
      $("#loginEmail").focus();
      return;
    }
    if (pw.length < 8) {
      msg.textContent = "Your password needs at least 8 characters.";
      $("#loginPassword").focus();
      return;
    }
    login({ email, password: pw }, msg);
  });

  function stopScan() {}

  /* Log out */
  $("#logoutBtn").addEventListener("click", async () => {
    try { await api("/api/logout", {}); user = null; renderUser(); $("#adminPanel").hidden=true; dlg.close(); }
    catch (err) { $("#accountInfo").textContent = err.message; }
  });

  /* Highlight the current section in the nav */
  const links = $$(".nav-links a");
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  ["how", "menu", "pickup-location"].forEach(id => io.observe(document.getElementById(id)));

  /* Header: reading-progress line and "scrolled" look */
  const siteHeader = document.querySelector(".site-header");
  const hdrBar = document.getElementById("hdrBar");
  let scrollQueued = false;
  function updateHeader() {
    scrollQueued = false;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (hdrBar) hdrBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (siteHeader) {
      const on = siteHeader.classList.contains("scrolled");
      if (!on && y > 24) siteHeader.classList.add("scrolled");        // condense after 24px
      else if (on && y < 6) siteHeader.classList.remove("scrolled");  // expand again only near the very top
    }
  }
  function queueHeaderUpdate() {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateHeader); }
  }
  window.addEventListener("scroll", queueHeaderUpdate, { passive: true });
  window.addEventListener("resize", queueHeaderUpdate, { passive: true });


  function setAdminMessage(m){const el=$("#adminMessage");if(el)el.textContent=m||"";}
  function formatOrderDate(value){return new Date(value).toLocaleString("en-DZ",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Algiers"});}
  async function refreshAdminOrders(){
    if(user?.role!=="admin")return;
    const host=$("#adminOrders");
    host.innerHTML='<p class="hint">Loading orders…</p>';
    const {data:orders,error}=await window.esstSupabase
      .from("orders")
      .select("id,user_id,status,note,total_da,pickup_at,created_at,profiles(full_name),order_items(item_name,quantity,unit_price_da,line_total_da)")
      .order("created_at",{ascending:false})
      .limit(100);
    if(error)throw error;
    if(!orders?.length){host.innerHTML='<p class="hint">No student orders yet. New orders will appear here.</p>';return;}
    host.innerHTML=orders.map(o=>{
      const student=o.profiles?.full_name||("Student "+String(o.user_id||"").slice(0,8));
      const items=(o.order_items||[]).map(i=>'<li><span>'+esc(i.item_name)+' × '+esc(i.quantity)+'</span><strong>'+fmt(i.line_total_da)+' DA</strong></li>').join("");
      return '<article class="order-log"><div class="order-log-top"><div><strong>'+esc(student)+'</strong><small>'+esc(formatOrderDate(o.created_at))+'</small></div><span class="order-status">'+esc(o.status)+'</span></div><ul>'+items+'</ul><div class="order-log-bottom"><span>Total</span><strong>'+fmt(o.total_da)+' DA</strong></div>'+(o.note?'<p class="order-note">Note: '+esc(o.note)+'</p>':"")+'<small class="order-id">Order #'+esc(String(o.id).slice(0,8).toUpperCase())+' · Pickup '+esc(formatOrderDate(o.pickup_at))+'</small></article>';
    }).join("");
  }
  async function refreshAdminPanel(){
    if(user?.role!=="admin")return;
    const sb=window.esstSupabase;
    if(!sb)throw new Error("Supabase is not configured.");
    const [{data:c,error:ce},{data:d,error:de}]=await Promise.all([
      sb.from("menu_categories").select("id,name,sort_order").order("sort_order"),
      sb.from("menu_items").select("id,name,price_da,category_id,menu_categories(name)").order("name")
    ]);
    if(ce)throw ce;if(de)throw de;
    $("#dishCategory").innerHTML=c.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join("");
    $("#adminCategories").innerHTML=c.map(x=>'<div class="admin-row"><span>'+esc(x.name)+'</span><button type="button" data-delete-category="'+esc(x.id)+'">Delete</button></div>').join("")||'<p class="hint">No categories yet.</p>';
    $("#adminDishes").innerHTML=d.map(x=>'<div class="admin-row"><span><strong>'+esc(x.name)+'</strong><small>'+esc(x.menu_categories?.name||"Uncategorised")+' · '+fmt(x.price_da)+'</small></span><button type="button" data-delete-dish="'+esc(x.id)+'">Delete</button></div>').join("")||'<p class="hint">No plates yet.</p>';
    await refreshAdminOrders();
  }
  $("#refreshOrdersBtn").addEventListener("click",()=>refreshAdminOrders().catch(err=>setAdminMessage("Could not load order history: "+err.message)));

  /* ---------- Administrator-managed site header background ---------- */
  const HEADER_BACKGROUND_PATH = "site-header-background.jpg";
  const HEADER_BACKGROUND_URL = "https://zjmcsetvflfsuahqdxkt.supabase.co/storage/v1/object/public/menu-photos/" + HEADER_BACKGROUND_PATH;
  function applyHeaderBackground(url) {
    const header = document.querySelector(".site-header");
    const preview = $("#headerBackgroundPreview");
    if (url) {
      header.style.setProperty("--nav-photo", 'url("' + url.replace(/["\\\\]/g, "") + '")');
      if (preview) preview.style.backgroundImage = 'linear-gradient(110deg,rgba(4,24,58,.48),rgba(4,47,110,.24)),url("' + url.replace(/["\\\\]/g, "") + '")';
    } else {
      header.style.removeProperty("--nav-photo");
      if (preview) preview.style.backgroundImage = "";
    }
  }
  async function loadHeaderBackground() {
    const { data } = window.esstSupabase.storage.from("menu-photos").getPublicUrl(HEADER_BACKGROUND_PATH);
    const url = data?.publicUrl;
    if (!url) return;
    const probe = new Image();
    probe.onload = () => applyHeaderBackground(url + "?v=" + Date.now());
    probe.onerror = () => {};
    probe.src = url + "?v=" + Date.now();
  }
  $("#saveHeaderBackgroundBtn").addEventListener("click", async () => {
    const status = $("#headerBackgroundStatus"), btn = $("#saveHeaderBackgroundBtn");
    const file = $("#headerBackgroundPhoto").files[0];
    status.textContent = "";
    if (user?.role !== "admin") { status.textContent = "Administrator access required."; return; }
    if (!file) { status.textContent = "Choose a background photo first."; return; }
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) { status.textContent = "Use JPG, PNG or WebP up to 5 MB."; return; }
    btn.disabled = true;
    try {
      const { error } = await window.esstSupabase.storage.from("menu-photos").upload(HEADER_BACKGROUND_PATH, file, { contentType: file.type, upsert: true });
      if (error) throw error;
      applyHeaderBackground(HEADER_BACKGROUND_URL + "?v=" + Date.now());
      status.textContent = "Header background updated for all visitors.";
      $("#headerBackgroundPhoto").value = "";
    } catch (err) {
      status.textContent = err.message || "Could not upload the header photo.";
    } finally { btn.disabled = false; }
  });
  loadHeaderBackground().catch(() => {});


  $("#categoryForm").addEventListener("submit",async e=>{e.preventDefault();setAdminMessage("");if(user?.role!=="admin")return setAdminMessage("Administrator access required.");const form=e.currentTarget,btn=form.querySelector("button[type=submit]"),name=$("#newCategory").value.trim();if(!name)return;btn.disabled=true;try{const {error}=await window.esstSupabase.from("menu_categories").insert({name,sort_order:0});if(error)throw error;form.reset();await refreshAdminPanel();await reloadMenu();setAdminMessage("Category added.");}catch(err){setAdminMessage(err.message||"Could not add category.");}finally{btn.disabled=false;}});
  $("#dishForm").addEventListener("submit",async e=>{e.preventDefault();setAdminMessage("");if(user?.role!=="admin")return setAdminMessage("Administrator access required.");const btn=$("#saveDishBtn"),file=$("#dishPhoto").files[0];if(!file)return setAdminMessage("Choose a photo first.");if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024)return setAdminMessage("Use JPG, PNG or WebP up to 5 MB.");btn.disabled=true;try{const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg",path=crypto.randomUUID()+"."+ext;const {error:ue}=await window.esstSupabase.storage.from("menu-photos").upload(path,file,{contentType:file.type,upsert:false});if(ue)throw ue;const {data:{publicUrl}}=window.esstSupabase.storage.from("menu-photos").getPublicUrl(path);const name=$("#dishName").value.trim(),slug=name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString(36);const {error}=await window.esstSupabase.from("menu_items").insert({category_id:$("#dishCategory").value,slug,name,description:$("#dishDescription").value.trim(),price_da:Number($("#dishPrice").value),image_url:publicUrl,is_available:true});if(error)throw error;$("#dishForm").reset();await refreshAdminPanel();await reloadMenu();setAdminMessage("Plate and photo added.");}catch(err){setAdminMessage(err.message||"Could not save the plate.");}finally{btn.disabled=false;}});
  $("#adminPanel").addEventListener("click",async e=>{const c=e.target.closest("[data-delete-category]"),d=e.target.closest("[data-delete-dish]");if(!c&&!d)return;if(user?.role!=="admin")return setAdminMessage("Administrator access required.");const isCat=!!c,id=(c||d).dataset[isCat?"deleteCategory":"deleteDish"];if(!confirm("Delete this "+(isCat?"category":"plate")+"? This cannot be undone."))return;try{let photoPath=null;if(!isCat){const {data:item,error:readError}=await window.esstSupabase.from("menu_items").select("image_url").eq("id",id).single();if(readError)throw readError;const url=item?.image_url||"";const marker="/storage/v1/object/public/menu-photos/";const pos=url.indexOf(marker);if(pos>=0)photoPath=decodeURIComponent(url.slice(pos+marker.length).split("?")[0]);}const {error}=await window.esstSupabase.from(isCat?"menu_categories":"menu_items").delete().eq("id",id);if(error)throw error;if(photoPath){const {error:photoError}=await window.esstSupabase.storage.from("menu-photos").remove([photoPath]);if(photoError)setAdminMessage("Plate deleted, but its photo could not be removed: "+photoError.message);}await refreshAdminPanel();await reloadMenu();if(!photoPath||!$("#adminMessage").textContent) setAdminMessage("Deleted successfully.");}catch(err){setAdminMessage(isCat?"Could not delete category: "+err.message:err.message||"Could not delete plate.");}});
  async function reloadMenu(){const m=await api("/api/menu");if(!m.dishes?.length)throw new Error("No active dishes are available in the database.");MENU.splice(0,MENU.length,...m.dishes);CATS.splice(0,CATS.length,...(m.categories?.length?m.categories:[...new Set(m.dishes.map(d=>d.cat))]));byId=Object.fromEntries(MENU.map(d=>[d.id,d]));cart=Object.fromEntries(Object.entries(cart).filter(([id])=>byId[id]));menuReady=true;renderChips();renderDishes();renderTray();}

  /* ---------- Start ---------- */
  $("#year").textContent = new Date().getFullYear();
  renderChips();
  renderDishes();
  renderUser();
  renderTray();
  updateHeader();
  api("/api/me").then(u => { user = u.email ? u : null; renderUser(); }).catch(() => {});
  /* Load the database menu before enabling orders; sample menu IDs are not valid order IDs. */
  reloadMenu().catch(err => {
    menuReady = false;
    $("#status").className = "status";
    $("#statusText").textContent = err.message || "Could not load the menu. Please refresh.";
    $("#placeOrder").disabled = true;
  });
})();
