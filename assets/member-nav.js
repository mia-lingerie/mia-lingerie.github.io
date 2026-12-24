(function(){
"use strict";
var FAV="mia_lingerie_favorites_v1",HIST="mia_lingerie_history_v1";
function read(k){try{return JSON.parse(localStorage.getItem(k)||"[]")}catch(e){return []}}
function write(k,v){localStorage.setItem(k,JSON.stringify(v))}
function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var path=location.pathname,root=location.pathname.indexOf("/p/")===0?"../":"";
var css="#miaMemberBar{position:relative;z-index:10000;background:#211d19;color:#e8d6b7;border-bottom:1px solid #b69b72;font:12px Arial,sans-serif}#miaMemberBar .mia-member-inner{max-width:1450px;margin:auto;padding:10px 4%;display:flex;align-items:center;justify-content:flex-end;gap:clamp(12px,3vw,34px);flex-wrap:wrap}#miaMemberBar a,#miaMemberBar button{color:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:7px;background:none;border:0;padding:3px 0;cursor:pointer;white-space:nowrap;font:inherit}#miaMemberBar a:hover,#miaMemberBar button:hover{color:#fff}#miaMemberBar .mi{font-size:18px;line-height:1}#miaMemberBar .count{font-size:10px;background:#b69b72;color:#211d19;border-radius:12px;padding:2px 6px}#miaMemberBar .mia-lang{border-left:1px solid #6d6256;padding-left:18px}#miaMemberBar .mia-login{border:1px solid #b69b72;border-radius:20px;padding:7px 13px}@media(max-width:600px){#miaMemberBar .mia-member-inner{justify-content:center;gap:13px;padding:9px 8px}#miaMemberBar .mi{font-size:16px}#miaMemberBar a,#miaMemberBar button{font-size:10px;gap:4px}}.mia-fav-toggle{display:inline-flex;align-items:center;gap:6px;border:1px solid #d9cdbb;background:#fff;color:#806b4d;padding:8px 12px;cursor:pointer;margin:8px 0;font-size:12px}.mia-card-fav{position:absolute;top:9px;right:9px;border:0;border-radius:50%;width:34px;height:34px;background:#fff;color:#806b4d;box-shadow:0 2px 8px #0002;cursor:pointer;font-size:20px;z-index:2}.mia-card-fav.active{color:#b24b55}.ccard{position:relative}";
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var bar=document.createElement("div");bar.id="miaMemberBar";bar.innerHTML='<div class="mia-member-inner"><a href="'+root+'favorites.html"><span class="mi">☆</span><span data-en="Favourites" data-zh="收藏关注">Favourites</span><b class="count" id="miaFavCount">0</b></a><a href="'+root+'favorites.html#history"><span class="mi">◷</span><span data-en="Recently Viewed" data-zh="足迹">Recently Viewed</span></a><a href="'+root+'cart.html"><span class="mi">🛒</span><span data-en="Shopping Cart" data-zh="采购车">Shopping Cart</span><b class="count" id="miaCartCountTop">0</b></a><a href="'+root+'account.html#orders"><span class="mi">▤</span><span data-en="Orders" data-zh="订单">Orders</span></a><a href="'+root+'account.html#messages"><span class="mi">▣</span><span data-en="Messages" data-zh="消息">Messages</span></a><button class="mia-lang" id="miaLang"><span class="mi">◎</span><span id="miaLangText">简体中文</span></button><a class="mia-login" href="'+root+'login.html" data-en="Sign in" data-zh="登录">Sign in</a></div>';
document.body.insertBefore(bar,document.body.firstChild);
function counts(){var c=read("mia_lingerie_cart_v1"),n=c.reduce(function(s,x){return s+(Number(x.qty)||0)},0);document.getElementById("miaCartCountTop").textContent=n;document.getElementById("miaFavCount").textContent=read(FAV).length}
var lang=localStorage.getItem("mia_lingerie_lang")||"en";
function setLang(v){lang=v;localStorage.setItem("mia_lingerie_lang",v);bar.querySelectorAll("[data-en]").forEach(function(el){el.textContent=el.getAttribute("data-"+v)});document.getElementById("miaLangText").textContent=v==="en"?"简体中文":"English"}
document.getElementById("miaLang").addEventListener("click",function(){setLang(lang==="en"?"zh":"en")});setLang(lang);
function productInfo(){var sku=(document.querySelector(".sku")||{}).textContent||"",name=(document.querySelector(".info h1")||document.querySelector("h1")||{}).textContent||document.title,img=document.getElementById("mainImg")||document.querySelector(".gallery-main img"),item={sku:sku.replace(/^.*?SKU\s*[·:]?\s*/i,"").trim(),name:name.trim(),url:location.pathname,image:img?img.src:"",seen:Date.now()};var h=read(HIST).filter(function(x){return x.url!==item.url});h.unshift(item);write(HIST,h.slice(0,30))}
if(path.indexOf("/p/")===0){productInfo();var info=document.querySelector(".info"),h1=info&&info.querySelector("h1");if(h1&&!document.querySelector(".mia-fav-toggle")){var sku=(info.querySelector(".sku")||{}).textContent||"",img=document.getElementById("mainImg");var b=document.createElement("button");b.type="button";b.className="mia-fav-toggle";b.textContent="☆ SAVE TO FAVOURITES";b.addEventListener("click",function(){toggleFav({sku:sku,name:h1.textContent.trim(),url:location.pathname,image:img?img.src:""});b.textContent=isFav(location.pathname)?"♥ SAVED TO FAVOURITES":"☆ SAVE TO FAVOURITES"});h1.insertAdjacentElement("afterend",b);b.textContent=isFav(location.pathname)?"♥ SAVED TO FAVOURITES":"☆ SAVE TO FAVOURITES"}}
function isFav(url){return read(FAV).some(function(x){return x.url===url})}
function toggleFav(item){var a=read(FAV),i=a.findIndex(function(x){return x.url===item.url});if(i>=0)a.splice(i,1);else a.unshift(item);write(FAV,a);counts()}
document.querySelectorAll('a[href*="/p/"],a[href^="p/"]').forEach(function(a){if(!a.querySelector("img")||a.querySelector(".mia-card-fav"))return;var u=new URL(a.getAttribute("href"),location.href),item={sku:(a.querySelector(".csku")||{}).textContent||"",name:(a.querySelector("b")||{}).textContent||a.textContent.trim(),url:u.pathname,image:(a.querySelector("img")||{}).src||""};var b=document.createElement("button");b.type="button";b.className="mia-card-fav"+(isFav(item.url)?" active":"");b.textContent=isFav(item.url)?"♥":"☆";b.setAttribute("aria-label","Save to favourites");b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();toggleFav(item);b.classList.toggle("active",isFav(item.url));b.textContent=isFav(item.url)?"♥":"☆"});a.insertBefore(b,a.firstChild)});
if(path.endsWith("/favorites.html")){var f=read(FAV),h=read(HIST),target=document.getElementById("miaSavedProducts"),recent=document.getElementById("miaRecentProducts");function cards(arr){if(!arr.length)return '<p class="mia-empty">No products here yet. Browse the catalogue and save styles you like.</p>';return arr.map(function(x){return '<article class="mia-saved"><a href="'+esc(x.url)+'"><img src="'+esc(x.image)+'" alt=""><span><b>'+esc(x.name)+'</b><small>'+esc(x.sku)+'</small></span></a><button data-remove="'+esc(x.url)+'" aria-label="Remove">×</button></article>'}).join("")}if(target)target.innerHTML=cards(f);if(recent)recent.innerHTML=cards(h);document.addEventListener("click",function(e){var b=e.target.closest("[data-remove]");if(!b)return;write(FAV,read(FAV).filter(function(x){return x.url!==b.getAttribute("data-remove")}));b.closest(".mia-saved").remove();counts()})}
counts();window.addEventListener("storage",counts);
/* Firebase customer authentication is initialized once on every page using this member bar. */
if(!window.MIA_AUTH_READY&&!document.querySelector('script[data-mia-firebase-loader]')){
var authLoader=document.createElement("script");
authLoader.src=root+"assets/firebase-auth-loader.js";
authLoader.async=true;
authLoader.setAttribute("data-mia-firebase-loader","1");
document.head.appendChild(authLoader);
}


/* 官网埋点：访问统计 + 询盘留资回传 */
(function(){var s=document.createElement("script");s.src=root+"assets/mia-track.js";s.async=true;document.head.appendChild(s)})();

/* MIA Smart Holiday Atmosphere loader — shared by catalogue, product, cart and account pages. */
(function(){
  var root=location.pathname.indexOf("/p/")===0?"../":"";
  var css=document.createElement("link");
  css.rel="stylesheet";
  css.href=root+"assets/holiday-atmosphere.css?v=20261224-6";
  css.setAttribute("data-mia-holiday-css","1");
  document.head.appendChild(css);
  var js=document.createElement("script");
  js.src=root+"assets/holiday-atmosphere.js?v=20261224-6";
  js.defer=true;
  js.setAttribute("data-mia-holiday-js","1");
  document.head.appendChild(js);
})();

})();
