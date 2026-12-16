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
const money = n => new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"}).format(n);
const date = new Intl.DateTimeFormat("tr-TR",{weekday:"long",day:"numeric",month:"long"});
$("#today").textContent = date.format(new Date());
function setPage(page){state.page=page;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#pageTitle").textContent=({dashboard:"Genel Bakış",products:"Ürünler & Stok",orders:"Siparişler",customers:"Müşteriler",employees:"Personel & Yetkiler",settings:"Ayarlar"})[page];render();}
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
function renderDashboard(){const total=state.orders.reduce((a,o)=>a+o.total,0);return '<div class="welcome"><div><h2>Tekrar hoş geldin 👋</h2><p>Mağazanın bugünkü durumuna buradan göz atabilirsin.</p></div><button class="button primary" data-goto="products">＋ Ürün ekle</button></div><div class="stats"><article class="stat-card"><div class="stat-top">Toplam sipariş <span class="stat-icon">🛍</span></div><div class="stat-value">'+state.orders.length+'</div><div class="stat-foot">Kayıtlı örnek sipariş</div></article><article class="stat-card"><div class="stat-top">Ürün çeşidi <span class="stat-icon">▤</span></div><div class="stat-value">'+state.products.length+'</div><div class="stat-foot">Katalogdaki ürünler</div></article><article class="stat-card"><div class="stat-top">Kritik stok <span class="stat-icon">⚑</span></div><div class="stat-value">'+state.products.filter(p=>p.stock<=5).length+'</div><div class="stat-foot">5 adet ve altındaki ürünler</div></article><article class="stat-card"><div class="stat-top">Sipariş toplamı <span class="stat-icon">₺</span></div><div class="stat-value" style="font-size:20px">'+money(total)+'</div><div class="stat-foot">Örnek veriler üzerinden</div></article></div><div class="grid-two"><section class="panel"><div class="panel-head"><h3>Son siparişler</h3><a data-goto="orders">Tümünü gör →</a></div><div class="table-wrap"><table><thead><tr><th>SİPARİŞ</th><th>MÜŞTERİ</th><th>TARİH</th><th>TUTAR</th><th>DURUM</th><th></th></tr></thead><tbody>'+tableOrders(state.orders.slice(0,4))+'</tbody></table></div></section><section class="panel"><div class="panel-head"><h3>Stok uyarıları</h3><a data-goto="products">Ürünlere git →</a></div><div class="quick-list">'+state.products.filter(p=>p.stock<=10).map(p=>'<div class="quick-item"><span class="product-thumb">'+p.icon+'</span><div><b>'+escapeHtml(p.name)+'</b><small>'+escapeHtml(p.category)+'</small></div><strong>'+p.stock+' adet</strong></div>').join("")+'</div></section></div>'}
function renderProducts(){return '<div class="section-head"><div><h2>Ürün kataloğu</h2><p>Ürünlerini, fiyatlarını ve stok miktarlarını yönet.</p></div><button class="button primary" id="addProduct">＋ Ürün ekle</button></div><div class="toolbar"><input class="search" id="productSearch" placeholder="Ürün adı veya kategori ara…"></div><div class="table-panel"><div class="table-wrap"><table><thead><tr><th>ÜRÜN</th><th>KATEGORİ</th><th>FİYAT</th><th>STOK</th><th>DURUM</th></tr></thead><tbody id="productRows">'+productRows(state.products)+'</tbody></table></div></div>'}
function renderOrders(){return '<div class="section-head"><div><h2>Sipariş yönetimi</h2><p>Müşterilerden gelen siparişleri takip et.</p></div></div><div class="table-panel"><div class="table-wrap"><table><thead><tr><th>SİPARİŞ</th><th>MÜŞTERİ</th><th>TARİH</th><th>TUTAR</th><th>DURUM</th><th></th></tr></thead><tbody>'+tableOrders(state.orders)+'</tbody></table></div></div>'}
function renderCustomers(){return '<div class="section-head"><div><h2>Müşteriler</h2><p>Müşteri hesapları ve iletişim bilgileri.</p></div></div><div class="notice"><b>Bilgi:</b> Müşteri kayıt altyapısı sunucu ve veritabanı kurulduğunda etkinleştirilecek. Bu önizlemede gerçek müşteri bilgisi toplanmaz.</div><div class="panel"><div class="empty">Müşteri veritabanı henüz bağlanmadı.<br>Güvenli kayıt ve giriş sistemi sonraki altyapı aşamasında kurulacak.</div></div>'}
function renderEmployees(){return '<div class="section-head"><div><h2>Personel & yetkiler</h2><p>Personel rollerini ve erişim seviyelerini belirle.</p></div><button class="button primary" id="addEmployee">＋ Personel ekle</button></div><div class="notice"><b>Güvenlik:</b> Bu bölüm şu anda arayüz taslağıdır. Gerçek personel hesapları sunucu tarafında rol tabanlı yetkilendirme ile oluşturulmalıdır.</div><div class="table-panel"><table><thead><tr><th>PERSONEL</th><th>ROL</th><th>DURUM</th></tr></thead><tbody>'+state.employees.map(e=>'<tr><td>'+escapeHtml(e.name)+'</td><td>'+escapeHtml(e.role)+'</td><td>'+statusPill(e.active?"Aktif":"Pasif")+'</td></tr>').join("")+'</tbody></table></div>'}
function renderSettings(){return '<div class="section-head"><div><h2>Uygulama ayarları</h2><p>Mağaza bilgilerini ve görünüm tercihlerini düzenle.</p></div></div><div class="settings-grid"><section class="setting-card"><h3>Mağaza bilgileri</h3><p>Müşterilerin göreceği işletme adı ve iletişim bilgileri.</p><label>İşletme adı<input id="storeName" placeholder="Mağaza adınızı yazın"></label><label>Telefon<input placeholder="05xx xxx xx xx"></label><label>E-posta<input type="email" placeholder="ornek@magaza.com"></label><button class="button primary" id="saveStore">Bilgileri kaydet</button></section><section class="setting-card"><h3>Görünüm tercihleri</h3><p>Göz yormayan açık veya koyu görünümü seç.</p><div class="setting-row"><span><b>Gece modu</b><small>Uygulamanın renklerini değiştirir.</small></span><input class="switch" type="checkbox" id="themeSwitch" '+(document.body.classList.contains("dark")?"checked":"")+'></div><div class="setting-row"><span><b>Turuncu vurgu rengi</b><small>Butonlar ve önemli işlemler.</small></span><span class="pill orange">Etkin</span></div></section><section class="setting-card"><h3>Hesap ve güvenlik</h3><p>Yönetici hesabı, personel erişimi ve şifre politikası.</p><div class="notice">İlk kurulumda yönetici hesabı oluşturulmalı. Varsayılan veya ortak şifre kullanılmamalıdır.</div><div class="setting-row"><span>Yönetici hesabı<small>Kurulum sonrası etkinleştirilecek</small></span><span class="pill orange">Kurulum bekliyor</span></div></section><section class="setting-card"><h3>Veri ve yedekleme</h3><p>Ürün, sipariş ve müşteri kayıtlarının güvenli saklanması.</p><div class="setting-row"><span>Sunucu veritabanı<small>Henüz bağlanmadı</small></span><span class="pill orange">Bekliyor</span></div><div class="setting-row"><span>Otomatik yedekleme<small>Sunucu kurulumunda eklenecek</small></span><span class="pill">Kapalı</span></div></section></div>'}
function render(){const views={dashboard:renderDashboard,products:renderProducts,orders:renderOrders,customers:renderCustomers,employees:renderEmployees,settings:renderSettings};$("#pageContent").innerHTML=views[state.page]();bindPageActions();}
function bindPageActions(){document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.goto)));const add=$("#addProduct");if(add)add.addEventListener("click",()=>$("#productDialog").showModal());const search=$("#productSearch");if(search)search.addEventListener("input",()=>{$("#productRows").innerHTML=productRows(state.products.filter(p=>(p.name+" "+p.category+" "+p.sku).toLocaleLowerCase("tr").includes(search.value.toLocaleLowerCase("tr"))))});const sw=$("#themeSwitch");if(sw)sw.addEventListener("change",()=>{$("#themeToggle").click();render()});const save=$("#saveStore");if(save)save.addEventListener("click",()=>{const n=$("#storeName").value.trim();if(n){localStorage.setItem("market-store-name",n);alert("Mağaza adı bu tarayıcıda kaydedildi. Sunucuya kaydedilmedi.");}else alert("Lütfen mağaza adını girin.");});const ae=$("#addEmployee");if(ae)ae.addEventListener("click",()=>alert("Personel hesapları, güvenli sunucu ve yetki sistemi eklendikten sonra oluşturulacak."));}
$("#productForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget);const p={id:Date.now(),name:f.get("name").trim(),category:f.get("category")||"Genel",price:Number(f.get("price")),stock:Number(f.get("stock")),sku:f.get("sku")||"YENİ",icon:"📦"};state.products.unshift(p);$("#productDialog").close();e.currentTarget.reset();render();});
document.addEventListener("click",e=>{const b=e.target.closest("[data-order]");if(b){const o=state.orders.find(x=>x.id===Number(b.dataset.order));if(!o)return;$("#orderDialogTitle").textContent="Sipariş #"+o.id;$("#orderDetail").innerHTML='<p><b>Müşteri:</b> '+escapeHtml(o.customer)+'</p><p><b>Tarih:</b> '+escapeHtml(o.date)+'</p><p><b>Ürünler:</b> '+escapeHtml(o.items)+'</p><p><b>Toplam:</b> '+money(o.total)+'</p><p><b>Durum:</b> '+statusPill(o.status)+'</p><div class="notice">Sipariş durumu güncelleme ve müşteriye bildirim gönderme özellikleri sunucu bağlantısıyla eklenecek.</div>';$("#orderDialog").showModal();}});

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

showSetupWizard();
render();
