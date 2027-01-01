/* ESST Supabase data access. UI and event handling live in script.js. */
(() => {
  "use strict";
  const { PHOTO_BY_ID, DISH_KEY_BY_SLUG } = window.ESST_MENU_DATA;
  async function api(path,body){
    const sb=window.esstSupabase;if(!sb)throw new Error("Supabase is not connected. Add the project URL and publishable key in the configuration block in index.html.");
    const fail=e=>{if(e)throw new Error(e.message||"The request failed.");};
    if(path==="/api/login"){const {data,error}=await sb.auth.signInWithPassword({email:body.email,password:body.password});fail(error);const {data:p,error:pe}=await sb.from("profiles").select("full_name,role").eq("id",data.user.id).single();fail(pe);return {email:data.user.email,name:p.full_name||data.user.email.split("@")[0],role:p.role,method:"email"};}
    if(path==="/api/logout"){const {error}=await sb.auth.signOut();fail(error);return {};}
    if(path==="/api/me"){const {data:{user:u},error}=await sb.auth.getUser();if(error&&error.name!=="AuthSessionMissingError")fail(error);if(!u)return {};const {data:p,error:pe}=await sb.from("profiles").select("full_name,role").eq("id",u.id).single();fail(pe);return {email:u.email,name:p.full_name||u.email.split("@")[0],role:p.role,method:"email"};}
    if(path==="/api/menu"){const [{data:c,error:ce},{data:d,error:de}]=await Promise.all([sb.from("menu_categories").select("id,name,sort_order").eq("is_active",true).order("sort_order"),sb.from("menu_items").select("id,slug,name,description,price_da,image_url,category_id,menu_categories(name)").eq("is_available",true).order("name")]);fail(ce);fail(de);return {categories:c.map(x=>x.name),dishes:d.map(x=>({id:x.id,name:x.name,cat:x.menu_categories.name,price:x.price_da,prep:10,desc:x.description,artKey:DISH_KEY_BY_SLUG[x.slug] || x.slug,image:x.image_url || PHOTO_BY_ID[DISH_KEY_BY_SLUG[x.slug] || x.slug] || null}))};}
    if(path==="/api/orders"){const {data:{user:u},error:authError}=await sb.auth.getUser();fail(authError);if(!u)throw new Error("Please log in with a student or administrator account to place an order.");const {data:p,error:profileError}=await sb.from("profiles").select("role").eq("id",u.id).single();fail(profileError);if(!["student","admin"].includes(p?.role))throw new Error("Only student and administrator accounts can place orders.");const {data,error}=await sb.rpc("place_order",{p_items:body.items,p_note:body.note||""});fail(error);const o=Array.isArray(data)?data[0]:data;return {id:String(o.order_id).slice(0,8).toUpperCase(),pickup:"11:30 AM",total:o.total_da};}
    throw new Error("Unsupported request.");
  }

  window.ESST_DATA_API = api;
})();
