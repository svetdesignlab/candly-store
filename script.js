const products = [
 {id:1,name:"Тихое утро",scent:"Белый чай, хлопок и бергамот",price:2190,size:"200 г · до 40 часов",category:"fresh",badge:"Бестселлер",photo:1,description:"Лёгкая композиция с чистыми цитрусовыми нотами и мягким ароматом хлопка."},
 {id:2,name:"Тёплый кашемир",scent:"Ваниль, сандал и амбра",price:2390,size:"220 г · до 45 часов",category:"warm",badge:"Для вечера",photo:0,description:"Обволакивающий аромат, напоминающий о тёплом пледе и спокойном вечере."},
 {id:3,name:"Розовый сад",scent:"Роза, пион и белый мускус",price:2290,size:"200 г · до 40 часов",category:"floral",badge:"Цветочная коллекция",photo:5,description:"Нежный цветочный букет с деликатной сладостью и чистым шлейфом."},
 {id:4,name:"Ванильный свет",scent:"Ваниль, сливки и тонка",price:1990,size:"180 г · до 35 часов",category:"warm",badge:"Мягкий аромат",photo:4,description:"Сливочная ваниль и тонка создают ощущение домашнего тепла."},
 {id:5,name:"Лес после дождя",scent:"Кедр, мох и хвоя",price:2490,size:"220 г · до 45 часов",category:"fresh",badge:"Новая коллекция",photo:6,description:"Свежий древесный аромат с прохладными зелёными нотами."},
 {id:6,name:"Вечерняя роза",scent:"Дикая роза, пачули и янтарь",price:2890,size:"250 г · до 50 часов",category:"premium",badge:"Особенная серия",photo:2,description:"Глубокая композиция с бархатистыми цветочными и тёплыми древесными нотами."}
];
const money = n => new Intl.NumberFormat("ru-RU").format(n) + " ₽";
const photo = n => window.CANDLY_PHOTOS[n];
const grid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const cartCount = document.getElementById("cartCount");
let activeFilter = "all";
let cart = JSON.parse(localStorage.getItem("candly-cart") || "[]");
let toastTimer;

function renderProducts(){
 const query = document.getElementById("searchInput").value.trim().toLowerCase();
 let list = products.filter(p => (activeFilter === "all" || p.category === activeFilter) && (p.name+" "+p.scent+" "+p.description).toLowerCase().includes(query));
 const sort = document.getElementById("sortSelect").value;
 if(sort==="low") list.sort((a,b)=>a.price-b.price);
 if(sort==="high") list.sort((a,b)=>b.price-a.price);
 grid.innerHTML = list.map(p=>`<article class="product-card">
   <div class="product-photo"><img src="${photo(p.photo)}" alt="${p.name} — ароматическая свеча" loading="lazy"><span class="product-badge">${p.badge}</span><button class="quick-view" data-view="${p.id}" aria-label="Подробнее о свече ${p.name}">↗</button></div>
   <div class="product-meta"><div><h3 class="product-name">${p.name}</h3><p class="product-scent">${p.scent}</p></div><span class="product-price">${money(p.price)}</span></div>
   <div class="product-actions"><button class="add-btn" data-add="${p.id}">Добавить в корзину <span>↗</span></button><span class="product-size">${p.size}</span></div>
  </article>`).join("");
 emptyState.hidden = list.length !== 0;
 document.getElementById("productCount").textContent = `${list.length} ${plural(list.length)}`;
}
function plural(n){const x=n%10,y=n%100;if(x===1&&y!==11)return "аромат";if(x>=2&&x<=4&&(y<12||y>14))return "аромата";return "ароматов";}
function saveCart(){localStorage.setItem("candly-cart",JSON.stringify(cart));renderCart();}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();showToast("Аромат добавлен в корзину");}
function changeQty(id,delta){const item=cart.find(x=>x.id===id);if(!item)return;item.qty+=delta;if(item.qty<1)cart=cart.filter(x=>x.id!==id);saveCart();}
function renderCart(){
 const count=cart.reduce((s,x)=>s+x.qty,0), total=cart.reduce((s,x)=>s+x.qty*products.find(p=>p.id===x.id).price,0);
 cartCount.textContent=count;document.getElementById("drawerCount").textContent=`(${count})`;document.getElementById("cartTotal").textContent=money(total);document.getElementById("checkoutTotal").textContent=money(total);
 document.getElementById("cartEmpty").style.display=count?"none":"block";document.getElementById("cartFooter").style.display=count?"block":"none";
 document.getElementById("cartItems").innerHTML=cart.map(x=>{const p=products.find(z=>z.id===x.id);return `<div class="cart-row"><img src="${photo(p.photo)}" alt="${p.name}"><div><h3>${p.name}</h3><p>${money(p.price)}</p><div class="quantity"><button data-qty="${p.id}" data-delta="-1" aria-label="Уменьшить количество">−</button><span>${x.qty}</span><button data-qty="${p.id}" data-delta="1" aria-label="Увеличить количество">+</button></div><button class="remove-item" data-remove="${p.id}">Удалить</button></div><b>${money(p.price*x.qty)}</b></div>`}).join("");
}
function showToast(message){const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
const overlay=document.getElementById("overlay"),drawer=document.getElementById("cartDrawer");
function openCart(){drawer.classList.add("open");overlay.classList.add("open");drawer.setAttribute("aria-hidden","false");document.body.classList.add("locked");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("open");drawer.setAttribute("aria-hidden","true");document.body.classList.remove("locked");}
function openCheckout(){if(!cart.length)return;document.getElementById("checkoutModal").classList.add("open");document.body.classList.add("locked");}
function closeCheckout(){document.getElementById("checkoutModal").classList.remove("open");document.body.classList.remove("locked");}
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("sortSelect").addEventListener("change",renderProducts);
grid.addEventListener("click",e=>{const add=e.target.closest("[data-add]");if(add)addToCart(Number(add.dataset.add));const view=e.target.closest("[data-view]");if(view){const p=products.find(x=>x.id===Number(view.dataset.view));showToast(`${p.name}. ${p.description}`);}});
document.getElementById("cartItems").addEventListener("click",e=>{const q=e.target.closest("[data-qty]");const r=e.target.closest("[data-remove]");if(q)changeQty(Number(q.dataset.qty),Number(q.dataset.delta));if(r){cart=cart.filter(x=>x.id!==Number(r.dataset.remove));saveCart();}});
document.getElementById("cartToggle").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
document.getElementById("continueShopping").addEventListener("click",()=>{closeCart();document.getElementById("catalog").scrollIntoView({behavior:"smooth"});});
overlay.addEventListener("click",closeCart);
document.getElementById("checkoutBtn").addEventListener("click",openCheckout);
document.getElementById("closeCheckout").addEventListener("click",closeCheckout);
document.getElementById("checkoutForm").addEventListener("submit",e=>{e.preventDefault();const name=new FormData(e.target).get("name");closeCheckout();closeCart();cart=[];saveCart();e.target.reset();showToast(`Спасибо, ${name}! Заявка оформлена в демонстрационном режиме.`);});
document.getElementById("newsletterForm").addEventListener("submit",e=>{e.preventDefault();document.getElementById("newsletterMessage").textContent="Спасибо за подписку! Скоро пришлём письмо с теплом.";e.target.reset();});
document.getElementById("menuToggle").addEventListener("click",()=>{document.getElementById("mainNav").classList.toggle("open");});
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));
document.getElementById("searchToggle").addEventListener("click",()=>{document.getElementById("searchBox").scrollIntoView({behavior:"smooth",block:"center"});document.getElementById("searchInput").focus();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeCart();closeCheckout();document.getElementById("mainNav").classList.remove("open");}});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
document.querySelectorAll("img[data-photo]").forEach(img=>{img.src=photo(Number(img.dataset.photo));});
renderProducts();renderCart();
