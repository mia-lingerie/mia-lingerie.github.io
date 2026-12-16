/* Public Firebase web configuration for MIA LINGERIE. Do not put service-account keys here. */
(function(){
  "use strict";
  var config={
    apiKey:"AIzaSyC9Gs_nyWic3ImO3BELlCfZao4CyNOeQPw",
    authDomain:"mia-lingerie-store.firebaseapp.com",
    projectId:"mia-lingerie-store",
    storageBucket:"mia-lingerie-store.firebasestorage.app",
    messagingSenderId:"584856840641",
    appId:"1:584856840641:web:26bb72712f8f817635a740",
    measurementId:"G-ET6RQW5YY5"
  };
  function load(src){return new Promise(function(resolve,reject){var s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}
  window.MIA_AUTH_READY=new Promise(function(resolve,reject){
    var base="https://www.gstatic.com/firebasejs/10.14.1/";
    load(base+"firebase-app-compat.js").then(function(){return load(base+"firebase-auth-compat.js");}).then(function(){return load(base+"firebase-firestore-compat.js");}).then(function(){
      if(!firebase.apps.length)firebase.initializeApp(config);
      window.MIA_AUTH=firebase.auth();
      window.MIA_DB=firebase.firestore();
      var first=true;
      window.MIA_AUTH.onAuthStateChanged(function(user){
        window.MIA_USER=user||null;
        if(location.pathname.endsWith("/checkout.html")&&!user){location.replace(window.MIA_LOGIN_URL());}
        document.dispatchEvent(new CustomEvent("mia-auth-changed",{detail:{user:window.MIA_USER}}));
        if(first){first=false;resolve(window.MIA_USER);}
        var login=document.querySelector("#miaMemberBar .mia-login");
        if(login){login.textContent=user?(user.displayName||user.email||"My account"):"Sign in";login.href=user?"account.html":"login.html";}
      },function(err){if(first){first=false;reject(err);}});
    }).catch(reject);
  });
  window.MIA_LOGIN_URL=function(){var root=location.pathname.indexOf("/p/")===0?"../":"";return root+"login.html?next="+encodeURIComponent(location.pathname+location.search);};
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
