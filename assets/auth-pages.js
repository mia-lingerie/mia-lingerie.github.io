(function(){
"use strict";
function msg(id,text,isError){var el=document.getElementById(id);if(el){el.textContent=text;el.style.color=isError?"#a33":"#6b604f";}}
function qs(name){return new URLSearchParams(location.search).get(name)||"";}
window.addEventListener("DOMContentLoaded",function(){
 var form=document.getElementById("miaAuthForm");if(!form)return;
 var mode=form.getAttribute("data-mode"),submit=form.querySelector("button[type=submit]");
 window.MIA_AUTH_READY.then(function(){if(window.MIA_USER&&mode==="login"){location.href=qs("next")||"account.html";}});
 form.addEventListener("submit",function(e){
  e.preventDefault();submit.disabled=true;submit.textContent="PLEASE WAIT...";
  window.MIA_AUTH_READY.then(function(){
   var email=form.elements.email.value.trim(),password=form.elements.password.value;
   if(mode==="register"){
    var name=form.elements.name.value.trim();
    return window.MIA_AUTH.createUserWithEmailAndPassword(email,password).then(function(cred){
     return cred.user.updateProfile({displayName:name}).then(function(){
      return window.MIA_DB.collection("users").doc(cred.user.uid).set({email:email,displayName:name,createdAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
     }).then(function(){location.href="account.html";});
    });
   }
   return window.MIA_AUTH.signInWithEmailAndPassword(email,password).then(function(){location.href=qs("next")||"account.html";});
  }).catch(function(err){
   var messages={"auth/email-already-in-use":"This email is already registered. Please sign in.","auth/invalid-email":"Please enter a valid email address.","auth/weak-password":"Password must contain at least 6 characters.","auth/user-not-found":"No account was found for this email.","auth/wrong-password":"Incorrect email or password.","auth/invalid-credential":"Incorrect email or password.","auth/too-many-requests":"Too many attempts. Please try again later."};
   msg("miaAuthMessage",messages[err.code]||err.message||"Unable to complete this request.",true);
  }).finally(function(){submit.disabled=false;submit.textContent=mode==="register"?"CREATE ACCOUNT":"SIGN IN";});
 });
});
})();