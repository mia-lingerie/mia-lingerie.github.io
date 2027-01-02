/* MIA LINGERIE 官网埋点：访问统计 + 询盘留资回传
 *
 * 装法：把本文件放到网站 assets/ 目录，然后在 assets/member-nav.js 末尾加一行
 *   (function(){var s=document.createElement("script");s.src=root+"assets/mia-track.js";s.async=true;document.head.appendChild(s)})();
 * member-nav.js 是全站公共脚本（首页 + 400 多个商品页都引入），改一处即全站生效。
 *
 * 设计要点：
 *  - 绝不阻塞页面：所有请求异步，失败静默（统计不能影响客人看货）。
 *  - 不收集 IP、不写 Cookie，只用 localStorage 存一个随机访客号。
 *  - 留资表单保留原有 Google 表单提交，这里只是"顺便"再发一份到平台数据库。
 */
(function () {
  'use strict'
  if (window.__MIA_TRACK__) return
  window.__MIA_TRACK__ = true

  var VISITOR_API = 'https://mia-ai-business-os-test.onrender.com/api/v1/website/track'
  var LEAD_API = 'https://mia-ai-business-os-test.onrender.com/api/v1/website/leads'

  var VID = 'mia_vid_v1'
  var GEO = 'mia_geo_v1'
  var GEO_TTL = 7 * 24 * 3600 * 1000 // 城市缓存 7 天，避免每次打开都查接口

  // 抓取/预取/无头浏览器一律不记，否则数字会被自己人刷高
  if (/bot|crawl|spider|slurp|headless|preview|facebookexternalhit|whatsapp|telegram|slackbot/i.test(navigator.userAgent || '')) return
  // 尊重访客的"请勿跟踪"设置
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return

  function ls(k) { try { return localStorage.getItem(k) } catch (e) { return null } }
  function lsSet(k, v) { try { localStorage.setItem(k, v) } catch (e) {} }

  function submissionId() {
    try {
      if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
    } catch (e) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16)
    })
  }

  function visitorId() {
    var v = ls(VID)
    if (v && v.length >= 8) return v
    v = ''
    try {
      var a = new Uint8Array(16)
      crypto.getRandomValues(a)
      for (var i = 0; i < a.length; i++) v += ('0' + a[i].toString(16)).slice(-2)
    } catch (e) {
      v = String(Date.now()) + String(Math.random()).slice(2)
    }
    lsSet(VID, v)
    return v
  }

  function post(table, row) {
    try {
      // 通过 Render 后端接收；Supabase 服务密钥只保存在服务器端。
      // 失败一律静默：统计和留资同步不能阻塞客人看货
      var target = table === 'site_visits' ? VISITOR_API : LEAD_API
      return fetch(target, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(row),
        keepalive: true,
      }).catch(function () {})
    } catch (e) {}
  }

  /* ---------- 访客城市：先查缓存，没有再问定位接口 ---------- */
  var geoCache = null
  try { geoCache = JSON.parse(ls(GEO) || 'null') } catch (e) {}

  function withGeo(fn) {
    if (geoCache && geoCache.t && Date.now() - geoCache.t < GEO_TTL) { fn(geoCache); return }
    // BigDataCloud 客户端定位：免 key、按来访 IP 判断城市，不返回 IP 本身
    fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en')
      .then(function (r) { return r.json() })
      .then(function (d) {
        var g = {
          t: Date.now(),
          city: d.city || d.locality || '',
          region: d.principalSubdivision || '',
          country: d.countryName || '',
          cc: d.countryCode || '',
        }
        geoCache = g
        lsSet(GEO, JSON.stringify(g))
        fn(g)
      })
      .catch(function () { fn({ city: '', region: '', country: '', cc: '' }) })
  }

  /* ---------- 访问记录：每次打开页面一条 ---------- */
  function trackVisit() {
    var page = location.href
    if (page.length > 1200) page = page.slice(0, 1200)
    var ref = document.referrer || ''
    // 自己站内跳转不算来源
    if (ref && ref.indexOf(location.hostname) !== -1) ref = ''
    if (ref.length > 300) ref = ref.slice(0, 300)
    var ua = (navigator.userAgent || '').slice(0, 300)

    withGeo(function (g) {
      post('site_visits', {
        visitor_id: visitorId(),
        event_type: 'page_view',
        page_url: page,
        page_title: (document.title || '').slice(0, 300),
        referrer: ref || null,
        city: g.city || null,
        region: g.region || null,
        country: g.country || null,
        country_code: g.cc || null,
        language: (navigator.language || '').slice(0, 20) || null,
        user_agent: ua || null,
        device_type: /mobile|android|iphone|ipad/i.test(ua) ? 'mobile' : 'desktop',
        browser: (ua || '').toLowerCase().indexOf('edg/') !== -1 ? 'Edge' : (ua || '').toLowerCase().indexOf('firefox/') !== -1 ? 'Firefox' : (ua || '').toLowerCase().indexOf('chrome/') !== -1 ? 'Chrome' : (ua || '').toLowerCase().indexOf('safari/') !== -1 ? 'Safari' : 'Other',
      })
    })
  }

  /* ---------- 询盘留资：原表单照常提交，这里并行再发一份 ---------- */
  function val(form, name) {
    var el = form.elements[name]
    if (!el) return ''
    return String(el.value || '').trim()
  }

  function hookLeadForm() {
    var form = document.getElementById('leadForm')
    if (!form || form.__miaTracked) return
    form.__miaTracked = true

    form.addEventListener('submit', function () {
      // 蜜罐字段被填 = 机器人，直接不记
      if (val(form, 'website')) return
      // 必须勾选同意才记
      if (form.elements.consent && !form.elements.consent.checked) return
      // 三种联系方式至少留一个（与页面现有校验一致）
      if (!val(form, 'phone') && !val(form, 'whatsapp') && !val(form, 'email')) return

      var row = {
        submission_id: submissionId(),
        name: val(form, 'name') || null,
        country: val(form, 'country') || null,
        phone: val(form, 'phone') || null,
        whatsapp: val(form, 'whatsapp') || null,
        email: val(form, 'email') || null,
        interest: val(form, 'interest') || null,
        message: (val(form, 'message') || '').slice(0, 4000) || null,
        source_page: (location.pathname + location.search).slice(0, 300),
        visitor_id: visitorId(),
      }

      withGeo(function (g) {
        row.city = g.city || null
        row.country_code = g.cc || null
        post('site_leads', row)
      })
    }, true)
  }

  /* 结算页不再走留资通道：订单由 checkout.html 直接同步到「电商管理」，
     重复写进询盘留资只会让同一笔生意在平台里出现两次。 */

  function trackLinkClicks() {
    document.addEventListener('click', function (event) {
      var anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null
      if (!anchor) return
      var href = anchor.href || ''
      if (href.indexOf('http://') !== 0 && href.indexOf('https://') !== 0) return
      var g = geoCache || {}
      post('site_visits', {
        visitor_id: visitorId(), event_type: 'link_click', page_url: location.href.slice(0, 1200),
        page_title: (document.title || '').slice(0, 300), click_url: href.slice(0, 1200),
        click_text: (anchor.innerText || anchor.getAttribute('aria-label') || '').trim().slice(0, 240) || null,
        city: g.city || null, region: g.region || null, country: g.country || null,
        country_code: g.cc || null, language: (navigator.language || '').slice(0, 20) || null,
        user_agent: (navigator.userAgent || '').slice(0, 400) || null,
        device_type: /mobile|android|iphone|ipad/i.test(navigator.userAgent || '') ? 'mobile' : 'desktop',
        browser: (navigator.userAgent || '').toLowerCase().indexOf('edg/') !== -1 ? 'Edge' : (navigator.userAgent || '').toLowerCase().indexOf('firefox/') !== -1 ? 'Firefox' : (navigator.userAgent || '').toLowerCase().indexOf('chrome/') !== -1 ? 'Chrome' : (navigator.userAgent || '').toLowerCase().indexOf('safari/') !== -1 ? 'Safari' : 'Other',
      })
    }, true)
  }

  function boot() {
    trackVisit()
    trackLinkClicks()
    hookLeadForm()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
