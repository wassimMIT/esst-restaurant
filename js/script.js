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
  const admin = window.ESST_ADMIN({ $, esc, fmt, getUser: () => user, reloadMenu: () => reloadMenu() });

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
    const chips=["All",...CATS].map(c=>{const button=document.createElement("button"),count=document.createElement("b");button.type="button";button.className="chip"+(c===activeCat?" active":"");button.dataset.cat=c;button.append(document.createTextNode(c+" "),count);count.textContent=String(c==="All"?MENU.length:MENU.filter(d=>d.cat===c).length);return button;});
    $("#chips").replaceChildren(...chips);
  }

  function dishCard(d) {
    const card=document.createElement("article"),media=document.createElement("div"),art=document.createElement("span"),img=document.createElement("img"),body=document.createElement("div"),name=document.createElement("h3"),price=document.createElement("p"),desc=document.createElement("p"),add=document.createElement("button"),prep=document.createElement("span");
    card.className="dish";media.className="dish-img";art.className="dish-art";art.setAttribute("aria-hidden","true");
    const artwork=ART[d.artKey||d.id]||ART.fallback||"";
    if(artwork){const parsed=new DOMParser().parseFromString(artwork,"image/svg+xml");if(parsed.documentElement.localName==="svg"&&!parsed.querySelector("parsererror"))art.append(document.importNode(parsed.documentElement,true));}
    img.src=d.image||PHOTO_BY_ID[d.id]||"";img.alt=d.name||"";img.loading="lazy";
    if(d.spicy){const tag=document.createElement("span");tag.className="tag";tag.textContent="Spicy";media.append(tag);}
    prep.className="prep";prep.textContent=String(d.prep)+" min ";const clock=document.createElementNS("http://www.w3.org/2000/svg","svg"),use=document.createElementNS("http://www.w3.org/2000/svg","use");clock.setAttribute("class","icon");use.setAttribute("href","#i-clock");clock.append(use);prep.prepend(clock);
    media.append(art,img,prep);body.className="dish-body";name.textContent=d.name||"";price.className="price";price.textContent=fmt(d.price);desc.className="desc";desc.textContent=d.desc||"";
    add.className="add";add.type="button";add.dataset.add=d.id;add.setAttribute("aria-label","Add "+(d.name||"dish")+" to your tray");add.textContent="+";
    body.append(name,price,desc,add);card.append(media,body);return card;
  }

  function renderDishes() {
    const list = activeCat === "All" ? MENU : MENU.filter(d => d.cat === activeCat);
    const host=$("#dishes");
    host.replaceChildren(...(list.length?list.map(dishCard):[Object.assign(document.createElement("p"),{className:"empty",textContent:"Nothing here yet. Check back soon."})]));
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
    const trayRows=ids.map(id=>{
      const d=byId[id],li=document.createElement("li"),label=document.createElement("span"),small=document.createElement("small"),qty=document.createElement("span"),dec=document.createElement("button"),amount=document.createElement("b"),inc=document.createElement("button");
      label.className="nm";label.append(document.createTextNode(d.name));small.textContent=fmt(d.price)+" each";label.append(small);
      qty.className="qty";dec.type="button";dec.dataset.dec=id;dec.setAttribute("aria-label","Remove one "+d.name);dec.textContent="−";
      amount.textContent=String(cart[id]);inc.type="button";inc.dataset.inc=id;inc.setAttribute("aria-label","Add one "+d.name);inc.textContent="+";
      qty.append(dec,amount,inc);li.append(label,qty);return li;
    });
    $("#trayList").replaceChildren(...trayRows);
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
    if(u?.role==="admin") admin.refreshAdminPanel().catch(err=>admin.setAdminMessage(err.message));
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
  $("#openAdminPanel").addEventListener("click",e=>{e.preventDefault();dlg.close();$("#adminPanel").hidden=false;$("#adminPanel").scrollIntoView({behavior:"smooth",block:"start"});admin.refreshAdminPanel().catch(err=>admin.setAdminMessage(err.message));});
  $("#openAdminLogs").addEventListener("click",e=>{e.preventDefault();dlg.close();$("#adminPanel").hidden=false;admin.refreshAdminPanel().catch(err=>admin.setAdminMessage(err.message));$("#adminPanel").scrollIntoView({behavior:"smooth",block:"start"});setTimeout(()=>$("#adminOrders").scrollIntoView({behavior:"smooth",block:"start"}),180);});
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
