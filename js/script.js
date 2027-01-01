(() => {
  "use strict";

  /* Missing pictures are removed here: inline handlers are blocked by the security policy */
  document.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.remove(); }, true);
  document.querySelectorAll(".logo img").forEach(i => { if (i.complete && !i.naturalWidth) i.remove(); });

  const { CATS, MENU, PHOTO_BY_ID, DISH_KEY_BY_SLUG, ART } = window.ESST_MENU_DATA;
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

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

  const api = window.ESST_DATA_API;
  let user = null;
  let byId = Object.fromEntries(MENU.map(d => [d.id, d]));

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
        <span class="dish-art" aria-hidden="true">${ART[d.artKey || d.id] || ART.fallback || ""}</span>
        <img src="${esc(d.image || PHOTO_BY_ID[d.id] || "")}" alt="${esc(d.name)}" loading="lazy">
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
    if (!["student","admin"].includes(user.role)) { setStatus("Only student and administrator accounts can place orders.", false); return; }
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
