/* ESST admin UI: menu management and order history. */
(() => {
  "use strict";
  window.ESST_ADMIN = function ({ $, esc, fmt, getUser, reloadMenu }) {
  const node=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=String(value);return el;};
  function setAdminMessage(m){const el=$("#adminMessage");if(el)el.textContent=m||"";}
  function formatOrderDate(value){return new Date(value).toLocaleString("en-DZ",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Algiers"});}
  async function refreshAdminOrders(){
    if(getUser()?.role!=="admin")return;
    const host=$("#adminOrders");
    host.replaceChildren(node("p","hint","Loading orders…"));
    const {data:orders,error}=await window.esstSupabase
      .from("orders")
      .select("id,user_id,status,note,total_da,pickup_at,created_at,profiles(full_name),order_items(item_name,quantity,unit_price_da,line_total_da)")
      .order("created_at",{ascending:false})
      .limit(100);
    if(error)throw error;
    if(!orders?.length){host.replaceChildren(node("p","hint","No student orders yet. New orders will appear here."));return;}
    const cards=orders.map(o=>{
      const card=node("article","order-log"),top=node("div","order-log-top"),identity=node("div");
      const student=o.profiles?.full_name||("Student "+String(o.user_id||"").slice(0,8));
      identity.append(node("strong","",student),node("small","",formatOrderDate(o.created_at)));
      top.append(identity,node("span","order-status",o.status||""));
      const list=node("ul");
      (o.order_items||[]).forEach(i=>{const li=node("li"),name=node("span","",String(i.item_name||"")+" × "+String(i.quantity??"")),price=node("strong","",fmt(Number(i.line_total_da)||0)+" DA");li.append(name,price);list.append(li);});
      const bottom=node("div","order-log-bottom");bottom.append(node("span","","Total"),node("strong","",fmt(Number(o.total_da)||0)+" DA"));
      card.append(top,list,bottom);
      if(o.note)card.append(node("p","order-note","Note: "+o.note));
      card.append(node("small","order-id","Order #"+String(o.id).slice(0,8).toUpperCase()+" · Pickup "+formatOrderDate(o.pickup_at)));
      return card;
    });
    host.replaceChildren(...cards);
  }
  async function refreshAdminPanel(){
    if(getUser()?.role!=="admin")return;
    const sb=window.esstSupabase;
    if(!sb)throw new Error("Supabase is not configured.");
    const [{data:c,error:ce},{data:d,error:de}]=await Promise.all([
      sb.from("menu_categories").select("id,name,sort_order").order("sort_order"),
      sb.from("menu_items").select("id,name,price_da,category_id,menu_categories(name)").order("name")
    ]);
    if(ce)throw ce;if(de)throw de;
    const categorySelect=$("#dishCategory"),categoryHost=$("#adminCategories"),dishHost=$("#adminDishes");
    categorySelect.replaceChildren(...c.map(x=>{const option=node("option","",x.name);option.value=x.id;return option;}));
    categoryHost.replaceChildren(...(c.length?c.map(x=>{const row=node("div","admin-row"),label=node("span","",x.name),button=node("button","","Delete");button.type="button";button.dataset.deleteCategory=x.id;row.append(label,button);return row;}):[node("p","hint","No categories yet.")]));
    dishHost.replaceChildren(...(d.length?d.map(x=>{const row=node("div","admin-row"),label=node("span"),strong=node("strong","",x.name),small=node("small","",(x.menu_categories?.name||"Uncategorised")+" · "+fmt(x.price_da)),button=node("button","","Delete");label.append(strong,small);button.type="button";button.dataset.deleteDish=x.id;row.append(label,button);return row;}):[node("p","hint","No plates yet.")]));
    await refreshAdminOrders();
  }
  $("#refreshOrdersBtn").addEventListener("click",()=>refreshAdminOrders().catch(err=>setAdminMessage("Could not load order history: "+err.message)));



  $("#categoryForm").addEventListener("submit",async e=>{e.preventDefault();setAdminMessage("");if(getUser()?.role!=="admin")return setAdminMessage("Administrator access required.");const form=e.currentTarget,btn=form.querySelector("button[type=submit]"),name=$("#newCategory").value.trim();if(!name)return;btn.disabled=true;try{const {error}=await window.esstSupabase.from("menu_categories").insert({name,sort_order:0});if(error)throw error;form.reset();await refreshAdminPanel();await reloadMenu();setAdminMessage("Category added.");}catch(err){setAdminMessage(err.message||"Could not add category.");}finally{btn.disabled=false;}});
  $("#dishForm").addEventListener("submit",async e=>{e.preventDefault();setAdminMessage("");if(getUser()?.role!=="admin")return setAdminMessage("Administrator access required.");const btn=$("#saveDishBtn"),file=$("#dishPhoto").files[0];if(!file)return setAdminMessage("Choose a photo first.");if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5*1024*1024)return setAdminMessage("Use JPG, PNG or WebP up to 5 MB.");btn.disabled=true;try{const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg",path=crypto.randomUUID()+"."+ext;const {error:ue}=await window.esstSupabase.storage.from("menu-photos").upload(path,file,{contentType:file.type,upsert:false});if(ue)throw ue;const {data:{publicUrl}}=window.esstSupabase.storage.from("menu-photos").getPublicUrl(path);const name=$("#dishName").value.trim(),slug=name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString(36);const {error}=await window.esstSupabase.from("menu_items").insert({category_id:$("#dishCategory").value,slug,name,description:$("#dishDescription").value.trim(),price_da:Number($("#dishPrice").value),image_url:publicUrl,is_available:true});if(error)throw error;$("#dishForm").reset();await refreshAdminPanel();await reloadMenu();setAdminMessage("Plate and photo added.");}catch(err){setAdminMessage(err.message||"Could not save the plate.");}finally{btn.disabled=false;}});
  $("#adminPanel").addEventListener("click",async e=>{const c=e.target.closest("[data-delete-category]"),d=e.target.closest("[data-delete-dish]");if(!c&&!d)return;if(getUser()?.role!=="admin")return setAdminMessage("Administrator access required.");const isCat=!!c,id=(c||d).dataset[isCat?"deleteCategory":"deleteDish"];if(!confirm("Delete this "+(isCat?"category":"plate")+"? This cannot be undone."))return;try{let photoPath=null;if(!isCat){const {data:item,error:readError}=await window.esstSupabase.from("menu_items").select("image_url").eq("id",id).single();if(readError)throw readError;const url=item?.image_url||"";const marker="/storage/v1/object/public/menu-photos/";const pos=url.indexOf(marker);if(pos>=0)photoPath=decodeURIComponent(url.slice(pos+marker.length).split("?")[0]);}const {error}=await window.esstSupabase.from(isCat?"menu_categories":"menu_items").delete().eq("id",id);if(error)throw error;if(photoPath){const {error:photoError}=await window.esstSupabase.storage.from("menu-photos").remove([photoPath]);if(photoError)setAdminMessage("Plate deleted, but its photo could not be removed: "+photoError.message);}await refreshAdminPanel();await reloadMenu();if(!photoPath||!$("#adminMessage").textContent) setAdminMessage("Deleted successfully.");}catch(err){setAdminMessage(isCat?"Could not delete category: "+err.message:err.message||"Could not delete plate.");}});
    return { refreshAdminPanel, refreshAdminOrders, setAdminMessage };
  };
})();
