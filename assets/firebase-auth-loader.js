/* Public Firebase web configuration for MIA LINGERIE. Do not put service-account keys here. */
(function(){
  "use strict";
  var config={
    /* ⚠️ 如果登录提示 api-key-not-valid，就是这个 key 不对。
       正确来源：Firebase 控制台 → 项目设置（齿轮）→ 常规 → 你的 Web 应用 → SDK 设置 → apiKey */
    apiKey:"AIzaSyC9Gs_nyWic3ImO3BELlCfZao4CyNOeQPw",
    authDomain:"mia-lingerie-store.firebaseapp.com",
    projectId:"mia-lingerie-store",
    storageBucket:"mia-lingerie-store.firebasestorage.app",
    messagingSenderId:"584856840641",
    appId:"1:584856840641:web:26bb72712f8f817635a740",
    measurementId:"G-ET6RQW5YY5"
  };

  /* 管理员邮箱白名单：与 firestore.rules 里的 isAdmin() 保持一致 */
  var ADMIN_EMAILS=["lile19981354@gmail.com"];
  window.MIA_ADMIN_EMAILS=ADMIN_EMAILS;

  function root(){return location.pathname.indexOf("/p/")===0?"../":"";}

  function load(src){return new Promise(function(resolve,reject){var s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}

  window.MIA_LOGIN_URL=function(){return root()+"login.html?next="+encodeURIComponent(location.pathname+location.search);};

  /* 顶部导航栏的「退出登录」按钮：登录后常驻显示，未登录时移除 */
  function syncSignOut(user){
    var bar=document.getElementById("miaMemberBar");
    if(!bar)return;
    var inner=bar.querySelector(".mia-member-inner");
    if(!inner)return;
    var btn=document.getElementById("miaSignOut");
    if(!user){if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);return;}
    if(!btn){
      btn=document.createElement("button");
      btn.type="button";
      btn.id="miaSignOut";
      btn.className="mia-signout";
      btn.style.cssText="border:1px solid #b69b72;border-radius:20px;padding:7px 13px;background:none;color:inherit;font:inherit;cursor:pointer";
      btn.setAttribute("data-en","Sign out");
      btn.setAttribute("data-zh","退出登录");
      btn.addEventListener("click",function(){
        btn.disabled=true;
        window.MIA_AUTH.signOut().then(function(){
          try{localStorage.removeItem("mia_auth_hint");}catch(e){}
          location.href=root()+"index.html";
        }).catch(function(){
          btn.disabled=false;
          alert("Sign out failed. Please try again.");
        });
      });
      var login=bar.querySelector(".mia-login");
      if(login&&login.parentNode)login.parentNode.insertBefore(btn,login.nextSibling);
      else inner.appendChild(btn);
    }
    var lang=localStorage.getItem("mia_lingerie_lang")||"en";
    btn.textContent=btn.getAttribute("data-"+lang)||"Sign out";
  }

  /* 语言切换时同步「退出登录」按钮文字（member-nav.js 的 setLang 只处理它自己生成的元素） */
  document.addEventListener("click",function(e){
    if(!e.target||!e.target.closest||!e.target.closest("#miaLang"))return;
    setTimeout(function(){
      var btn=document.getElementById("miaSignOut");
      if(!btn)return;
      var lang=localStorage.getItem("mia_lingerie_lang")||"en";
      btn.textContent=btn.getAttribute("data-"+lang)||"Sign out";
    },0);
  },true);

  window.MIA_IS_ADMIN=function(user){
    if(!user)return false;
    if(ADMIN_EMAILS.indexOf((user.email||"").toLowerCase())>=0)return true;
    return !!(window.MIA_PROFILE&&window.MIA_PROFILE.role==="admin");
  };

  window.MIA_AUTH_READY=new Promise(function(resolve,reject){
    var base="https://www.gstatic.com/firebasejs/10.14.1/";
    load(base+"firebase-app-compat.js").then(function(){return load(base+"firebase-auth-compat.js");}).then(function(){return load(base+"firebase-firestore-compat.js");}).then(function(){
      if(!firebase.apps.length)firebase.initializeApp(config);
      window.MIA_AUTH=firebase.auth();
      window.MIA_DB=firebase.firestore();
      var first=true;

      /* 账号相关的通用操作，供登录页 / 账号页调用 */
      window.MIA_ACTIONS={
        sendPasswordReset:function(email){return window.MIA_AUTH.sendPasswordResetEmail(email);},
        sendSignInLink:function(email){
          var settings={url:location.origin+root()+"login.html",handleCodeInApp:true};
          return window.MIA_AUTH.sendSignInLinkToEmail(email,settings).then(function(){
            try{localStorage.setItem("mia_email_for_signin",email);}catch(e){}
          });
        },
        isSignInLink:function(){return window.MIA_AUTH.isSignInWithEmailLink(location.href);},
        completeSignInLink:function(email){
          return window.MIA_AUTH.signInWithEmailLink(email,location.href).then(function(cred){
            try{localStorage.removeItem("mia_email_for_signin");}catch(e){}
            return cred;
          });
        },
        ensureProfile:function(user){
          if(!user||!window.MIA_DB)return Promise.resolve(null);
          var ref=window.MIA_DB.collection("users").doc(user.uid);
          return ref.get().then(function(snap){
            if(snap.exists){window.MIA_PROFILE=snap.data();return window.MIA_PROFILE;}
            var data={email:user.email||"",name:user.displayName||"",role:"customer",createdAt:firebase.firestore.FieldValue.serverTimestamp()};
            return ref.set(data,{merge:true}).then(function(){window.MIA_PROFILE=data;return data;});
          }).catch(function(err){console.warn("Profile unavailable:",err);return null;});
        }
      };

      window.MIA_AUTH.onAuthStateChanged(function(user){
        window.MIA_USER=user||null;
        if(location.pathname.endsWith("/checkout.html")&&!user){location.replace(window.MIA_LOGIN_URL());}
        document.dispatchEvent(new CustomEvent("mia-auth-changed",{detail:{user:window.MIA_USER}}));
        if(first){
          first=false;
          window.MIA_ACTIONS.ensureProfile(user).then(function(){resolve(window.MIA_USER);});
        }else{
          window.MIA_ACTIONS.ensureProfile(user);
        }
        var login=document.querySelector("#miaMemberBar .mia-login");
        if(login){
          login.textContent=user?(user.displayName||user.email||"My account"):"Sign in";
          login.href=user?root()+"account.html":root()+"login.html";
          if(user){login.removeAttribute("data-en");login.removeAttribute("data-zh");}
          else{login.setAttribute("data-en","Sign in");login.setAttribute("data-zh","登录");}
        }
        syncSignOut(user);
      },function(err){if(first){first=false;reject(err);}});
    }).catch(reject);
  });

  /* 结算入口统一拦截：未登录先去登录页 */
  document.addEventListener("click",function(e){
    var target=e.target.closest('a[href*="checkout.html"],#goCheckout');
    if(!target)return;
    e.preventDefault();
    var destination=target.getAttribute("href")||"checkout.html";
    window.MIA_AUTH_READY.then(function(user){
      if(user)location.href=destination;
      else location.href=window.MIA_LOGIN_URL();
    }).catch(function(){alert("Unable to verify your sign-in status. Please refresh and try again.");});
  },true);
})();
