/* 登录 / 注册 / 忘记密码 / 邮箱免密登录（登录链接） */
(function(){
"use strict";
function qs(name){return new URLSearchParams(location.search).get(name)||"";}
function show(id,text,isError){var el=document.getElementById(id);if(el){el.textContent=text;el.style.color=isError?"#a33":"#2e7d32";}}

var MESSAGES={
 "auth/api-key-not-valid.-please-pass-a-valid-api-key.":"Firebase 配置错误：apiKey 无效，请联系管理员更换正确的 apiKey。",
 "auth/invalid-api-key":"Firebase 配置错误：apiKey 无效，请联系管理员。",
 "auth/email-already-in-use":"This email is already registered. Please sign in. · 该邮箱已注册，请直接登录",
 "auth/invalid-email":"Please enter a valid email address. · 邮箱格式不正确",
 "auth/weak-password":"Password must contain at least 6 characters. · 密码至少 6 位",
 "auth/user-not-found":"No account was found for this email. · 该邮箱尚未注册",
 "auth/wrong-password":"Incorrect email or password. · 邮箱或密码不正确",
 "auth/invalid-credential":"Incorrect email or password. · 邮箱或密码不正确",
 "auth/too-many-requests":"Too many attempts. Please try again later. · 尝试过多，请稍后再试",
 "auth/operation-not-allowed":"该登录方式尚未启用。请在 Firebase 控制台 → Authentication → Sign-in method 中开启。",
 "auth/invalid-action-code":"This sign-in link has expired or been used. Please request a new one. · 链接已失效，请重新获取",
 "auth/expired-action-code":"This sign-in link has expired. Please request a new one. · 链接已过期，请重新获取",
 "auth/network-request-failed":"Network error. Please check your connection. · 网络异常"
};
function errText(err){return MESSAGES[err&&err.code]||(err&&err.message)||"Unable to complete this request.";}

/* 从邮箱登录链接进入时：自动完成登录 */
function completeEmailLink(){
 if(!window.MIA_ACTIONS||!window.MIA_ACTIONS.isSignInLink())return Promise.resolve(false);
 var stored="";try{stored=localStorage.getItem("mia_email_for_signin")||"";}catch(e){}
 var email=stored;
 if(!email){
  email=window.prompt("Please enter your email to confirm sign-in\n请输入您的邮箱以完成登录");
  if(!email)return Promise.resolve(true);
 }
 show("miaAuthMessage","Completing sign-in… 正在登录…",false);
 return window.MIA_ACTIONS.completeSignInLink(email.trim()).then(function(){
  show("miaAuthMessage","Signed in. Redirecting… 登录成功，正在跳转…",false);
  setTimeout(function(){location.href=qs("next")||"account.html";},700);
 }).catch(function(err){show("miaAuthMessage",errText(err),true);});
 return Promise.resolve(true);
}

function bind(form){
 var mode=form.getAttribute("data-mia-auth");
 var submit=form.querySelector("button[type=submit]");
 var label=submit?submit.textContent:"";
 form.addEventListener("submit",function(e){
  e.preventDefault();
  var email=form.elements.email?form.elements.email.value.trim():"";
  var password=form.elements.password?form.elements.password.value:"";
  if(submit){submit.disabled=true;submit.textContent="PLEASE WAIT...";}
  show("miaAuthMessage","",false);
  window.MIA_AUTH_READY.then(function(){
   if(mode==="register"){
    var name=form.elements.name?form.elements.name.value.trim():"";
    return window.MIA_AUTH.createUserWithEmailAndPassword(email,password).then(function(cred){
     return cred.user.updateProfile({displayName:name}).then(function(){location.href="account.html";});
    });
   }
   if(mode==="login"){
    return window.MIA_AUTH.signInWithEmailAndPassword(email,password).then(function(){location.href=qs("next")||"account.html";});
   }
   if(mode==="reset"){
    return window.MIA_ACTIONS.sendPasswordReset(email).then(function(){
     show("miaAuthMessage","Password reset email sent. Please check your inbox (and spam folder). · 重置邮件已发送，请查收邮箱（含垃圾邮件箱）",false);
     form.reset();
    });
   }
   if(mode==="link"){
    return window.MIA_ACTIONS.sendSignInLink(email).then(function(){
     show("miaAuthMessage","Sign-in link sent. Please open the email and click the link to sign in. · 登录链接已发送，请打开邮件点击链接完成登录",false);
     form.reset();
    });
   }
  }).catch(function(err){
   show("miaAuthMessage",errText(err),true);
  }).finally(function(){
   if(submit){submit.disabled=false;submit.textContent=label;}
  });
 });
}

window.addEventListener("DOMContentLoaded",function(){
 var forms=document.querySelectorAll("form[data-mia-auth]");
 for(var i=0;i<forms.length;i++)bind(forms[i]);

 /* 切换登录方式 */
 var tabs=document.querySelectorAll("[data-mia-tab]");
 var panels=document.querySelectorAll("[data-mia-panel]");
 function activate(name){
  for(var i=0;i<tabs.length;i++)tabs[i].classList.toggle("on",tabs[i].getAttribute("data-mia-tab")===name);
  for(var j=0;j<panels.length;j++)panels[j].hidden=panels[j].getAttribute("data-mia-panel")!==name;
  show("miaAuthMessage","",false);
 }
 for(var k=0;k<tabs.length;k++){
  (function(tab){tab.addEventListener("click",function(){activate(tab.getAttribute("data-mia-tab"));});})(tabs[k]);
 }

 window.MIA_AUTH_READY.then(function(){
  return completeEmailLink();
 }).then(function(handled){
  if(handled)return;
  var mode=document.body.getAttribute("data-mia-page");
  if(window.MIA_USER&&mode==="login"){location.href=qs("next")||"account.html";}
 });
});
})();
