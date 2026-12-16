const $ = (s, root=document) => root.querySelector(s);
const state = {
  page: "dashboard",
  products: [
    {id:1,name:"Filtre Kahve 250 g",category:"Gıda",price:129.90,stock:24,sku:"GID-001",icon:"☕"},
    {id:2,name:"Doğal Zeytinyağı 1 L",category:"Gıda",price:245,stock:8,sku:"GID-002",icon:"🫒"},
    {id:3,name:"Bambu Mutfak Havlusu",category:"Ev & Yaşam",price:89.50,stock:42,sku:"EV-003",icon:"🧻"},
    {id:4,name:"Sıvı El Sabunu 500 ml",category:"Temizlik",price:54.90,stock:5,sku:"TEM-004",icon:"🧴"}
  ],
  orders: [
    {id:1024,customer:"Ayşe Yılmaz",date:"Bugün, 10:42",total:374.80,status:"Yeni",items:"Filtre Kahve × 1, Zeytinyağı × 1"},
    {id:1023,customer:"Mehmet Demir",date:"Bugün, 09:18",total:144.40,status:"Hazırlanıyor",items:"Mutfak Havlusu × 1, El Sabunu × 1"},
    {id:1022,customer:"Zeynep Kaya",date:"Dün, 17:05",total:245,status:"Tamamlandı",items:"Doğal Zeytinyağı × 1"}
  ],
  employees:[{name:"Mağaza personeli",role:"Sipariş görüntüleme",active:true}]
};
try{const saved=JSON.parse(localStorage.getItem("market-demo-orders")||"[]");if(Array.isArray(saved)){const ids=new Set(state.orders.map(o=>String(o.id)));state.orders=[...saved.filter(o=>!ids.has(String(o.id))),...state.orders];}}catch(e){console.warn("Demo sipariş kayıtları okunamadı.",e);}
const money = n => new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"}).format(n);
const date = new Intl.DateTimeFormat("tr-TR",{weekday:"long",day:"numeric",month:"long"});
$("#today").textContent = date.format(new Date());
function setPage(page){state.page=page;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#pageTitle").textContent=({dashboard:"Genel Bakış",products:"Ürünler & Stok",orders:"Siparişler",customers:"Müşteriler",employees:"Personel & Yetkiler",settings:"Ayarlar"})[page];render();}
window.marketSetPage=setPage;
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>{setPage(b.dataset.page);$("#sidebar").classList.remove("open")}));
$("#menuButton").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
const savedTheme=localStorage.getItem("market-theme");if(savedTheme==="dark")document.body.classList.add("dark");
function updateThemeButton(){$("#themeToggle").textContent=document.body.classList.contains("dark")?"☀":"☾";}
updateThemeButton();
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("market-theme",document.body.classList.contains("dark")?"dark":"light");updateThemeButton();});
function statusPill(status){const cls=status==="Tamamlandı"?"green":status==="Yeni"?"orange":"";return '<span class="pill '+cls+'">'+status+'</span>'}
function tableOrders(list){return list.length?list.map(o=>'<tr><td><b>#'+o.id+'</b></td><td>'+o.customer+'</td><td>'+o.date+'</td><td>'+money(o.total)+'</td><td>'+statusPill(o.status)+'</td><td><button class="row-actions" data-order="'+o.id+'">Detay</button></td></tr>').join(""):'<tr><td colspan="6" class="empty">Henüz sipariş yok.</td></tr>'}
function productRows(list){return list.length?list.map(p=>'<tr><td><div class="product-cell"><span class="product-thumb">'+p.icon+'</span><span><b>'+escapeHtml(p.name)+'</b><small>'+escapeHtml(p.sku||"Kod yok")+'</small></span></div></td><td>'+escapeHtml(p.category)+'</td><td>'+money(p.price)+'</td><td>'+p.stock+'</td><td>'+(p.stock<=5?'<span class="pill orange">Kritik stok</span>':'<span class="pill green">Stokta</span>')+'</td></tr>').join(""):'<tr><td colspan="5" class="empty">Aramanızla eşleşen ürün bulunamadı.</td></tr>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderDashboard(){
 const total=state.orders.reduce((n,o)=>n+Number(o.total||0),0);
 const low=state.products.filter(p=>p.stock<=10);
 const todayOrders=state.orders.filter(o=>String(o.date||"").toLocaleLowerCase("tr").includes("bugün"));
 const bars=[34,48,42,68,55,82,100];
 return '<div class="admin-dashboard">'+
 '<div class="dash-welcome"><div><span class="dash-kicker">İŞLETME KONTROL MERKEZİ</span><h2>Mağazanızın genel durumu</h2><p>Siparişleri, ürünleri ve stok durumunu tek ekrandan takip edin.</p></div><button class="button primary" data-goto="products">＋ Yeni ürün ekle</button></div>'+
 '<div class="dash-kpis">'+
 '<article class="dash-kpi kpi-blue"><span class="kpi-symbol">🛍</span><small>TOPLAM SİPARİŞ</small><strong>'+state.orders.length+'</strong><em>Örnek kayıtlar dahil</em></article>'+
 '<article class="dash-kpi kpi-orange"><span class="kpi-symbol">₺</span><small>SİPARİŞ TUTARI</small><strong>'+money(total)+'</strong><em>Örnek veriler üzerinden</em></article>'+
 '<article class="dash-kpi kpi-green"><span class="kpi-symbol">▦</span><small>MEVCUT ÜRÜN</small><strong>'+state.products.length+'</strong><em>Katalogdaki ürün çeşidi</em></article>'+
 '<article class="dash-kpi kpi-purple"><span class="kpi-symbol">⚑</span><small>AZALAN STOK</small><strong>'+low.length+'</strong><em>10 adet ve altındaki ürünler</em></article></div>'+
 '<div class="dash-main-grid"><section class="dash-panel dash-sales"><div class="dash-panel-head"><div><span class="dash-kicker">SATIŞ ÖZETİ</span><h3>Sipariş tutarları</h3></div><span class="dash-period">Örnek görünüm</span></div><div class="dash-chart"><div class="dash-ylabels"><span>Yüksek</span><span>Orta</span><span>Düşük</span></div><div class="dash-chart-area"><div class="dash-grid-lines"><i></i><i></i><i></i></div><div class="dash-bars">'+bars.map((v,i)=>'<div class="dash-bar-wrap"><span class="dash-bar" style="height:'+v+'%"></span><small>'+["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"][i]+'</small></div>').join("")+'</div></div></div><p class="dash-disclaimer">Grafik tasarım örneğidir; canlı satış verisine bağlı değildir.</p></section>'+
 '<section class="dash-panel dash-latest"><div class="dash-panel-head"><div><span class="dash-kicker">TAKİP</span><h3>Yeni siparişler</h3></div><button class="text-action" data-goto="orders">Tümünü gör →</button></div><div class="dash-order-list">'+(state.orders.slice(0,4).map(o=>'<div class="dash-order-row"><span class="dash-order-icon">🛒</span><div><b>#'+o.id+' · '+escapeHtml(o.customer)+'</b><small>'+escapeHtml(o.date||"Tarih belirtilmedi")+'</small></div><strong>'+money(o.total)+'</strong></div>').join("")||'<div class="empty">Henüz sipariş yok.</div>')+'</div></section>'+
 '<section class="dash-panel dash-stock"><div class="dash-panel-head"><div><span class="dash-kicker">ENVANTER</span><h3>Stok uyarıları</h3></div><button class="text-action" data-goto="products">Stok yönetimi →</button></div>'+(low.length?low.map(p=>'<div class="dash-stock-row"><span class="dash-stock-icon">📦</span><div><b>'+escapeHtml(p.name)+'</b><small>'+escapeHtml(p.category)+'</small></div><strong class="'+(p.stock<=5?"stock-critical":"stock-warning")+'">'+p.stock+' adet</strong></div>').join(""):'<div class="empty">Kritik stok uyarısı bulunmuyor.</div>')+'</section>'+
 '<section class="dash-panel dash-shortcuts"><div class="dash-panel-head"><div><span class="dash-kicker">HIZLI ERİŞİM</span><h3>Yönetim işlemleri</h3></div></div><div class="dash-shortcut-grid"><button data-goto="products"><span>📦</span><b>Ürün ekle / düzenle</b><small>Ürün kataloğunu yönet</small></button><button data-goto="orders"><span>🧾</span><b>Siparişleri incele</b><small>Durumları güncelle</small></button><button data-goto="customers"><span>👥</span><b>Müşteriler</b><small>Müşteri alanı taslağı</small></button><button data-goto="settings"><span>⚙️</span><b>İşletme ayarları</b><small>Mağaza tercihleri</small></button></div></section></div>'+
 '<div class="dash-footnote">Bu ekrandaki rakamlar mevcut prototip verilerinden hesaplanır. Gerçek zamanlı raporlama, sunucu ve veritabanı bağlantısı tamamlandığında etkinleşecektir.</div></div>';
}
function renderProducts(){return '<div class="section-head"><div><h2>Ürün kataloğu</h2><p>Ürünlerini, fiyatlarını ve stok miktarlarını yönet.</p></div><button class="button primary" id="addProduct">＋ Ürün ekle</button></div><div class="toolbar"><input class="search" id="productSearch" placeholder="Ürün adı veya kategori ara…"></div><div class="table-panel"><div class="table-wrap"><table><thead><tr><th>ÜRÜN</th><th>KATEGORİ</th><th>FİYAT</th><th>STOK</th><th>DURUM</th></tr></thead><tbody id="productRows">'+productRows(state.products)+'</tbody></table></div></div>'}
function renderOrders(){return '<div class="section-head"><div><h2>Sipariş yönetimi</h2><p>Siparişleri incele ve hazırlık aşamalarını güncelle.</p></div></div><div class="notice"><b>Önizleme:</b> Durum değişiklikleri bu tarayıcıda saklanır. Gerçek müşterilerden internet üzerinden sipariş almak için sunucu bağlantısı gereklidir.</div><div class="table-panel"><div class="table-wrap"><table><thead><tr><th>SİPARİŞ</th><th>MÜŞTERİ</th><th>TARİH</th><th>TUTAR</th><th>DURUM</th><th>DETAY</th></tr></thead><tbody>'+ (state.orders.length?state.orders.map(o=>'<tr><td><b>#'+o.id+'</b></td><td>'+escapeHtml(o.customer)+'</td><td>'+escapeHtml(o.date||"—")+'</td><td>'+money(o.total)+'</td><td><select class="order-status-select" data-status="'+o.id+'">'+["Yeni","Onaylandı","Hazırlanıyor","Yola çıktı","Teslim edildi","İptal"].map(v=>'<option '+(o.status===v?'selected':'')+'>'+v+'</option>').join("")+'</select></td><td><button class="row-actions" data-order="'+o.id+'">Detay</button></td></tr>').join(""):'<tr><td colspan="6" class="empty">Henüz sipariş yok.</td></tr>')+'</tbody></table></div></div>'}
function renderCustomers(){return '<div class="section-head"><div><h2>Müşteriler</h2><p>Müşteri hesapları ve iletişim bilgileri.</p></div></div><div class="notice"><b>Bilgi:</b> Müşteri kayıt altyapısı sunucu ve veritabanı kurulduğunda etkinleştirilecek. Bu önizlemede gerçek müşteri bilgisi toplanmaz.</div><div class="panel"><div class="empty">Müşteri veritabanı henüz bağlanmadı.<br>Güvenli kayıt ve giriş sistemi sonraki altyapı aşamasında kurulacak.</div></div>'}
function renderEmployees(){return '<div class="section-head"><div><h2>Personel & yetkiler</h2><p>Personel rollerini ve erişim seviyelerini belirle.</p></div><button class="button primary" id="addEmployee">＋ Personel ekle</button></div><div class="notice"><b>Güvenlik:</b> Bu bölüm şu anda arayüz taslağıdır. Gerçek personel hesapları sunucu tarafında rol tabanlı yetkilendirme ile oluşturulmalıdır.</div><div class="table-panel"><table><thead><tr><th>PERSONEL</th><th>ROL</th><th>DURUM</th></tr></thead><tbody>'+state.employees.map(e=>'<tr><td>'+escapeHtml(e.name)+'</td><td>'+escapeHtml(e.role)+'</td><td>'+statusPill(e.active?"Aktif":"Pasif")+'</td></tr>').join("")+'</tbody></table></div>'}
function renderSettings(){return '<div class="section-head"><div><h2>Uygulama ayarları</h2><p>Mağaza bilgilerini ve görünüm tercihlerini düzenle.</p></div></div><div class="settings-grid"><section class="setting-card"><h3>Mağaza bilgileri</h3><p>Müşterilerin göreceği işletme adı ve iletişim bilgileri.</p><label>İşletme adı<input id="storeName" placeholder="Mağaza adınızı yazın"></label><label>Telefon<input placeholder="05xx xxx xx xx"></label><label>E-posta<input type="email" placeholder="ornek@magaza.com"></label><button class="button primary" id="saveStore">Bilgileri kaydet</button></section><section class="setting-card"><h3>Görünüm tercihleri</h3><p>Göz yormayan açık veya koyu görünümü seç.</p><div class="setting-row"><span><b>Gece modu</b><small>Uygulamanın renklerini değiştirir.</small></span><input class="switch" type="checkbox" id="themeSwitch" '+(document.body.classList.contains("dark")?"checked":"")+'></div><div class="setting-row"><span><b>Turuncu vurgu rengi</b><small>Butonlar ve önemli işlemler.</small></span><span class="pill orange">Etkin</span></div></section><section class="setting-card"><h3>Hesap ve güvenlik</h3><p>Yönetici hesabı, personel erişimi ve şifre politikası.</p><div class="notice">İlk kurulumda yönetici hesabı oluşturulmalı. Varsayılan veya ortak şifre kullanılmamalıdır.</div><div class="setting-row"><span>Yönetici hesabı<small>Kurulum sonrası etkinleştirilecek</small></span><span class="pill orange">Kurulum bekliyor</span></div></section><section class="setting-card"><h3>Veri ve yedekleme</h3><p>Ürün, sipariş ve müşteri kayıtlarının güvenli saklanması.</p><div class="setting-row"><span>Sunucu veritabanı<small>Henüz bağlanmadı</small></span><span class="pill orange">Bekliyor</span></div><div class="setting-row"><span>Otomatik yedekleme<small>Sunucu kurulumunda eklenecek</small></span><span class="pill">Kapalı</span></div></section></div>'}
document.addEventListener("change",e=>{const select=e.target.closest("[data-status]");if(!select)return;const order=state.orders.find(o=>String(o.id)===select.dataset.status);if(!order)return;order.status=select.value;localStorage.setItem("market-demo-orders",JSON.stringify(state.orders.filter(o=>typeof o.id==="number"&&o.id>100000000000)));alert("Sipariş durumu bu tarayıcıda güncellendi.");});
function render(){if(state.page==="products"&&typeof window.renderProducts==="function"){$("#pageContent").innerHTML=window.renderProducts();if(typeof window.marketReloadProducts==="function")window.marketReloadProducts();bindPageActions();return;}const views={dashboard:renderDashboard,products:renderProducts,orders:renderOrders,customers:renderCustomers,employees:renderEmployees,settings:renderSettings};$("#pageContent").innerHTML=views[state.page]();bindPageActions();}
function bindPageActions(){document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.goto)));const add=$("#addProduct");if(add)add.addEventListener("click",()=>$("#productDialog").showModal());const search=$("#productSearch");if(search)search.addEventListener("input",()=>{$("#productRows").innerHTML=productRows(state.products.filter(p=>(p.name+" "+p.category+" "+p.sku).toLocaleLowerCase("tr").includes(search.value.toLocaleLowerCase("tr"))))});const sw=$("#themeSwitch");if(sw)sw.addEventListener("change",()=>{$("#themeToggle").click();render()});const save=$("#saveStore");if(save)save.addEventListener("click",()=>{const n=$("#storeName").value.trim();if(n){localStorage.setItem("market-store-name",n);alert("Mağaza adı bu tarayıcıda kaydedildi. Sunucuya kaydedilmedi.");}else alert("Lütfen mağaza adını girin.");});const ae=$("#addEmployee");if(ae)ae.addEventListener("click",()=>alert("Personel hesapları, güvenli sunucu ve yetki sistemi eklendikten sonra oluşturulacak."));}
$("#productForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);const p={id:Date.now(),name:f.get("name").trim(),category:f.get("category")||"Genel",price:Number(f.get("price")),stock:Number(f.get("stock")),sku:f.get("sku")||"YENİ",icon:"📦"};state.products.unshift(p);$("#productDialog").close();e.currentTarget.reset();render();});
document.addEventListener("click",e=>{const b=e.target.closest("[data-order]");if(b){const o=state.orders.find(x=>x.id===Number(b.dataset.order));if(!o)return;$("#orderDialogTitle").textContent="Sipariş #"+o.id;$("#orderDetail").innerHTML='<p><b>Müşteri:</b> '+escapeHtml(o.customer)+'</p><p><b>Telefon:</b> '+escapeHtml(o.phone||"Demo siparişinde belirtilmedi")+(o.phone?' · <a href="https://wa.me/'+o.phone.replace(/\\D/g,"")+'" target="_blank" rel="noopener">WhatsApp</a>':"") +'</p><p><b>Teslimat adresi:</b> '+escapeHtml(o.address||"Örnek kayıt") +'</p><p><b>Sipariş notu:</b> '+escapeHtml(o.note||"Not yok") +'</p><p><b>Tarih:</b> '+escapeHtml(o.date)+'</p><p><b>Ürünler:</b> '+escapeHtml(o.items)+'</p><p><b>Toplam:</b> '+money(o.total)+'</p><p><b>Durum:</b> '+statusPill(o.status)+'</p><div class="notice">Bu sipariş prototip kaydıdır. İnternet üzerinden gerçek sipariş alımı için sunucu bağlantısı gereklidir.</div>';$("#orderDialog").showModal();}});

function showSetupWizard(){
  if(localStorage.getItem("market-setup-preview")==="done") return;
  const overlay=document.createElement("div");
  overlay.className="setup-overlay";
  overlay.id="setupWizard";
  overlay.innerHTML='<div class="setup-card"><div class="setup-brand"><span class="brand-mark">M</span><span><b>Market Yönetim</b><small>İlk kurulum sihirbazı</small></span></div><div class="setup-progress"><span class="active"></span><span></span><span></span></div><div class="eyebrow" id="setupStepLabel">ADIM 1 / 3 · İŞLETME BİLGİLERİ</div><h1 id="setupTitle">Mağazanı tanıyalım</h1><p class="setup-intro" id="setupIntro">Önce işletmenin temel bilgilerini girelim. Bu bilgiler bu tarayıcıdaki önizleme için kullanılacak.</p><form id="setupForm"><div id="setupFields"></div><div class="setup-error" id="setupError"></div><div class="setup-actions"><button type="button" class="button secondary" id="setupBack" hidden>Geri</button><button type="submit" class="button primary" id="setupNext">Devam et →</button></div></form><div class="setup-safe">Bu bir önizleme kurulumudur. Gerçek yönetici şifresi henüz istenmez veya kaydedilmez.</div></div>';
  document.body.appendChild(overlay);
  let step=0;
  const data={};
  const fields=[
    '<label>İşletme adı<input name="store" required placeholder="Örn. Deniz Market" value="'+escapeHtml(localStorage.getItem("market-store-name")||"")+'"></label><label>İşletme telefonu<input name="phone" type="tel" placeholder="05xx xxx xx xx"></label><label>İşletme adresi<input name="address" placeholder="İlçe, şehir"></label>',
    '<label>İşletme sahibi adı<input name="owner" required placeholder="Adınız soyadınız"></label><label>Yönetici e-posta adresi<input name="email" type="email" required placeholder="ornek@eposta.com"></label><div class="notice">Bu aşamada gerçek şifre girmeyin. Güvenli yönetici şifresi, sunucu ve kimlik doğrulama sistemi kurulduğunda oluşturulacak.</div>',
    '<div class="setup-summary" id="setupSummary"></div><div class="notice">Kurulum bilgileri yalnızca bu cihazdaki tarayıcı önizlemesine kaydedilir. Henüz çevrimiçi hesaba veya ortak veritabanına aktarılmaz.</div>'
  ];
  function paint(){
    const labels=["ADIM 1 / 3 · İŞLETME BİLGİLERİ","ADIM 2 / 3 · YÖNETİCİ BİLGİLERİ","ADIM 3 / 3 · KONTROL"];
    const titles=["Mağazanı tanıyalım","Yönetici bilgilerini ekleyelim","Kurulum önizlemesi hazır"];
    const intros=["Önce işletmenin temel bilgilerini girelim. Bu bilgiler bu tarayıcıdaki önizleme için kullanılacak.","Mağaza yönetiminden sorumlu kişiyi tanımlayalım.","Bilgilerini kontrol et. Onayladığında örnek yönetim paneline geçeceksin."];
    overlay.querySelector("#setupStepLabel").textContent=labels[step];
    overlay.querySelector("#setupTitle").textContent=titles[step];
    overlay.querySelector("#setupIntro").textContent=intros[step];
    overlay.querySelector("#setupFields").innerHTML=fields[step];
    overlay.querySelectorAll(".setup-progress span").forEach((el,i)=>el.classList.toggle("active",i<=step));
    overlay.querySelector("#setupBack").hidden=step===0;
    overlay.querySelector("#setupNext").textContent=step===2?"Kurulumu tamamla ✓":"Devam et →";
    overlay.querySelector("#setupError").textContent="";
    if(step===2){
      overlay.querySelector("#setupSummary").innerHTML='<p><small>İŞLETME</small><b>'+escapeHtml(data.store)+'</b></p><p><small>TELEFON</small><b>'+escapeHtml(data.phone||"Belirtilmedi")+'</b></p><p><small>ADRES</small><b>'+escapeHtml(data.address||"Belirtilmedi")+'</b></p><p><small>YÖNETİCİ</small><b>'+escapeHtml(data.owner)+'</b></p><p><small>E-POSTA</small><b>'+escapeHtml(data.email)+'</b></p>';
    }
  }
  overlay.querySelector("#setupBack").addEventListener("click",()=>{step=Math.max(0,step-1);paint()});
  overlay.querySelector("#setupForm").addEventListener("submit",e=>{
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    if(step===0){data.store=String(form.get("store")||"").trim();data.phone=String(form.get("phone")||"").trim();data.address=String(form.get("address")||"").trim();localStorage.setItem("market-store-name",data.store);}
    if(step===1){data.owner=String(form.get("owner")||"").trim();data.email=String(form.get("email")||"").trim();}
    if(step<2){step++;paint();return;}
    localStorage.setItem("market-setup-preview","done");
    localStorage.setItem("market-setup-profile",JSON.stringify({store:data.store,phone:data.phone,address:data.address,owner:data.owner,email:data.email}));
    overlay.remove();
    alert("Önizleme kurulumu tamamlandı. Gerçek kullanıcı girişi ve internetten sipariş için sunucu altyapısı ayrıca kurulacak.");
    render();
  });
  paint();
}


/* Always-available administrator authentication entry */
window.marketOpenAdminLogin = async function(){
 const cfg=window.MARKET_SUPABASE_CONFIG;
 if(!window.supabase||!cfg||!cfg.url||!cfg.publishableKey){alert("Güvenli giriş bağlantısı yüklenemedi. Sayfayı yenileyin.");return;}
 const client=window.supabase.createClient(cfg.url,cfg.publishableKey);
 let overlay=document.getElementById("marketAuthOverlay");
 if(!overlay){
  overlay=document.createElement("div");overlay.id="marketAuthOverlay";overlay.className="market-auth-overlay";
  overlay.innerHTML='<section class="market-auth-card"><div class="market-auth-brand">🛒 Deniz Market</div><h2>Yönetici girişi</h2><p>Yönetim paneline devam etmek için yetkili e-posta ve şifrenizle giriş yapın.</p><form id="marketAuthForm"><label>E-posta adresi<input name="email" type="email" autocomplete="username" required placeholder="E-posta adresiniz"></label><label>Şifre<input name="password" type="password" autocomplete="current-password" required placeholder="Şifreniz"></label><div id="marketAuthError" role="alert"></div><button class="button primary" type="submit">Giriş yap</button><button class="button secondary" type="button" id="marketAuthCancel">Vazgeç</button></form></section>';
  document.body.appendChild(overlay);
 }
 overlay.hidden=false;
 document.getElementById("marketAuthCancel").onclick=()=>{overlay.hidden=true;};
 const form=document.getElementById("marketAuthForm");
 form.onsubmit=async function(e){
  e.preventDefault();const submit=form.querySelector('[type="submit"]'),err=document.getElementById("marketAuthError");
  const values=new FormData(form);submit.disabled=true;submit.textContent="Kontrol ediliyor…";err.textContent="";
  try{
   const signed=await client.auth.signInWithPassword({email:String(values.get("email")).trim(),password:String(values.get("password"))});
   if(signed.error)throw signed.error;
   const role=await client.from("user_roles").select("role").eq("user_id",signed.data.user.id).maybeSingle();
   if(role.error)throw role.error;
   if(!role.data||!["owner","admin"].includes(String(role.data.role).toLowerCase())){await client.auth.signOut();throw new Error("Bu hesapta yönetici yetkisi bulunmuyor.");}
   overlay.hidden=true;document.body.classList.add("admin-mode");window.scrollTo(0,0);
   if(typeof window.marketSetPage==="function")window.marketSetPage("dashboard");
  }catch(ex){err.textContent=ex.message||"Giriş yapılamadı. E-posta ve şifrenizi kontrol edin.";}
  finally{submit.disabled=false;submit.textContent="Giriş yap";}
 };
 const existing=await client.auth.getUser();
 if(existing.data&&existing.data.user){
  const role=await client.from("user_roles").select("role").eq("user_id",existing.data.user.id).maybeSingle();
  if(!role.error&&role.data&&["owner","admin"].includes(String(role.data.role).toLowerCase())){
   overlay.hidden=true;document.body.classList.add("admin-mode");window.scrollTo(0,0);
   if(typeof window.marketSetPage==="function")window.marketSetPage("dashboard");return;
  }
 }
 const email=overlay.querySelector('[name="email"]');if(email)email.focus();
};

render();
initStorefront();


function initStorefront(){
  const products=[
    {id:1,name:"Domates",category:"Meyve & Sebze",price:24.90,unit:"kg",img:"https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700&auto=format&fit=crop&q=85",tag:"Taze"},
    {id:2,name:"Muz",category:"Meyve & Sebze",price:34.90,unit:"kg",img:"https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=700&auto=format&fit=crop&q=85"},
    {id:3,name:"Beyaz Peynir",category:"Süt Ürünleri",price:89.90,unit:"adet",img:"https://images.unsplash.com/photo-1552767059-ce182eda2c3f?w=700&auto=format&fit=crop&q=85"},
    {id:4,name:"Süt (1 Lt)",category:"Süt Ürünleri",price:27.90,unit:"adet",img:"https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop&q=85"},
    {id:5,name:"Portakal",category:"Meyve & Sebze",price:29.90,unit:"kg",img:"https://images.unsplash.com/photo-1547514701-42782101795e?w=700&auto=format&fit=crop&q=85",tag:"Fırsat"},
    {id:6,name:"Ekmek",category:"Temel Gıda",price:9.90,unit:"adet",img:"https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=85"},
    {id:7,name:"Su (5 Lt)",category:"İçecekler",price:14.90,unit:"adet",img:"https://images.unsplash.com/photo-1560023907-5f339617ea30?w=700&auto=format&fit=crop&q=85"},
    {id:8,name:"Salatalık",category:"Meyve & Sebze",price:19.90,unit:"kg",img:"https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=700&auto=format&fit=crop&q=85"}
  ];
  const categories=["Tümü","Meyve & Sebze","Süt Ürünleri","Temel Gıda","İçecekler","Atıştırmalık","Temizlik"];
  const icons={"Tümü":"▦","Meyve & Sebze":"🍎","Süt Ürünleri":"🥛","Temel Gıda":"🌾","İçecekler":"🧃","Atıştırmalık":"🍪","Temizlik":"🧴"};
  const cart={};
  let category="Tümü",query="";
  const root=$("#storefront");
  root.innerHTML=`
    <header class="shop-header"><a class="shop-brand"><span class="shop-logo">🛒</span><span><b>Market <em>Yönetim</em></b><small>Hızlı · Güvenli · Kolay</small></span></a><label class="shop-search">⌕ <input id="shopSearch" placeholder="Ürün ara..."></label><div class="shop-head-actions"><button id="shopTheme" class="shop-theme" aria-label="Tema değiştir">☼ / ☾</button><button id="adminEntry" class="shop-admin">Yönetim paneli ↗</button></div></header>
    <main class="shop-layout"><aside class="shop-categories"><h3>Kategoriler</h3><div id="categoryList"></div><div class="shop-promo-mini"><b>2003’ten Beri</b><span>Güvenli Alışveriş</span><strong>🛒</strong></div></aside>
    <section class="shop-main"><div class="shop-hero"><div><span class="hero-kicker">ALIŞVERİŞİN KOLAY YOLU</span><h1>İhtiyacın olan her şey<br><em>tek tıkla kapında!</em></h1><p>Kaliteli ürünler · Uygun fiyat · Kolay sipariş</p><a href="#shopProducts" class="hero-cta">Ürünleri keşfet ↓</a></div><div class="hero-art">🛒<span>🥬</span><span>🍊</span></div></div>
    <div class="shop-section-title"><div><span class="eyebrow">SENİN İÇİN SEÇTİK</span><h2 id="productHeading">Öne Çıkan Ürünler</h2></div><span class="shop-count" id="shopCount"></span></div><div id="shopProducts" class="shop-product-grid"></div></section>
    <aside class="shop-cart"><div class="cart-heading"><h2>🛒 Sepetim</h2><span id="cartCount">0</span></div><div id="cartLines" class="cart-lines"><div class="cart-empty">Sepetinde henüz ürün yok.<br><small>Alışverişe başlamak için ürün ekle.</small></div></div><div class="cart-bottom"><div class="cart-total"><span>Toplam</span><b id="cartTotal">₺0,00</b></div><button id="checkoutButton" class="checkout-button" disabled>Siparişi tamamla →</button><small>Güvenli ve kolay sipariş</small></div></aside></main>
    <footer class="shop-footer"><span>☎ 0530 035 25 26</span><span>⌖ Gaziantep / Şehitkamil</span><b>Teknolojiyi Gelecekle Buluşturuyoruz...</b></footer>
    <dialog id="checkoutDialog" class="modal checkout-modal"><form id="checkoutForm"><div class="modal-head"><div><span class="eyebrow">SİPARİŞ BİLGİLERİ</span><h2>Siparişini tamamla</h2></div><button type="button" class="icon-button close" id="closeCheckout">×</button></div><label>Ad soyad<input name="customer" required placeholder="Adınız soyadınız"></label><label>Telefon<input name="phone" required type="tel" placeholder="05xx xxx xx xx"></label><label>Teslimat adresi<textarea name="address" required placeholder="Mahalle, cadde, bina ve daire bilgisi"></textarea></label><label>Sipariş notu (isteğe bağlı)<textarea name="note" placeholder="Örn. Zili çalmayın, arayın..."></textarea></label><div class="checkout-summary" id="checkoutSummary"></div><button class="button primary checkout-button" type="submit">Siparişi gönder</button><p class="checkout-warning">Bu ekran şu anda demo önizlemesidir. Gerçek çevrimiçi sipariş ve müşteri verilerinin işletmeye ulaşması için güvenli sunucu bağlantısı kurulmalıdır.</p></form></dialog>`;
  function drawCategories(){ $("#categoryList").innerHTML=categories.map(c=>'<button class="category-choice '+(c===category?'selected':'')+'" data-category="'+escapeHtml(c)+'"><span>'+icons[c]+'</span>'+c+'</button>').join("");root.querySelectorAll("[data-category]").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.category;drawCategories();drawProducts()}));}
  function drawProducts(){const list=products.filter(p=>(category==="Tümü"||p.category===category)&&(p.name+" "+p.category).toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")));$("#productHeading").textContent=category==="Tümü"?"Öne Çıkan Ürünler":category;$("#shopCount").textContent=list.length+" ürün";$("#shopProducts").innerHTML=list.map(p=>'<article class="shop-product-card"><div class="shop-product-image">'+(p.tag?'<span class="product-tag">'+p.tag+'</span>':'')+'<img src="'+p.img+'" alt="'+escapeHtml(p.name)+'" loading="lazy"></div><div class="shop-product-info"><small>'+escapeHtml(p.category)+'</small><h3>'+escapeHtml(p.name)+'</h3><div class="shop-product-bottom"><b>'+money(p.price)+' <small>/ '+p.unit+'</small></b><button class="add-to-cart" data-add="'+p.id+'" aria-label="Sepete ekle">＋</button></div></div></article>').join("")||'<div class="cart-empty">Bu aramada ürün bulunamadı.</div>';root.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click",()=>{cart[b.dataset.add]=(cart[b.dataset.add]||0)+1;drawCart();}));}
  function drawCart(){const entries=products.filter(p=>cart[p.id]);const count=entries.reduce((n,p)=>n+cart[p.id],0);const total=entries.reduce((n,p)=>n+p.price*cart[p.id],0);$("#cartCount").textContent=count;$("#cartTotal").textContent=money(total);$("#checkoutButton").disabled=!count;$("#cartLines").innerHTML=entries.length?entries.map(p=>'<div class="cart-line"><img src="'+p.img+'" alt=""><div class="cart-line-info"><b>'+escapeHtml(p.name)+'</b><strong>'+money(p.price*cart[p.id])+'</strong><div class="qty-control"><button data-qty="'+p.id+'" data-delta="-1">−</button><span>'+cart[p.id]+'</span><button data-qty="'+p.id+'" data-delta="1">＋</button></div></div></div>').join(""):'<div class="cart-empty">Sepetinde henüz ürün yok.<br><small>Alışverişe başlamak için ürün ekle.</small></div>';root.querySelectorAll("[data-qty]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.qty;cart[id]+=Number(b.dataset.delta);if(cart[id]<=0)delete cart[id];drawCart();}));}
  $("#shopSearch").addEventListener("input",e=>{query=e.target.value;drawProducts()});
  $("#shopTheme").addEventListener("click",()=>{$("#themeToggle").click();});
  $("#adminEntry").addEventListener("click",()=>{if(typeof window.marketOpenAdminLogin==="function")window.marketOpenAdminLogin();else alert("Giriş ekranı yüklenemedi. Sayfayı yenileyin.");});
  $("#backToShop").addEventListener("click",()=>{document.body.classList.remove("admin-mode");window.scrollTo(0,0);});
  $("#checkoutButton").addEventListener("click",()=>{const total=products.reduce((n,p)=>n+p.price*(cart[p.id]||0),0);$("#checkoutSummary").innerHTML='<b>'+$("#cartCount").textContent+' ürün</b><strong>'+money(total)+'</strong>';$("#checkoutDialog").showModal();});
  $("#closeCheckout").addEventListener("click",()=>$("#checkoutDialog").close());
  $("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);const items=products.filter(p=>cart[p.id]).map(p=>({name:p.name,quantity:cart[p.id],price:p.price}));const total=items.reduce((n,p)=>n+p.quantity*p.price,0);const order={id:Date.now(),customer:String(f.get("customer")).trim(),phone:String(f.get("phone")).trim(),address:String(f.get("address")).trim(),note:String(f.get("note")||"").trim(),date:new Date().toLocaleString("tr-TR"),total,status:"Yeni",items:items.map(p=>p.name+" × "+p.quantity).join(", "),itemDetails:items};const demo=JSON.parse(localStorage.getItem("market-demo-orders")||"[]");demo.unshift(order);localStorage.setItem("market-demo-orders",JSON.stringify(demo));state.orders.unshift(order);Object.keys(cart).forEach(k=>delete cart[k]);drawCart();$("#checkoutDialog").close();e.currentTarget.reset();alert("Demo sipariş oluşturuldu. Aynı tarayıcıdaki yönetim panelinin Siparişler bölümünde görüntülenebilir. Bu sipariş henüz işletmeye internet üzerinden iletilmedi.");});
  drawCategories();drawProducts();drawCart();
}

async function initStorefront(){
 const root=$("#storefront");
 const cfg=window.MARKET_SUPABASE_CONFIG;
 const clientReady=!!(window.supabase&&cfg&&cfg.url&&cfg.publishableKey);
 const db=clientReady?window.supabase.createClient(cfg.url,cfg.publishableKey):null;
 const fallbackProducts=[
 {id:"demo-1",name:"Domates",category:"Meyve & Sebze",price:24.90,unit:"kg",img:"https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=700&auto=format&fit=crop&q=85"},
 {id:"demo-2",name:"Muz",category:"Meyve & Sebze",price:34.90,unit:"kg",img:"https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=700&auto=format&fit=crop&q=85"},
 {id:"demo-3",name:"Beyaz Peynir",category:"Süt Ürünleri",price:89.90,unit:"adet",img:"https://images.unsplash.com/photo-1552767059-ce182eda2c3f?w=700&auto=format&fit=crop&q=85"},
 {id:"demo-4",name:"Süt (1 Lt)",category:"Süt Ürünleri",price:27.90,unit:"adet",img:"https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&auto=format&fit=crop&q=85"},
 {id:"demo-5",name:"Portakal",category:"Meyve & Sebze",price:29.90,unit:"kg",img:"https://images.unsplash.com/photo-1547514701-42782101795e?w=700&auto=format&fit=crop&q=85"},
 {id:"demo-6",name:"Ekmek",category:"Temel Gıda",price:9.90,unit:"adet",img:"https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=85"},
 {id:"demo-7",name:"Su (5 Lt)",category:"İçecekler",price:14.90,unit:"adet",img:"https://images.unsplash.com/photo-1560023907-5f339617ea30?w=700&auto=format&fit=crop&q=85"},
 {id:"demo-8",name:"Salatalık",category:"Meyve & Sebze",price:19.90,unit:"kg",img:"https://images.unsplash.com/photo-1604977042946-1eecc30f269e?w=700&auto=format&fit=crop&q=85"}];
 let products=fallbackProducts;
 let liveMode=false;
 if(db){
   const {data,error}=await db.from("products").select("id,name,description,image_url,price,stock,category_id,categories(name)").eq("is_active",true).gt("stock",0).order("name");
   if(!error&&data&&data.length){
     products=data.map(p=>({id:p.id,name:p.name,category:p.categories?.name||"Diğer",price:Number(p.price),unit:"adet",img:p.image_url||"https://images.unsplash.com/photo-1542838132-92c53300491e?w=700&auto=format&fit=crop&q=85",stock:p.stock}));
     liveMode=true;
   } else if(error) console.warn("Supabase ürünleri okunamadı:",error.message);
 }
 const cats=["Tümü",...new Set(products.map(p=>p.category))];
 const icons={"Tümü":"▦","Meyve & Sebze":"🍎","Süt Ürünleri":"🥛","Temel Gıda":"🌾","İçecekler":"🧃"};
 const cart={};let cat="Tümü",query="";
 root.innerHTML=`<header class="shop-header"><a class="shop-brand"><span class="shop-logo">🛒</span><span><b>Market <em>Yönetim</em></b><small>Hızlı · Güvenli · Kolay</small></span></a><label class="shop-search">⌕ <input id="shopSearch" placeholder="Ürün ara..."></label><button id="shopTheme" class="shop-theme">☼ / ☾</button><button id="adminEntry" class="shop-admin">Yönetim paneli ↗</button></header>
 <main class="shop-layout"><aside class="shop-categories"><h3>Kategoriler</h3><div id="categoryList"></div><div class="shop-promo-mini"><b>2003’ten Beri</b><span>Güvenli Alışveriş</span><strong>🛒</strong></div></aside>
 <section class="shop-main"><div class="shop-hero"><div><span class="hero-kicker">ALIŞVERİŞİN KOLAY YOLU</span><h1>İhtiyacın olan her şey<br><em>tek tıkla kapında!</em></h1><p>Kaliteli ürünler · Uygun fiyat · Kolay sipariş</p><a href="#shopProducts" class="hero-cta">Ürünleri keşfet ↓</a></div><div class="hero-art">🛒<span>🥬</span><span>🍊</span></div></div><div class="shop-section-title"><div><span class="eyebrow">SENİN İÇİN SEÇTİK</span><h2 id="productHeading">Öne Çıkan Ürünler</h2></div><span id="shopCount" class="shop-count"></span></div><div id="shopProducts" class="shop-product-grid"></div></section>
 <aside class="shop-cart"><div class="cart-heading"><h2>🛒 Sepetim</h2><span id="cartCount">0</span></div><div id="cartLines" class="cart-lines"><div class="cart-empty">Sepetinde henüz ürün yok.</div></div><div class="cart-bottom"><div class="cart-total"><span>Toplam</span><b id="cartTotal">₺0,00</b></div><button id="checkoutButton" class="checkout-button" disabled>Siparişi tamamla →</button><small>Güvenli ve kolay sipariş</small></div></aside></main><footer class="shop-footer"><span>☎ 0530 035 25 26</span><span>⌖ Gaziantep / Şehitkamil</span><b>Teknolojiyi Gelecekle Buluşturuyoruz...</b></footer>
 <dialog id="checkoutDialog" class="modal checkout-modal"><form id="checkoutForm"><div class="modal-head"><h2>Siparişini tamamla</h2><button type="button" id="closeCheckout" class="icon-button">×</button></div><label>Ad soyad<input name="customer" required minlength="2"></label><label>Telefon<input name="phone" type="tel" required minlength="7"></label><label>Teslimat adresi<textarea name="address" required minlength="5"></textarea></label><label>Sipariş notu<textarea name="note" placeholder="Özel isteğiniz..."></textarea></label><div id="checkoutSummary" class="checkout-summary"></div><button class="button primary checkout-button">Siparişi gönder</button><p class="checkout-warning">Siparişiniz güvenli bağlantı üzerinden işletmenin veritabanına iletilir.</p></form></dialog>`;
 function drawCats(){ $("#categoryList").innerHTML=cats.map(c=>'<button class="category-choice '+(c===cat?'selected':'')+'" data-cat="'+escapeHtml(c)+'"><span>'+(icons[c]||"•")+'</span>'+escapeHtml(c)+'</button>').join("");root.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;drawCats();drawProducts()});}
 function drawProducts(){const list=products.filter(p=>(cat==="Tümü"||p.category===cat)&&(p.name+" "+p.category).toLocaleLowerCase("tr").includes(query.toLocaleLowerCase("tr")));$("#productHeading").textContent=cat==="Tümü"?"Öne Çıkan Ürünler":cat;$("#shopCount").textContent=list.length+" ürün";$("#shopProducts").innerHTML=list.map(p=>'<article class="shop-product-card"><div class="shop-product-image"><img src="'+p.img+'" alt="'+escapeHtml(p.name)+'" loading="lazy"></div><div class="shop-product-info"><small>'+escapeHtml(p.category)+'</small><h3>'+escapeHtml(p.name)+'</h3><div class="shop-product-bottom"><b>'+money(p.price)+' <small>/ '+p.unit+'</small></b><button class="add-to-cart" data-add="'+p.id+'">＋</button></div></div></article>').join("")||'<div class="empty">Henüz satışta ürün yok.</div>';root.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{cart[b.dataset.add]=(cart[b.dataset.add]||0)+1;drawCart()});}
 function drawCart(){const chosen=products.filter(p=>cart[p.id]),count=chosen.reduce((n,p)=>n+cart[p.id],0),total=chosen.reduce((n,p)=>n+p.price*cart[p.id],0);$("#cartCount").textContent=count;$("#cartTotal").textContent=money(total);$("#checkoutButton").disabled=!count;$("#cartLines").innerHTML=chosen.length?chosen.map(p=>'<div class="cart-line"><img src="'+p.img+'" alt=""><div class="cart-line-info"><b>'+escapeHtml(p.name)+'</b><strong>'+money(p.price*cart[p.id])+'</strong><div class="qty-control"><button data-q="'+p.id+'" data-d="-1">−</button><span>'+cart[p.id]+'</span><button data-q="'+p.id+'" data-d="1">＋</button></div></div></div>').join(""):'<div class="cart-empty">Sepetinde henüz ürün yok.<br><small>Alışverişe başlamak için ürün ekle.</small></div>';root.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{const id=b.dataset.q;cart[id]+=Number(b.dataset.d);if(cart[id]<=0)delete cart[id];drawCart()});}
 $("#shopSearch").oninput=e=>{query=e.target.value;drawProducts()};$("#shopTheme").onclick=()=>$("#themeToggle").click();$("#adminEntry").onclick=()=>{if(typeof window.marketOpenAdminLogin==="function")window.marketOpenAdminLogin();else alert("Giriş ekranı yüklenemedi. Sayfayı yenileyin.");};$("#backToShop").onclick=()=>{document.body.classList.remove("admin-mode");window.scrollTo(0,0)};
 $("#checkoutButton").onclick=()=>{const total=products.reduce((n,p)=>n+p.price*(cart[p.id]||0),0);$("#checkoutSummary").textContent="Sepet toplamı: "+money(total);$("#checkoutDialog").showModal()};$("#closeCheckout").onclick=()=>$("#checkoutDialog").close();
 $("#checkoutForm").onsubmit=async e=>{e.preventDefault();if(!db||!liveMode){alert("Gerçek sipariş henüz etkin değil. Önce Supabase'e gerçek ürünleri eklememiz gerekiyor.");return;}const submit=e.currentTarget.querySelector('button[type="submit"],button:not([type])');if(submit){submit.disabled=true;submit.textContent="Gönderiliyor…";}try{const f=new FormData(e.currentTarget);const payload=products.filter(p=>cart[p.id]).map(p=>({product_id:p.id,quantity:cart[p.id]}));const {data,error}=await db.rpc("create_guest_order",{p_customer_name:String(f.get("customer")).trim(),p_customer_phone:String(f.get("phone")).trim(),p_customer_address:String(f.get("address")).trim(),p_items:payload,p_note:String(f.get("note")||"").trim()||null});if(error)throw error;Object.keys(cart).forEach(k=>delete cart[k]);drawCart();$("#checkoutDialog").close();e.currentTarget.reset();alert("Siparişiniz alındı. Sipariş numaranız: "+data);const {data:updated}=await db.from("products").select("id,name,description,image_url,price,stock,category_id,categories(name)").eq("is_active",true).gt("stock",0).order("name");if(updated){products=updated.map(p=>({id:p.id,name:p.name,category:p.categories?.name||"Diğer",price:Number(p.price),unit:"adet",img:p.image_url||"https://images.unsplash.com/photo-1542838132-92c53300491e?w=700&auto=format&fit=crop&q=85",stock:p.stock}));drawCats();drawProducts();}}catch(err){console.error(err);alert("Sipariş gönderilemedi: "+(err.message||"Bağlantı hatası"));}finally{if(submit){submit.disabled=false;submit.textContent="Siparişi gönder";}}};
 drawCats();drawProducts();drawCart();
 if(!db) console.error("Supabase yapılandırması yüklenemedi.");
 else if(!liveMode) console.info("Supabase bağlı; ürün tablosu boş. Ürünler eklenince canlı mağaza açılacak.");
}
