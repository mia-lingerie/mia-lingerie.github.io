(function(){
"use strict";
var KEY="mia_lingerie_cart_v1";
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return []}}
function save(items){localStorage.setItem(KEY,JSON.stringify(items));render();if(window.MIA_USER&&window.MIA_DB){return window.MIA_DB.collection("carts").doc(window.MIA_USER.uid).set({items:items,updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true}).catch(function(){console.warn("Cart cloud sync failed; local cart is still saved.");});}return Promise.resolve();}
function money(n){return "$"+(Number(n)||0).toFixed(2)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function count(items){return items.reduce(function(n,x){return n+(Number(x.qty)||0)},0)}
var css="#miaCartFab{position:fixed;right:20px;bottom:92px;z-index:9998;border:0;border-radius:999px;background:#211d19;color:#e8d6b7;padding:14px 18px;box-shadow:0 5px 24px #0003;cursor:pointer;font:600 12px Arial;letter-spacing:1px}"+
"#miaCartFab span{display:inline-flex;min-width:21px;height:21px;border-radius:50%;align-items:center;justify-content:center;background:#b69b72;color:#211d19;margin-left:8px}"+
"#miaCartShade{display:none;position:fixed;inset:0;background:#0007;z-index:9999;align-items:stretch;justify-content:flex-end}#miaCartShade.open{display:flex}"+
"#miaCartPanel{background:#fff;width:min(440px,100%);height:100%;display:flex;flex-direction:column;color:#211d19;font:14px Arial,sans-serif;box-shadow:-8px 0 30px #0002}"+
".mia-cart-head{padding:20px;background:#211d19;color:#e8d6b7;display:flex;justify-content:space-between;align-items:center;letter-spacing:2px}.mia-cart-head button{border:0;background:none;color:#e8d6b7;font-size:25px;cursor:pointer}"+
"#miaCartItems{padding:14px 18px;overflow:auto;flex:1}.mia-cart-row{display:grid;grid-template-columns:76px 1fr;gap:13px;padding:14px 0;border-bottom:1px solid #e8e0d6}.mia-cart-row img{width:76px;height:88px;object-fit:contain;background:#f8f5f0}"+
".mia-cart-name{font:16px Georgia,serif;margin-bottom:5px}.mia-cart-meta{font-size:11px;color:#766e65;line-height:1.7}.mia-cart-controls{display:flex;align-items:center;gap:8px;margin-top:9px}.mia-cart-controls button{border:1px solid #ddd4c8;background:#fff;padding:4px 9px;cursor:pointer}.mia-cart-remove{margin-left:auto;color:#8a6d3b}"+
".mia-cart-foot{border-top:1px solid #e8e0d6;padding:18px}.mia-cart-total{display:flex;justify-content:space-between;font-weight:bold;font-size:16px;margin-bottom:12px}.mia-cart-checkout{display:block;width:100%;padding:15px;background:#b69b72;color:#211d19;text-align:center;font-size:11px;font-weight:bold;letter-spacing:1px;text-decoration:none}.mia-cart-empty{text-align:center;color:#82796e;padding:55px 15px;line-height:1.8}"+
"#miaAddToCart{display:block;width:100%;padding:15px;background:#b69b72;color:#211d19;border:0;margin-top:12px;font-weight:bold;letter-spacing:1px;cursor:pointer}"+
"#miaBuyNow{display:block;width:100%;padding:15px;background:#211d19;color:#e8d6b7;border:0;margin-top:10px;font-weight:bold;letter-spacing:1px;cursor:pointer}"+
".mia-cart-browse{display:block;text-align:center;margin-top:12px;font-size:11px;letter-spacing:1px;color:#806b4d;text-decoration:underline}@media(max-width:600px){#miaCartFab{right:12px;bottom:84px}.mia-cart-head{padding:16px}}";
var style=document.createElement("style");style.textContent=css;document.head.appendChild(style);
var fab=document.createElement("button");fab.id="miaCartFab";fab.type="button";fab.innerHTML='SHOPPING BAG <span id="miaCartCount">0</span>';document.body.appendChild(fab);
var checkoutPath=location.pathname.indexOf("/p/")===0?"../checkout.html":"checkout.html";
var shade=document.createElement("div");shade.id="miaCartShade";shade.innerHTML='<aside id="miaCartPanel" role="dialog" aria-modal="true" aria-label="Shopping cart"><div class="mia-cart-head"><strong>YOUR SHOPPING BAG</strong><button type="button" id="miaCartClose" aria-label="Close cart">×</button></div><div id="miaCartItems"></div><div class="mia-cart-foot"><div class="mia-cart-total"><span>Estimated subtotal</span><span id="miaCartTotal">$0.00</span></div><a class="mia-cart-checkout" href="'+checkoutPath+'">立即支付 / CHECKOUT</a><p style="font-size:10px;color:#82796e;line-height:1.5;margin:10px 0 0">Prices are estimates. Shipping, final wholesale tier and availability will be confirmed before payment.</p></div></aside>';
document.body.appendChild(shade);
function render(){
var items=read(),list=document.getElementById("miaCartItems");
document.getElementById("miaCartCount").textContent=count(items);
document.getElementById("miaCartTotal").textContent=money(items.reduce(function(s,x){return s+(Number(x.price)||0)*(Number(x.qty)||0)},0));
if(!items.length){list.innerHTML='<div class="mia-cart-empty">Your shopping bag is empty.<br>Explore our collections and add your favourite styles.</div>';return}
list.innerHTML=items.map(function(x,i){return '<div class="mia-cart-row"><img src="'+esc(x.image||"")+'" alt=""><div><div class="mia-cart-name">'+esc(x.name)+'</div><div class="mia-cart-meta">SKU: '+esc(x.sku)+'<br>'+esc((x.options||[]).join(" · "))+'<br>'+money(x.price)+' / '+esc(x.unit||"unit")+'</div><div class="mia-cart-controls"><button type="button" data-cart-dec="'+i+'">−</button><b>'+Number(x.qty)+'</b><button type="button" data-cart-inc="'+i+'">+</button><button type="button" class="mia-cart-remove" data-cart-del="'+i+'">Remove</button></div></div></div>'}).join("");
}
function open(){shade.classList.add("open")}function close(){shade.classList.remove("open")}
fab.addEventListener("click",open);document.getElementById("miaCartClose").addEventListener("click",close);
shade.addEventListener("click",function(e){if(e.target===shade)close();var i,a;if(e.target.hasAttribute("data-cart-inc")){i=+e.target.getAttribute("data-cart-inc");a=read();a[i].qty++;save(a)}if(e.target.hasAttribute("data-cart-dec")){i=+e.target.getAttribute("data-cart-dec");a=read();a[i].qty=Math.max(1,a[i].qty-1);save(a)}if(e.target.hasAttribute("data-cart-del")){i=+e.target.getAttribute("data-cart-del");a=read();a.splice(i,1);save(a)}});
var inquiry=document.getElementById("inquiry");
var add=document.getElementById("miaAddToCart");
var quantityRow=document.querySelector(".mia-quantity");
/* 商品页兜底：即使商品模板没有成功插入按钮，也由购物车公共脚本补齐 */
if(!add&&inquiry&&inquiry.parentNode){
  add=document.createElement("button");
  add.id="miaAddToCart";add.type="button";add.textContent="ADD TO CART / 加入购物车";
  inquiry.parentNode.insertBefore(add,inquiry);
}
if(add&&quantityRow&&add.parentNode) add.parentNode.insertBefore(quantityRow,add);

/* 商品页第二个按钮：立即下单 */
var browsePath=location.pathname.indexOf("/p/")===0?"../index.html":"index.html";
var buy=document.getElementById("miaBuyNow");
if(!buy&&add&&add.parentNode){
  buy=document.createElement("button");buy.id="miaBuyNow";buy.type="button";
  buy.textContent="BUY NOW / CHECKOUT 立即结算";
  add.parentNode.insertBefore(buy,add.nextSibling);
}
var footLink=document.querySelector("#miaCartPanel .mia-cart-foot");
if(footLink&&!footLink.querySelector(".mia-cart-browse")){
  var bl=document.createElement("a");bl.className="mia-cart-browse";bl.href=browsePath;bl.textContent="← 返回首页";
  footLink.appendChild(bl);
}

async function ensureSignedIn(){
  if(!window.MIA_AUTH_READY){location.href=(location.pathname.indexOf("/p/")===0?"../":"")+"login.html?next="+encodeURIComponent(location.pathname+location.search);return false;}
  try{await window.MIA_AUTH_READY;}catch(e){alert("Sign-in service is temporarily unavailable. Please try again later.");return false;}
  if(!window.MIA_USER){location.href=window.MIA_LOGIN_URL?window.MIA_LOGIN_URL():"login.html";return false;}
  return true;
}

/* 读取当前商品页的选项与数量，返回购物车条目；校验不通过返回 null */
function collectItem(){
var info=document.querySelector(".info")||document,groups=Array.from(info.querySelectorAll(".mia-option-group")),options=[];
for(var i=0;i<groups.length;i++){var active=groups[i].querySelector(".choice.active");if(!active){alert("Please select "+(groups[i].getAttribute("data-mia-option")||"an option").toLowerCase()+".");return null}options.push((groups[i].getAttribute("data-mia-option")||"Option")+": "+active.textContent.trim())}
var q=document.getElementById("miaOrderQuantity"),qty=Math.floor(Number(q&&q.value)||1);if(qty<1){alert("Please enter a quantity of at least 1.");return null}
var skuNode=info.querySelector(".sku"),nameNode=info.querySelector("h1"),sku=skuNode?skuNode.textContent.replace(/^.*?SKU\s*[·:]?\s*/i,"").trim().split(/[·|]/)[0]:"",name=nameNode?nameNode.textContent.trim():"Mia Lingerie product";
var tier=info.querySelector(".tiers tr:first-child td:last-child"),match=tier&&tier.textContent.match(/[\d]+(?:\.[\d]{1,2})?/),price=match?Number(match[0]):0,unit=(typeof UNIT!=="undefined"&&UNIT)?UNIT:"unit",img=document.getElementById("mainImg");
return {sku:sku,name:name,options:options,qty:qty,price:price,unit:unit,image:img?img.src:"",url:location.href};
}
function putItem(item){
var items=read(),key=[item.sku,item.options.join("|")].join("::"),existing=items.find(function(x){return x.key===key});
if(existing)existing.qty+=item.qty;else{item.key=key;items.push(item)}
return save(items);
}

/* 加入采购车 */
if(add)add.addEventListener("click",async function(){
if(!(await ensureSignedIn()))return;
var item=collectItem();if(!item)return;
putItem(item);open();
});

/* 立即下单：加入购物车后直接进入结算 */
if(buy)buy.addEventListener("click",async function(){
if(!(await ensureSignedIn()))return;
var item=collectItem();if(!item)return;
await Promise.race([putItem(item),new Promise(function(r){setTimeout(r,1500)})]);
location.href=checkoutPath;
});

document.addEventListener("mia-auth-changed",function(event){
var user=event.detail&&event.detail.user;if(!user||!window.MIA_DB)return;
window.MIA_DB.collection("carts").doc(user.uid).get().then(function(snap){
if(snap.exists&&Array.isArray(snap.data().items)){localStorage.setItem(KEY,JSON.stringify(snap.data().items));render();}
else{window.MIA_DB.collection("carts").doc(user.uid).set({items:read(),updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});}
}).catch(function(){console.warn("Could not load saved cloud cart; keeping this browser's cart.");});
});if(window.MIA_AUTH_READY)window.MIA_AUTH_READY.then(function(user){if(user)document.dispatchEvent(new CustomEvent("mia-auth-changed",{detail:{user:user}}));}).catch(function(){});
render();window.addEventListener("storage",render);
})();