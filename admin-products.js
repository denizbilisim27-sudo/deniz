/* Deniz Market admin product management */
(() => {
 const cfg=window.MARKET_SUPABASE_CONFIG;
 const db=window.supabase&&cfg?window.supabase.createClient(cfg.url,cfg.publishableKey):null;
 let products=[]; let user=null;
 const esc=s=>String(s??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));
 const money=n=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY'}).format(Number(n||0));
 function renderProducts(){return '<div class="section-head"><div><h2>Ürün kataloğu</h2><p>Ürünleri yönetin ve Excel listesinden toplu aktarın.</p></div></div><div id="productAdminMount"><div class="notice">Yönetici hesabı kontrol ediliyor…</div></div>';}
 async function load(){
  const m=document.querySelector('#productAdminMount');if(!m)return;
  if(!db){m.innerHTML='<div class="notice">Supabase bağlantısı kurulamadı.</div>';return;}
  const auth=await db.auth.getUser();user=auth.data&&auth.data.user;
  if(!user){m.innerHTML='<div class="notice">Yönetici oturumu bulunamadı. Mağazaya dönüp Yönetim Paneli düğmesine tekrar basın.</div>';return;}
  const rr=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
  if(rr.error){m.innerHTML='<div class="notice">Yetki kontrolü yapılamadı: '+esc(rr.error.message)+'</div>';return;}
  if(!rr.data||!['owner','admin'].includes(String(rr.data.role).toLowerCase())){m.innerHTML='<div class="notice">Bu hesapta yönetici yetkisi bulunmuyor.</div>';return;}
  const r=await db.from('products').select('id,name,description,image_url,price,purchase_price,stock,barcode,is_active,category_id,categories(name)').order('name');
  if(r.error){m.innerHTML='<div class="notice">Ürünler okunamadı: '+esc(r.error.message)+'<br>Veritabanı güncelleme SQL dosyasını çalıştırdınız mı?</div>';return;}
  products=(r.data||[]).map(p=>Object.assign({},p,{category:p.categories&&p.categories.name||''}));
  m.innerHTML='<div class="notice">Giriş: '+esc(user.email)+' · Yönetici <button id="marketLogout" class="text-action">Çıkış</button></div><div class="toolbar" style="display:flex;gap:8px;flex-wrap:wrap"><input id="marketSearch" class="search" placeholder="Ürün ara…" style="flex:1;min-width:160px"><button id="marketAdd" class="button primary">＋ Ürün ekle</button><label class="button secondary" for="marketExcel">Excel aktar (.xlsx)</label><input id="marketExcel" type="file" accept=".xlsx,.xls" hidden></div><div class="notice">Excel dosyasındaki Ürünler sayfasını okur. Ürün kodu/barkod eşleşirse kayıt güncellenir.</div><div class="table-panel"><div class="table-wrap"><table><thead><tr><th>ÜRÜN</th><th>KATEGORİ</th><th>ALIŞ</th><th>SATIŞ</th><th>STOK</th><th>İŞLEM</th></tr></thead><tbody id="marketRows"></tbody></table></div></div><div id="marketEditor"></div>';
  draw();document.querySelector('#marketSearch').oninput=e=>draw(e.target.value);document.querySelector('#marketAdd').onclick=()=>editor();document.querySelector('#marketLogout').onclick=async()=>{await db.auth.signOut();load();};document.querySelector('#marketExcel').onchange=importExcel;
 }
 function draw(q=''){const t=document.querySelector('#marketRows');if(!t)return;const list=products.filter(p=>(p.name+' '+p.category+' '+(p.barcode||'')).toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')));t.innerHTML=list.length?list.map(p=>'<tr><td><b>'+esc(p.name)+'</b><small style="display:block">'+esc(p.barcode||'Barkod yok')+'</small></td><td>'+esc(p.category)+'</td><td>'+money(p.purchase_price)+'</td><td>'+money(p.price)+'</td><td>'+p.stock+'</td><td><button class="row-actions" data-edit="'+p.id+'">Düzenle</button></td></tr>').join(''):'<tr><td colspan="6" class="empty">Henüz ürün yok. Ürün ekleyebilir veya Excel aktarabilirsiniz.</td></tr>';t.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editor(products.find(p=>String(p.id)===b.dataset.edit)));}
 function editor(p){p=p||{};const m=document.querySelector('#marketEditor');m.innerHTML='<section class="setting-card" style="margin-top:14px"><h3>'+(p.id?'Ürünü düzenle':'Yeni ürün')+'</h3><form id="marketProductForm"><input type="hidden" name="id" value="'+esc(p.id||'')+'"><div class="form-grid"><label>Ürün adı<input name="name" required value="'+esc(p.name||'')+'"></label><label>Kategori<input name="category" required value="'+esc(p.category||'')+'"></label><label>Alış fiyatı<input name="purchase_price" type="number" min="0" step=".01" value="'+esc(p.purchase_price??'')+'"></label><label>Satış fiyatı<input name="price" type="number" min="0" step=".01" required value="'+esc(p.price??'')+'"></label><label>Stok<input name="stock" type="number" min="0" step="1" required value="'+esc(p.stock??0)+'"></label><label>Barkod / ürün kodu<input name="barcode" value="'+esc(p.barcode||'')+'"></label></div><label>Fotoğraf adresi<input name="image_url" type="url" value="'+esc(p.image_url||'')+'"></label><label>Açıklama<textarea name="description" rows="3">'+esc(p.description||'')+'</textarea></label><label><input type="checkbox" name="is_active" '+(p.is_active===false?'':'checked')+'> Mağazada satışta göster</label><button class="button primary">Kaydet</button> <button type="button" id="cancelEdit" class="button secondary">Vazgeç</button></form></section>';
  document.querySelector('#cancelEdit').onclick=()=>m.innerHTML='';document.querySelector('#marketProductForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);let catId=null;const cn=String(f.get('category')).trim();let c=await db.from('categories').select('id').eq('name',cn).maybeSingle();if(c.error){alert(c.error.message);return;}if(!c.data){c=await db.from('categories').insert({name:cn}).select('id').single();if(c.error){alert(c.error.message);return;}}catId=c.data.id;const data={name:String(f.get('name')).trim(),category_id:catId,price:Number(f.get('price')),purchase_price:f.get('purchase_price')===''?null:Number(f.get('purchase_price')),stock:Number(f.get('stock')),barcode:String(f.get('barcode')||'').trim()||null,image_url:String(f.get('image_url')||'').trim()||null,description:String(f.get('description')||'').trim()||null,is_active:f.get('is_active')==='on'};const id=String(f.get('id')||'');const result=id?await db.from('products').update(data).eq('id',id):await db.from('products').insert(data);if(result.error){alert('Kaydedilemedi: '+result.error.message);return;}alert('Ürün veritabanına kaydedildi.');load();};
 }
 async function importExcel(e){const file=e.target.files&&e.target.files[0];if(!file)return;if(!window.XLSX){alert('Excel okuyucusu yüklenemedi.');return;}try{const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});const sh=wb.Sheets['Ürünler']||wb.Sheets[wb.SheetNames[0]];const rows=XLSX.utils.sheet_to_json(sh,{defval:''});let n=0;for(const row of rows){const name=String(row['Ürün Adı']||'').trim();if(!name)continue;const category=String(row['Kategori']||'').trim();let category_id=null;if(category){let c=await db.from('categories').select('id').eq('name',category).maybeSingle();if(c.error)throw c.error;if(!c.data){c=await db.from('categories').insert({name:category}).select('id').single();if(c.error)throw c.error;}category_id=c.data.id;}const code=String(row['Ürün Kodu']||row['Barkod']||'').trim();const data={name,category_id,price:Number(row['Satış Fiyatı (TL)']||0),purchase_price:row['Alış Fiyatı (TL)']===''?null:Number(row['Alış Fiyatı (TL)']||0),stock:Math.max(0,Math.floor(Number(row['Stok Miktarı']||0))),barcode:code||null,description:String(row['Açıklama']||'').trim()||null,is_active:String(row['Satışta mı?']||'Evet').toLocaleLowerCase('tr')!=='hayır'};let old=null;if(code){const f=await db.from('products').select('id').eq('barcode',code).maybeSingle();if(f.error)throw f.error;old=f.data;}const saved=old?await db.from('products').update(data).eq('id',old.id):await db.from('products').insert(data);if(saved.error)throw saved.error;n++;}alert(n+' ürün aktarıldı.');load();}catch(err){alert('Excel aktarımı durdu: '+(err.message||err));}finally{e.target.value='';}}
 async function hasAdminAccess(){
  if(!db) throw new Error('Supabase bağlantısı kurulamadı. Sayfayı yenileyip tekrar deneyin.');
  const {data,error}=await db.auth.getUser();
  if(error) throw error;
  if(!data.user) return false;
  const role=await db.from('user_roles').select('role').eq('user_id',data.user.id).maybeSingle();
  if(role.error) throw role.error;
  return !!(role.data&&['owner','admin'].includes(String(role.data.role).toLowerCase()));
 }
 function showLogin(){
  let overlay=document.getElementById('marketAuthOverlay');
  if(!overlay){overlay=document.createElement('div');overlay.id='marketAuthOverlay';overlay.className='market-auth-overlay';overlay.innerHTML='<section class="market-auth-card"><div class="market-auth-brand">🛒 Deniz Market</div><h2>Yönetici girişi</h2><p>Yönetim paneline devam etmek için yetkili e-posta ve şifrenizle giriş yapın.</p><form id="marketAuthForm"><label>E-posta adresi<input name="email" type="email" autocomplete="username" required placeholder="E-posta adresiniz"></label><label>Şifre<input name="password" type="password" autocomplete="current-password" required placeholder="Şifreniz"></label><div id="marketAuthError" role="alert"></div><button class="button primary" type="submit">Giriş yap</button><button class="button secondary" type="button" id="marketAuthCancel">Vazgeç</button></form></section>';document.body.appendChild(overlay);}
  overlay.hidden=false;
  document.getElementById('marketAuthCancel').onclick=()=>{overlay.hidden=true;};
  document.getElementById('marketAuthForm').onsubmit=async e=>{
   e.preventDefault();const form=e.currentTarget;const submit=form.querySelector('button[type="submit"]');const errorBox=document.getElementById('marketAuthError');submit.disabled=true;submit.textContent='Kontrol ediliyor…';errorBox.textContent='';
   const values=new FormData(form);
   try{
    const result=await db.auth.signInWithPassword({email:String(values.get('email')).trim(),password:String(values.get('password'))});
    if(result.error) throw result.error;
    const allowed=await hasAdminAccess();
    if(!allowed){await db.auth.signOut();throw new Error('Bu e-posta hesabına yönetici yetkisi verilmemiş.');}
    overlay.hidden=true;document.body.classList.add('admin-mode');window.scrollTo(0,0);
    if(typeof window.marketSetPage==='function')window.marketSetPage('dashboard');
   }catch(err){errorBox.textContent=err.message||'Giriş yapılamadı. Bilgileri kontrol edin.';}
   finally{submit.disabled=false;submit.textContent='Giriş yap';}
  };
  const email=overlay.querySelector('[name="email"]');if(email)email.focus();
 }
 window.marketOpenAdminLogin=async()=>{
  try{if(await hasAdminAccess()){document.body.classList.add('admin-mode');window.scrollTo(0,0);if(typeof window.marketSetPage==='function')window.marketSetPage('dashboard');return;}}
  catch(err){console.error(err);}
  if(!db){alert('Giriş bağlantısı kurulamadı. Lütfen sayfayı yenileyin.');return;}
  showLogin();
 };
 async function marketHasAdmin(){
  if(!db)throw new Error('Supabase bağlantısı kurulamadı.');
  const a=await db.auth.getUser();if(a.error)throw a.error;if(!a.data.user)return false;
  const q=await db.from('user_roles').select('role').eq('user_id',a.data.user.id).maybeSingle();
  if(q.error)throw q.error;return !!(q.data&&['owner','admin'].includes(String(q.data.role).toLowerCase()));
 }
 function marketShowLogin(){
  let o=document.getElementById('marketAuthOverlay');
  if(!o){o=document.createElement('div');o.id='marketAuthOverlay';o.className='market-auth-overlay';o.innerHTML='<section class="market-auth-card"><div class="market-auth-brand">🛒 Deniz Market</div><h2>Yönetici girişi</h2><p>Yetkili e-posta ve şifrenizle giriş yapın.</p><form id="marketAuthForm"><label>E-posta adresi<input name="email" type="email" autocomplete="username" required></label><label>Şifre<input name="password" type="password" autocomplete="current-password" required></label><div id="marketAuthError" role="alert"></div><button class="button primary" type="submit">Giriş yap</button><button class="button secondary" type="button" id="marketAuthCancel">Vazgeç</button></form></section>';document.body.appendChild(o);}
  o.hidden=false;document.getElementById('marketAuthCancel').onclick=()=>o.hidden=true;
  document.getElementById('marketAuthForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget),btn=e.currentTarget.querySelector('[type=submit]'),err=document.getElementById('marketAuthError');btn.disabled=true;btn.textContent='Kontrol ediliyor…';err.textContent='';
   try{const a=await db.auth.signInWithPassword({email:String(f.get('email')).trim(),password:String(f.get('password'))});if(a.error)throw a.error;if(!await marketHasAdmin()){await db.auth.signOut();throw new Error('Bu hesapta yönetici yetkisi bulunmuyor.');}
    o.hidden=true;document.body.classList.add('admin-mode');window.scrollTo(0,0);if(window.marketSetPage)window.marketSetPage('dashboard');
   }catch(ex){err.textContent=ex.message||'Giriş yapılamadı.';}finally{btn.disabled=false;btn.textContent='Giriş yap';}
  };
 }
 window.marketOpenAdminLogin=async()=>{try{if(await marketHasAdmin()){document.body.classList.add('admin-mode');window.scrollTo(0,0);if(window.marketSetPage)window.marketSetPage('dashboard');return;}}catch(ex){console.error(ex);}
  if(!db){alert('Giriş bağlantısı kurulamadı. Sayfayı yenileyin.');return;}marketShowLogin();
 };
 window.renderProducts=renderProducts;
 document.addEventListener('click',e=>{if(e.target.closest('.nav-item[data-page="products"]')||e.target.closest('[data-goto="products"]'))setTimeout(load,100);});
 window.marketReloadProducts=load;
 window.marketCheckAdmin=hasAdminAccess;
})();