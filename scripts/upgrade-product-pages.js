const fs = require("fs");
const path = require("path");

const dir = path.join(process.cwd(), "p");
const marker = "data-mia-options-v2";
const injected = String.raw`<style>
.mia-option-group{margin:10px 0 18px}
.mia-option-group .choice{cursor:pointer;min-width:42px;min-height:38px;padding:10px 14px;border:1px solid var(--line);background:#fff;color:var(--ink);margin:0 7px 7px 0;transition:all .15s}
.mia-option-group .choice.active{border:2px solid var(--gold);background:#f8f2e8;color:var(--ink);font-weight:700}
.mia-option-group .choice:focus-visible,.mia-quantity input:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.mia-quantity{display:flex;align-items:center;gap:12px;margin:18px 0}
.mia-quantity label{font-size:12px;color:var(--muted);letter-spacing:.5px}
.mia-quantity input{width:100px;min-height:42px;padding:10px;border:1px solid var(--line);background:#fff}
@media(max-width:760px){.mia-option-group .choice{min-height:42px;padding:11px 15px}.mia-quantity input{min-height:44px}}
</style>
<script data-mia-options-v2>
(function(){
  if(window.__miaOptionsV2)return;
  window.__miaOptionsV2=true;
  var info=document.querySelector(".info");
  var inquiry=document.getElementById("inquiry");
  if(!info||!inquiry)return;

  var groups=[];
  info.querySelectorAll(".options").forEach(function(group){
    var heading=group.previousElementSibling;
    if(!heading||!/^H[2-4]$/.test(heading.tagName))return;
    var title=(heading.textContent||"").trim().toLowerCase();
    var type=/colou?r/.test(title)?"Colour":(/size/.test(title)?"Size":(/style|款式/.test(title)?"Style":""));
    if(!type)return;
    group.classList.add("mia-option-group");
    group.setAttribute("data-mia-option",type);
    var choices=Array.from(group.querySelectorAll(".choice"));
    if(!choices.length)return;
    choices.forEach(function(choice,index){
      choice.setAttribute("role","button");
      choice.setAttribute("tabindex","0");
      choice.setAttribute("aria-pressed","false");
      choice.removeAttribute("aria-current");
      choice.classList.remove("active");
      choice.addEventListener("click",function(){
        choices.forEach(function(item){
          item.classList.toggle("active",item===choice);
          item.setAttribute("aria-pressed",item===choice?"true":"false");
        });
      });
      choice.addEventListener("keydown",function(event){
        if(event.key==="Enter"||event.key===" "){event.preventDefault();choice.click();}
      });
    });
    groups.push({type:type,element:group,choices:choices});
  });

  var addButton=document.createElement("button");
  addButton.type="button";
  addButton.id="miaAddToCart";
  addButton.textContent="ADD TO CART";
  inquiry.parentNode.insertBefore(addButton,inquiry);

  var row=document.createElement("div");
  row.className="mia-quantity";
  row.innerHTML='<label for="miaOrderQuantity">QUANTITY</label><input id="miaOrderQuantity" type="number" min="1" step="1" value="1" inputmode="numeric" aria-label="Order quantity">';
  inquiry.parentNode.insertBefore(row,inquiry);

  document.addEventListener("click",function(event){
    if(event.target!==inquiry&&!inquiry.contains(event.target))return;
    event.preventDefault();
    event.stopImmediatePropagation();

    var selected=[];
    for(var i=0;i<groups.length;i++){
      var group=groups[i];
      var active=group.element.querySelector(".choice.active");
      if(!active){
        alert("Please select "+group.type.toLowerCase()+" before continuing.");
        group.choices[0].focus();
        return;
      }
      selected.push(group.type+": "+active.textContent.trim());
    }

    var qtyInput=document.getElementById("miaOrderQuantity");
    var qty=Math.floor(Number(qtyInput&&qtyInput.value));
    if(!Number.isFinite(qty)||qty<1){
      alert("Please enter a quantity of at least 1.");
      if(qtyInput)qtyInput.focus();
      return;
    }

    var skuNode=info.querySelector(".sku");
    var sku=(skuNode?skuNode.textContent.replace(/^.*?SKU\s*[·:]\s*/i,"").split(/[·|]/)[0].trim():"");
    var nameNode=info.querySelector("h1");
    var name=nameNode?nameNode.textContent.trim():"Mia Lingerie product";
    var unit=(typeof UNIT!=="undefined"&&UNIT)?UNIT:"unit";
    var lines=[
      "Hello Mia Lingerie, I would like to enquire about this product:",
      "SKU: "+sku,
      "Product: "+name
    ].concat(selected,[
      "Quantity: "+qty+" "+unit,
      "Please confirm availability, final price and shipping."
    ]);
    var number=(window.MIA_BOT&&window.MIA_BOT.waNumber)||"8615999779069";
    window.open("https://wa.me/"+number+"?text="+encodeURIComponent(lines.join("\n")),"_blank","noopener");
  },true);
})();
</script>`;
let changed = 0;
let skipped = 0;
for (const name of fs.readdirSync(dir)) {
  if (!name.endsWith(".html")) continue;
  const file = path.join(dir, name);
  let html = fs.readFileSync(file, "utf8");
  if (html.includes(marker)) {
    if (!html.includes("../assets/member-nav.js") && html.includes("../assets/cart.js")) {
      html = html.replace('<script src="../assets/cart.js"></script>', '<script src="../assets/member-nav.js"></script>\\n<script src="../assets/cart.js"></script>');
      fs.writeFileSync(file, html, "utf8");
      changed++;
    } else skipped++;
    continue;
  }
  if (!/<\\/body>/i.test(html) || !/id=["']inquiry["']/.test(html)) { skipped++; continue; }
  html = html.replace(/<\\/body>/i, injected + "\\n<script src=\\"../assets/member-nav.js\\"></script>\\n<script src=\\"../assets/cart.js\\"></script>\\n</body>");
  fs.writeFileSync(file, html, "utf8");
  changed++;
}
console.log(JSON.stringify({ changed, skipped, total: changed + skipped }));
