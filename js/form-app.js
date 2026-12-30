// 신청서(06 Apply.html — 구글 화면 두 겹 안) ↔ 이 페이지: 앱 모드 + 문자 자동 입력. /contact, /register가 같이 쓴다(하나 고치면 둘 다).
// 앱 모드 = 폰(≤760px)에서 신청서가 화면 전체를 덮고 이 페이지 스크롤을 잠근다(body.form-app — 모양 CSS는 각 페이지 style).
//   on       = 06 수정 찾기 화면(그대로 켬, 2026-10-10)
//   on+keep  = 06 인증 시트(2026-11-28 S2/S3): 켜기 전에 보던 자리(신청서 맨 위가 화면 위로 얼마나 올라가 있나)를 재서 {tfParent:1, appy}로 돌려줌
//              → 신청서가 제 안에서 그만큼 내림 = 시트를 키보드 위에 붙이면서 뒤 신청서는 안 튐. appy를 먼저 보내고 고정한다(신청서가 다음 그림 전에 내리게)
//   off+y    = 인증 시트 닫힘: y = 신청서가 제 안에서 내린 만큼 → 이 페이지를 그 자리로(고정을 풀면 신청서가 제 높이로 돌아가 안 스크롤이 0이 되므로)
//   off      = 다른 화면(그대로 끔)
// 문자 자동 입력(WebOTP) = 안드로이드 크롬, 삼성 인터넷. 인증 시트가 열리면 기다리고, 문자가 오면 아래 「허용」 한 번 → {tfParent:1, otp} → 신청서가 6칸을 채운다.
//   기다리기 시작 = on+keep, 또는 단계 기록 otp_open, otp_resend(수정 찾기 인증 시트는 앱 모드 메시지가 없다 — 화면이 이미 앱 모드). 그만 = off
//   짝 = 06 문자 끝 줄 「@think-factory.kr #번호」(06 문자인증.js) — 이 페이지 주소가 바뀌면 둘 다. 아이폰은 이 길이 없다(키보드 위 「메시지에서」)
window.tfFormApp = function (f) {
  var ac = null, win = null;
  function ours(src) { try { return !!src && src.top === window; } catch (e) { return false; } }   // 이 페이지 iframe 안쪽 칸만(남의 googleusercontent 창이 팝업으로 열어 6자리를 받아 가지 못하게 — 별도 리뷰 11-28 #8)
  function phone() { return !!(window.matchMedia && window.matchMedia('(max-width:760px)').matches); }
  function stop() { if (ac) { try { ac.abort(); } catch (e) {} ac = null; } }
  function listen(src) {
    if (!ours(src)) return;
    win = src;
    if (ac || !('OTPCredential' in window) || !navigator.credentials || typeof AbortController !== 'function') return;
    var a = ac = new AbortController();
    navigator.credentials.get({ otp: { transport: ['sms'] }, signal: a.signal }).then(function (c) {
      if (ac !== a) return; ac = null;
      var v = String(c && c.code || '').replace(/\D/g, '').slice(0, 6);
      if (v.length === 6 && win) { try { win.postMessage({ tfParent: 1, otp: v }, '*'); } catch (e) {} }
    }).catch(function () { if (ac === a) ac = null; });
  }
  function jump(top) {   // site.css html{scroll-behavior:smooth} — 되돌리기는 한 번에(미끄러지면 신청서가 움직여 보인다)
    var de = document.documentElement, sb = de.style.scrollBehavior;
    de.style.scrollBehavior = 'auto'; window.scrollTo(0, Math.max(0, top)); de.style.scrollBehavior = sb;
  }
  // 키보드가 화면을 안 줄이는 폰(아이폰 사파리 27.2까지는 interactive-widget을 모른다, 2026-12-30): 폼 칸을 보이는 화면에 맞춘다 → 폼 안에서는 화면이 줄어든 폰과 똑같아 시트와 버튼이 키보드 위에 붙는다.
  // 화면이 같이 줄어드는 폰(안드로이드)과 확대 중에는 값을 비워 그대로. 비율로 판정(기기 숫자 없음). CSS 는 각 페이지 .apply-frame 의 --ft, --fh
  var vv = window.visualViewport;
  // 시트가 떠 있나 = 신청서 안 어두운 막(.sheet-dim.on). 떠 있으면 body.form-sheet → 신청서 칸 밖(키보드 위 틈, 상태 줄 자리)도 같은 어두운 색(각 페이지 style)
  function dim() { try { return f.contentDocument.querySelector('.sheet-dim.on') ? 1 : 0; } catch (e) { return 0; } }
  var mo = null;
  function watch() { if (mo || !window.MutationObserver) return; try { var d = f.contentDocument.querySelector('.sheet-dim'); if (!d) return; mo = new MutationObserver(fit); mo.observe(d, { attributes: true, attributeFilter: ['class'] }); } catch (e) {} }
  function fit() {
    document.body.classList.toggle('form-sheet', document.body.classList.contains('form-app') && !!dim());
    if (!vv) return;
    var s = document.documentElement.style, h = window.innerHeight, on = document.body.classList.contains('form-app') && vv.scale < 1.01 && (h - vv.height) / h > .15;
    if (on) { s.setProperty('--ft', Math.round(vv.offsetTop) + 'px'); s.setProperty('--fh', Math.round(vv.height) + 'px'); } else { s.removeProperty('--ft'); s.removeProperty('--fh'); }
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  return {
    appmode: function (d, src) {
      var was = document.body.classList.contains('form-app'), y0 = 0;
      if (d.on) {
        if (d.keep && ours(src)) {
          if (!was && phone()) { y0 = Math.max(0, Math.round(-f.getBoundingClientRect().top)); try { src.postMessage({ tfParent: 1, appy: y0 }, '*'); } catch (e) {} }
          listen(src);
        }
        document.body.classList.add('form-app'); watch(); fit();
        // 같은 도메인 신청서(12-24부터) = 메시지가 닿기 전에 맨 위가 한 번 그려진다 → 그 자리에서 바로 내린다. 구글 창(다른 도메인)이면 막혀서 조용히 지나감(메시지 길 그대로)
        if (y0 > 0) { try { void f.offsetHeight; void src.document.documentElement.scrollHeight; src.scrollTo(0, y0); } catch (e) {} }
      } else {
        stop();
        document.body.classList.remove('form-app'); fit();
        if (was && typeof d.y === 'number' && phone()) jump(f.getBoundingClientRect().top + window.pageYOffset + d.y);
      }
    },
    step: function (id, src) { if (id === 'otp_open' || id === 'otp_resend') listen(src); }
  };
};
