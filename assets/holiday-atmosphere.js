/* MIA LINGERIE — Smart Holiday Atmosphere
 * Premium luxury styling; no external APIs, cookies, tracking, or paid services.
 * Country inference uses browser locale + time zone (best effort, not IP geolocation).
 */
(function () {
  "use strict";
  if (window.MIA_HOLIDAY_ATMOSPHERE_LOADED) return;
  window.MIA_HOLIDAY_ATMOSPHERE_LOADED = true;

  var params = new URLSearchParams(location.search);
  var preview = params.get("mia-holiday-preview");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function detectCountry() {
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    var langs = (navigator.languages || [navigator.language || ""]).map(function (x) { return String(x).toLowerCase(); });
    var isChinaLocale = langs.some(function (x) { return x === "zh-cn" || x.indexOf("zh-cn-") === 0 || x === "zh-hans" || x.indexOf("zh-hans-") === 0; });
    var isUSTimezone = /^America\//.test(tz);
    var isChinaTimezone = tz === "Asia/Shanghai" || tz === "Asia/Chongqing" || tz === "Asia/Urumqi";
    var isUSLocale = langs.some(function (x) { return /(^|-)en-us($|-)/.test(x) || /(^|-)us($|-)/.test(x); });
    if (isChinaTimezone) return "CN";
    if (isUSTimezone) return "US";
    /* A recognized non-China/non-US time zone takes precedence over language.
       This avoids treating English-language visitors in Singapore/Europe as US visitors. */
    if (tz) return "GLOBAL";
    if (isChinaLocale) return "CN";
    if (isUSLocale) return "US";
    return "GLOBAL";
  }

  function nthWeekday(year, month, weekday, nth) {
    var d = new Date(Date.UTC(year, month - 1, 1));
    return 1 + ((7 + weekday - d.getUTCDay()) % 7) + (nth - 1) * 7;
  }
  function lastWeekday(year, month, weekday) {
    var d = new Date(Date.UTC(year, month, 0));
    return d.getUTCDate() - ((7 + d.getUTCDay() - weekday) % 7);
  }
  function easterSunday(year) {
    var a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=((h+l-7*m+114)%31)+1;
    return iso(year,month,day);
  }
  function iso(y,m,d) { return y+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0"); }
  function addDays(value, amount) {
    var p=value.split("-").map(Number), d=new Date(Date.UTC(p[0],p[1]-1,p[2]+amount));
    return iso(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate());
  }
  function dateRange(start,end) { return {start:start,end:end||start}; }

  function getEvents(country, year) {
    var events = [];
    function add(id,start,end,name,subtitle,theme,lead) {
      events.push({id:id,start:start,end:end||start,name:name,subtitle:subtitle,theme:theme,lead:lead||3});
    }
    if (country === "CN") {
      add("new-year",iso(year,1,1),iso(year,1,3),"新年快乐","A NEW YEAR, A NEW BEGINNING","new-year",3);
      /* Global retail season: Christmas should display for CN visitors too. */
      add("christmas",iso(year,12,24),iso(year,12,26),"Merry Christmas","A SEASON OF SPARKLE AND ELEGANCE","christmas",7);
      var cn = {
        2026: [
          ["spring-festival","2026-02-15","2026-02-23","新春快乐","A CELEBRATION OF NEW BEGINNINGS","lunar-new-year",5],
          ["qingming","2026-04-04","2026-04-06","清明安康","A MOMENT OF PEACE AND RENEWAL","spring",2],
          ["labour","2026-05-01","2026-05-05","五一快乐","CELEBRATE THE SEASON","spring",3],
          ["dragon-boat","2026-06-19","2026-06-19","端午安康","A TIMELESS CHINESE TRADITION","jade",3],
          ["qixi","2026-08-19","2026-08-19","七夕快乐","A LITTLE MORE LOVE, EVERY DAY","romance",5],
          ["mid-autumn","2026-09-25","2026-09-27","中秋快乐","A SEASON OF WARMTH AND TOGETHERNESS","moon",5],
          ["national-day","2026-10-01","2026-10-07","欢度国庆","CELEBRATING CHINA","national",4]
        ],
        2027: [
          ["spring-festival","2027-02-05","2027-02-13","新春快乐","A CELEBRATION OF NEW BEGINNINGS","lunar-new-year",5],
          ["qingming","2027-04-03","2027-04-05","清明安康","A MOMENT OF PEACE AND RENEWAL","spring",2],
          ["labour","2027-05-01","2027-05-05","五一快乐","CELEBRATE THE SEASON","spring",3],
          ["dragon-boat","2027-06-09","2027-06-09","端午安康","A TIMELESS CHINESE TRADITION","jade",3],
          ["mid-autumn","2027-09-15","2027-09-15","中秋快乐","A SEASON OF WARMTH AND TOGETHERNESS","moon",5],
          ["national-day","2027-10-01","2027-10-07","欢度国庆","CELEBRATING CHINA","national",4]
        ]
      };
      (cn[year]||[]).forEach(function(x){add(x[0],x[1],x[2],x[3],x[4],x[5],x[6]);});
    } else if (country === "US") {
      add("new-year",iso(year,1,1),iso(year,1,1),"Happy New Year","A BEAUTIFUL START TO THE YEAR","new-year",4);
      add("valentines",iso(year,2,14),iso(year,2,14),"A Little More Love","CELEBRATE LOVE IN EVERY DETAIL","romance",7);
      var easter=easterSunday(year);
      add("easter",addDays(easter,-1),addDays(easter,1),"Happy Easter","A FRESH SEASON, A SOFTER PALETTE","spring",4);
      add("memorial",iso(year,5,lastWeekday(year,5,1)),iso(year,5,lastWeekday(year,5,1)),"Memorial Day","HONOURING AND REMEMBERING","patriotic",3);
      add("independence",iso(year,7,4),iso(year,7,4),"Happy Independence Day","CELEBRATING THE RED, WHITE & BLUE","patriotic",5);
      add("labor-day",iso(year,9,nthWeekday(year,9,1,1)),iso(year,9,nthWeekday(year,9,1,1)),"Happy Labor Day","A MOMENT TO CELEBRATE","autumn",3);
      add("halloween",iso(year,10,31),iso(year,10,31),"A Touch of Halloween","A LITTLE MYSTERY, A LOT OF STYLE","halloween",5);
      var thanksgiving=iso(year,11,nthWeekday(year,11,4,4));
      add("thanksgiving",thanksgiving,thanksgiving,"Happy Thanksgiving","GRATEFUL FOR EVERY BEAUTIFUL MOMENT","autumn",5);
      add("black-friday",addDays(thanksgiving,1),addDays(thanksgiving,1),"Black Friday","EXCLUSIVE SEASONAL OFFERS","black-friday",7);
      add("cyber-monday",addDays(thanksgiving,4),addDays(thanksgiving,4),"Cyber Monday","DISCOVER YOUR NEXT FAVOURITE","black-friday",5);
      add("christmas",iso(year,12,24),iso(year,12,26),"Merry Christmas","A SEASON OF SPARKLE AND ELEGANCE","christmas",7);
    } else {
      add("new-year",iso(year,1,1),iso(year,1,1),"Happy New Year","A BEAUTIFUL START TO THE YEAR","new-year",3);
      /* Christmas is a widely recognized global retail season. Keep a Christmas fallback
         so visitors whose browser timezone cannot identify their country still see it. */
      add("christmas",iso(year,12,24),iso(year,12,26),"Merry Christmas","A SEASON OF SPARKLE AND ELEGANCE","christmas",7);
    }
    return events;
  }

  function chooseEvent(country, now) {
    var year=now.getFullYear(), today=iso(year,now.getMonth()+1,now.getDate());
    var events=getEvents(country,year);
    for(var i=0;i<events.length;i++){
      var e=events[i], start=addDays(e.start,-e.lead), end=addDays(e.end,1);
      if(today>=start && today<=end) return e;
    }
    return null;
  }

  function makeBanner(event,country) {
    var banner=document.createElement("aside");
    banner.className="mia-holiday-banner"+(event.id==="new-year-2027"?" mia-new-year-banner":"");
    banner.setAttribute("role","status");
    banner.setAttribute("aria-label","Mia Lingerie holiday celebration");
    var flag=(preview==="new-year-2027")?"🏮":(country==="CN"?"✦":"✧");
    banner.innerHTML='<span class="mia-holiday-mark" aria-hidden="true">'+flag+'</span><span class="mia-holiday-copy"><strong></strong><small></small></span><span class="mia-holiday-mark" aria-hidden="true">'+flag+'</span>';
    banner.querySelector("strong").textContent=event.name;
    banner.querySelector("small").textContent=event.subtitle;
    if(preview==="new-year-2027") {
      var festive=document.createElement("div");
      festive.className="mia-new-year-decor";
      festive.setAttribute("aria-hidden","true");
      festive.innerHTML='<span class="mia-lantern mia-lantern-left">🏮</span><span class="mia-firework mia-firework-left">🎆</span><span class="mia-lantern mia-lantern-right">🏮</span><span class="mia-firework mia-firework-right">🎇</span>';
      banner.appendChild(festive);
    }
    if(event.id==="new-year-2027") {
      var countdown=document.createElement("span");
      countdown.className="mia-new-year-countdown";
      banner.querySelector(".mia-holiday-copy").appendChild(countdown);
      function updateCountdown(){
        var target=Date.parse("2027-01-04T00:00:00+08:00"), remaining=target-Date.now();
        if(remaining<=0){countdown.textContent="WELCOME TO 2027 · 欢迎来到2027";return;}
        var total=Math.floor(remaining/1000),days=Math.floor(total/86400),hours=Math.floor((total%86400)/3600),minutes=Math.floor((total%3600)/60),seconds=total%60;
        countdown.textContent="2027 COUNTDOWN · "+String(days).padStart(2,"0")+" : "+String(hours).padStart(2,"0")+" : "+String(minutes).padStart(2,"0")+" : "+String(seconds).padStart(2,"0");
      }
      updateCountdown(); window.setInterval(updateCountdown,1000);
    }
    var member=document.getElementById("miaMemberBar");
    if(member && member.parentNode===document.body) member.insertAdjacentElement("afterend",banner);
    else document.body.insertBefore(banner,document.body.firstChild);
  }

  function apply(event,country) {
    if(!event) return;
    if (preview === "new-year-2027") document.documentElement.classList.add("mia-new-year-preview");
    document.documentElement.setAttribute("data-mia-holiday",event.theme);
    if(event.id==="new-year-2027") {
      var hero=document.querySelector(".hero");
      if(hero){var eyebrow=hero.querySelector(".eyebrow"),heading=hero.querySelector("h1"),copy=hero.querySelector("p");if(eyebrow)eyebrow.textContent="MIA GLOBAL SELECT · 米娅环球精选 · WELCOME 2027";if(heading)heading.textContent="A New Year of Elegance";if(copy)copy.textContent="Happy New Year 2027. May the year ahead bring new opportunities, lasting partnerships and beautiful beginnings. 新年快乐，愿新的一年合作共赢、万事顺意。";}
    }
    document.documentElement.setAttribute("data-mia-country",country.toLowerCase());
    makeBanner(event,country);
    if(event.id==="new-year-2027") {
      var hero=document.querySelector(".mia-new-year-hero");
      if(hero && !hero.querySelector(".mia-hero-countdown")) {
        var timer=document.createElement("div");
        timer.className="mia-hero-countdown";
        timer.setAttribute("role","timer");
        timer.setAttribute("aria-label","Countdown to January 4, 2027 at midnight Beijing time");
        timer.innerHTML='<span class="mia-time-days">00</span><span class="mia-time-hours">00</span><span class="mia-time-minutes">00</span><span class="mia-time-seconds">00</span>';
        hero.appendChild(timer);
        function updateHeroCountdown() {
          var remaining=Date.parse("2027-01-04T00:00:00+08:00")-Date.now();
          if(remaining<=0) { timer.remove(); return; }
          var total=Math.floor(remaining/1000);
          timer.querySelector(".mia-time-days").textContent=String(Math.floor(total/86400)).padStart(2,"0");
          timer.querySelector(".mia-time-hours").textContent=String(Math.floor((total%86400)/3600)).padStart(2,"0");
          timer.querySelector(".mia-time-minutes").textContent=String(Math.floor((total%3600)/60)).padStart(2,"0");
          timer.querySelector(".mia-time-seconds").textContent=String(total%60).padStart(2,"0");
        }
        updateHeroCountdown();
        window.setInterval(updateHeroCountdown,1000);
      }
    }
    if(!reduceMotion && preview!=="new-year-2027"){
      var layer=document.createElement("div");
      layer.className="mia-holiday-particles";
      layer.setAttribute("aria-hidden","true");
      document.body.appendChild(layer);
    }
    window.dispatchEvent(new CustomEvent("mia:holiday-theme",{detail:{country:country,event:event}}));
  }

  function restoreOriginalHomepage() {
    var hero=document.querySelector(".mia-new-year-hero");
    if(hero) {
      hero.className="hero";
      hero.removeAttribute("aria-label");
      hero.innerHTML='<div class="hero-inner"><div class="eyebrow">MIA GLOBAL SELECT · 米娅环球精选 · 2026 COLLECTION</div><h1>Elegance in Every Detail</h1><p>Discover our lingerie collections, explore product photos, compare wholesale tiers and review available colours and sizes. Select a product to view its full details.</p><a class="btn" href="#catalog">EXPLORE PRODUCTS</a></div>';
    }
    var banner=document.querySelector(".mia-new-year-banner");
    if(banner) banner.remove();
    var particles=document.querySelector(".mia-holiday-particles");
    if(particles) particles.remove();
    document.documentElement.removeAttribute("data-mia-holiday");
    document.documentElement.removeAttribute("data-mia-country");
    document.documentElement.classList.remove("mia-new-year-preview");
  }

  var country=detectCountry(), now=new Date(), event=null;
  if(preview) {
    var previewCountry=params.get("mia-holiday-country");
    country=previewCountry==="CN"||previewCountry==="US"?previewCountry:country;
    var all=getEvents(country,now.getFullYear()).concat(getEvents(country,now.getFullYear()+1));
    event=all.find(function(e){return e.id===preview;})||null;
    if(preview==="new-year-2027") event={id:"new-year-2027",start:"2026-12-31",end:"2027-01-03",name:"HAPPY NEW YEAR 2027",subtitle:"新年快乐 · A NEW YEAR, A NEW BEGINNING",theme:"new-year",lead:0};
    if(!event && preview==="default") event=null;
  } else {
    event=chooseEvent(country,now);
    /* Global New Year campaign: Beijing time, 31 Dec 2026 18:00 through 4 Jan 2027 00:00. */
    var campaignStart=Date.parse("2026-12-31T18:00:00+08:00");
    var campaignEnd=Date.parse("2027-01-04T00:00:00+08:00");
    if(Date.now()>=campaignEnd && event && (event.id==="new-year" || event.id==="new-year-2027")) event=null;
    if(Date.now()>=campaignStart && Date.now()<campaignEnd) {
      event={id:"new-year-2027",start:"2026-12-31",end:"2027-01-03",name:"HAPPY NEW YEAR 2027",subtitle:"新年快乐 · A NEW YEAR, A NEW BEGINNING",theme:"new-year",lead:0};
    }
  }
  var homepageResetAt=Date.parse("2027-01-04T00:00:00+08:00");
  if(Date.now()>=homepageResetAt && event && (event.id==="new-year" || event.id==="new-year-2027")) event=null;
  if(event) {
    var runCampaign=function(){
      if(Date.now()>=homepageResetAt) restoreOriginalHomepage();
      apply(event,country);
      if(event.id==="new-year-2027") {
        window.setTimeout(restoreOriginalHomepage,Math.max(0,homepageResetAt-Date.now()));
      }
    };
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",runCampaign,{once:true});
    else runCampaign();
  } else if(Date.now()>=homepageResetAt) {
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",restoreOriginalHomepage,{once:true});
    else restoreOriginalHomepage();
  }
  window.MIA_HOLIDAY_ATMOSPHERE={country:country,event:event?event.id:null,preview:!!preview,version:"1.0.0"};
})();
