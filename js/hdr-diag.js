// 헤더 출렁임 실기기 진단(2026-11-29) — 주소에 ?hdr=1을 붙였을 때만 페이지의 한 줄 로더가 이 파일을 부른다(일반 방문자는 받지 않는다). 짝 = js/kbd-diag.js, js/nav-diag.js(같은 틀).
// 왜: 유성 갤럭시 크롬 「/contact에서 조금 내리면 헤더가 나왔다가, 주소창이 올라가며 헤더도 올라가 사라지고, 다시 내려온다 + 우하단 카톡, 인스타, 네이버도 보였다 사라졌다 다시」.
//     헤드리스 크롬은 주소창 접힘을 재현 못 한다(setViewport는 레이아웃 뷰포트까지 바꿔 다른 일이 된다) → 폰 화면에 사건 순서를 ms로 띄워 캡처 1장으로 가른다.
// 가르는 갈래: ① 주소창 접힘 → 폼 높이 메시지 → 자주 묻는 질문이 화면 밖으로 → faq-visible 꺼짐 → 다시 켜짐 ② 높이 메시지 없이 옵저버만 뒤집힘(뿌리 크기만 바뀜)
//     ③ faq-visible은 그대로인데 헤더 자리만 움직임(고정 위치, 주소창 애니메이션) ④ 아무것도 안 찍힘(재현 안 됨 — 맨 위 줄 브라우저로 다음 갈래).
// 읽기 전용. 왼쪽 가운데 단추 둘(「처음부터」 = 기록 비움, 「복사 N줄」 = 전부 클립보드) — 헤더 = 위, 떠 있는 버튼 = 오른쪽 아래를 가리지 않게.
(function () {
  var f = document.querySelector('.apply-frame');
  var faq = document.querySelector('.faqsec');
  var nav = document.querySelector('.nav');
  // 화면엔 작은 단추 둘만(줄이 빨리 흘러 캡처가 안 됐다 — 유성 11-29 「복사해서 네게 줄 수 있게」). 기록은 전부 모았다가 「복사」로 한 번에 클립보드
  var bar = document.createElement('div');
  bar.id = 'tfHdrDiag';
  bar.style.cssText = 'position:fixed;left:6px;top:40%;z-index:2147483647;display:flex;flex-direction:column;gap:6px;font:600 13px/1.2 -apple-system,sans-serif';
  function mkBtn(t) { var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'padding:9px 11px;border-radius:10px;border:1px solid #c9c39a;background:rgba(255,255,224,.95);color:#111;font:inherit'; bar.appendChild(b); return b; }
  var bCopy = mkBtn('복사 0줄'), bReset = mkBtn('처음부터');
  document.documentElement.appendChild(bar);
  var t0 = performance.now(), lines = [], step = '-', MAX = 800;
  function ms() { return Math.round(performance.now() - t0); }
  function ua() {
    var u = navigator.userAgent, m, p = [];
    if ((m = u.match(/SamsungBrowser\/[\d.]+/))) p.push(m[0]);
    if ((m = u.match(/Chrome\/(\d+)/))) p.push('Chrome' + m[1]);
    if (/; wv\)/.test(u)) p.push('웹뷰');
    if (/KAKAOTALK/i.test(u)) p.push('카톡');
    if (/NAVER/i.test(u)) p.push('네이버앱');
    if ((m = u.match(/Android [\d.]+/))) p.push(m[0]);
    if (/iPhone|iPad/.test(u)) p.push('iOS');
    return p.join(' ') || u.slice(0, 50);
  }
  function vvh() { return window.visualViewport ? Math.round(window.visualViewport.height) : -1; }
  // 진단 자기 100svh 자 + 페이지 고침(contact.html svhPx 자) 있나 — 11-29 2차: 고친 뒤에도 같은 기록이 와서 옛 페이지(캐시)인지 svh가 폰에서 다른지 가르려고
  var myProbe = document.createElement('div'); myProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; document.documentElement.appendChild(myProbe);
  function svh() { return Math.round(myProbe.getBoundingClientRect().height); }
  function fixOn() { return /svhPx/.test([].map.call(document.scripts, function (x) { return x.textContent; }).join('')) ? 'O' : 'X'; }
  function geo() { return 'sy' + Math.round(window.scrollY) + ' vv' + vvh() + ' ih' + window.innerHeight + ' ch' + document.documentElement.clientHeight + ' svh' + svh(); }
  function head() { return '[hdr 진단] ' + ua() + ' 폭' + window.innerWidth + ' dpr' + window.devicePixelRatio + ' 화면 ' + step + ' faq ' + (document.body.classList.contains('faq-visible') ? 'ON' : 'off') + ' 고침' + fixOn() + ' 폼칸' + (f ? Math.round(f.getBoundingClientRect().height) : '-'); }
  function render() { bCopy.textContent = '복사 ' + lines.length + '줄'; }
  function push(s) { lines.push(s); if (lines.length > MAX) lines.shift(); render(); }
  function note(s) { push(ms() + ' ' + s); watchNav(); }
  function copyText(t) {
    function old() { var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok; }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, old);
    return Promise.resolve(old());
  }
  bCopy.addEventListener('click', function () {
    copyText(head() + '\n' + lines.join('\n')).then(function (ok) { bCopy.textContent = ok ? '복사됨 ' + lines.length + '줄' : '복사 안 됨'; setTimeout(render, 1500); });
  });
  bReset.addEventListener('click', function () { t0 = performance.now(); lines = []; note('처음부터 | ' + geo()); });

  // 1) body 클래스 뒤집힘(faq-visible = 헤더, 카톡/인스타/네이버를 켜는 스위치)
  var had = {};
  ['faq-visible', 'form-app', 'kb-open'].forEach(function (c) { had[c] = document.body.classList.contains(c); });
  new MutationObserver(function () {
    Object.keys(had).forEach(function (c) {
      var on = document.body.classList.contains(c);
      if (on !== had[c]) { had[c] = on; note('■ ' + c + (on ? ' 켜짐' : ' 꺼짐') + ' | ' + geo()); }
    });
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // 2) 페이지 옵저버와 같은 조건의 쌍둥이 옵저버(contact.html 리모콘 블록과 같은 rootMargin)
  if (faq && window.IntersectionObserver) {
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1], rb = e.rootBounds;
      note('IO ' + (e.isIntersecting ? '보임' : '안보임') + ' faq위' + Math.round(e.boundingClientRect.top) + ' 뿌리높이' + (rb ? Math.round(rb.height) : '?') + ' | ' + geo());
    }, { threshold: 0, rootMargin: '0px 0px -60px 0px' }).observe(faq);
  }

  // 3) 화면 크기 바뀜(주소창 접힘/펴짐, 키보드) — 같은 값 되풀이는 건너뜀. 폰에선 vv 높이가 그대로 폼에 vh로 간다(contact.html vpH, 모바일 nav 0)
  var lastG = '';
  function onResize(src) { var g = geo(); if (g === lastG) return; lastG = g; note('크기(' + src + ') ' + g); }
  window.addEventListener('resize', function () { onResize('창'); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { onResize('vv'); });

  // 4) 폼 → 페이지 메시지: 높이(iframe 키 바뀜), 화면 단계
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.tfApply !== 1) return;
    if (d.type === 'height' && d.height) note('폼높이 ' + (f ? Math.round(f.getBoundingClientRect().height) : '?') + '→' + d.height + ' | ' + geo());
    else if (d.type === 'step' && typeof d.id === 'string') { step = d.id.slice(0, 24); note('단계 ' + step); }
  });

  // 5) 헤더 실제 자리 — 사건 뒤 1.2초 동안 매 프레임 재서, 움직였으면 처음→끝과 걸린 시간 한 줄
  var navEnd = 0, navFrom = null, navLast = null, navMoveAt = 0, navLastAt = 0, raf = 0;
  function navTop() { return nav ? Math.round(nav.getBoundingClientRect().top) : 0; }
  function watchNav() { navEnd = performance.now() + 1200; if (!raf) { navFrom = navLast = navTop(); navMoveAt = 0; raf = requestAnimationFrame(tick); } }
  function tick() {
    var v = navTop(), now = performance.now();
    if (v !== navLast) { if (!navMoveAt) navMoveAt = now; navLast = v; navLastAt = now; navEnd = Math.max(navEnd, now + 300); }
    if (now < navEnd) { raf = requestAnimationFrame(tick); return; }
    raf = 0;
    if (navFrom !== navLast) { push(Math.round(navMoveAt - t0) + ' ▲ 헤더 위 ' + navFrom + '→' + navLast + ' (' + Math.round(navLastAt - navMoveAt) + 'ms)'); }
  }
  // 손가락 스크롤 시작/끝도 찍는다(주소창이 언제 움직였는지 스크롤과 맞대려고)
  var scT = 0, scOn = false;
  window.addEventListener('scroll', function () {
    if (!scOn) { scOn = true; note('스크롤 시작 | ' + geo()); }
    clearTimeout(scT); scT = setTimeout(function () { scOn = false; note('스크롤 멈춤 | ' + geo()); }, 180);
  }, { passive: true });
  render();
})();
