/* 홈페이지 문의 창 — 창 본체(「문의하기」를 누를 때 받는 쪽, 문자 링크 페이지 /c/도 이 파일)
 * 서버 = 26_문의알리미(doPost text/plain JSON): v_mode · v_send · v_phone · v_poll · v_load · v_job
 * 디자인 = 생각공작소 prototype/문의창_디자인5차_프리뷰.html 실값 · 원칙 = docs/1 §4.18 채팅 · §4.16 동의 · §4.9 제출 게이트 · §4.11 뒤로 · §5.3 누름
 * 지키는 것(사전 계획 2026-10-10, prototype/26_홈페이지문의창_1d_사전계획_프리뷰.html):
 *   - 대화 내용은 방문 통계에 안 남는다 → 창 맨 바깥에 data-clarity-mask(10-21 처리방침 정리로 약속 문장은 빠졌지만 학부모 대화가 녹화에 안 남게 그대로 둔다)
 *   - 응답을 못 받은 쓰기는 다시 보내지 않는다 → 작업 번호(cid)로 결과만 묻기(22 추천서 BAD_REPLY 실사고의 처방)
 *   - 창이 열려 있고 화면이 보일 때만 묻는다(3초 → 2분 조용하면 10초 → 15분이면 멈춤). GAS 동시 실행 30개는 계정 전체가 나눠 쓴다
 *   - 글은 글자로만 넣고, 행정 답장 속 웹 주소만 링크로(전화번호는 링크 아님 — 유성 10-08)
 *   - PC에서 홈, 서비스, 이야기 페이지의 휠과 방향키 가로채기가 창 안까지 오지 않게
 *   - 행정이 거둔 답장(10-12 26 s_recall)은 흔적 없이 사라진다(유성 「거둔 답장이라고 남기지 말것. 아예 없어지게」): 묻기에 rv(아는 거둔 줄 수)를 싣고,
 *     서버가 rc(거둔 줄 번호 목록)를 주면 이미 그린 줄도 지운다. upto = 방 마지막 줄 번호(거둔 줄이 끝이면 그 번호까지 받은 것으로)
 *   - 관리자가 고친 답장(10-23 26 s_edit)은 「수정됨」 없이 글만 바뀐다(유성 「수정됨 이라는 표시는 넣지 않을것」): 묻기에 ev(아는 고침 표)를 싣고,
 *     표가 다르면 서버가 ev(새 표) + ed(최근 줄 중 고친 줄 {seq, text})를 준다. 열기(v_load)도 ev를 준다
 */
(function () {
  'use strict';
  if (window.tfInqPane) return;
  var CONSENT_VER = '2026-10-08';               // 26 INQ_CONSENT_VER와 같아야 첫 줄이 들어간다
  var TEL = '032-277-2007';
  var T_LIVE = 3000, T_SLOW = 10000, SLOW_AFTER = 120000, STOP_AFTER = 900000;
  var MAX_LEN = 1000;
  var GAS = '', DEMO = false, PAGE = false, SRC = '';   // SRC = 첫 문의가 어디서 왔나(대화 탭 출처 칸) — 페이지 모드는 'c'(문자 링크), /ask는 '/ask'(10-18)

  // ── 작은 도구 ──
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function K(n) { return DEMO ? n + '_demo' : n; }   // 연습 화면은 다른 칸에 — 실제 대화 열쇠·동의를 안 건드린다
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function $(s) { return R.querySelector(s); }
  function ev(n) { if (DEMO) return; try { if (window.clarity) window.clarity('event', n); } catch (e) {} }   // 내용은 안 싣는다(이름만), 연습 화면은 0
  function shk(e) { e.classList.remove('ti-shk'); void e.offsetWidth; e.classList.add('ti-shk'); }
  function fmtPh(v) { v = String(v).replace(/\D/g, '').slice(0, 11); if (v.length < 4) return v; if (v.length < 8) return v.slice(0, 3) + '-' + v.slice(3); return v.slice(0, 3) + '-' + v.slice(3, 7) + '-' + v.slice(7); }
  function cid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
  var coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  var mqPhone = window.matchMedia ? matchMedia('(max-width:760px)') : { matches: true };

  // 시간 표시 = 이용자 언어(§2.1-8): 「오후 2:03」, 날 구분 「오늘」 「어제」, 그저께부터 「2026년 10월 15일 목요일」(유성 10-18 — 받은함 날짜 줄 B와 같은 선)
  function kst(iso) { var d = iso ? new Date(iso) : new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 60000); }
  function hm(iso) { var d = kst(iso), h = d.getHours(), m = d.getMinutes(); return (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m; }
  function dayKey(iso) { var d = kst(iso); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dayLabel(iso) {
    var k = dayKey(iso), t = dayKey(), y = kst(new Date(Date.now() - 86400000).toISOString()), yk = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    if (k === t) return '오늘'; if (k === yk) return '어제'; var d = kst(iso); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + '일월화수목금토'.charAt(d.getDay()) + '요일';
  }

  // 웹 주소만 링크로(글자로 넣은 뒤 주소 조각만 a로) — 메일 주소 안의 도메인은 건드리지 않는다
  //   맨 주소 끝 .io = think-fact0ry.github.io(유성 10-29 「깃헙 주소도 마찬가지」). 받은함(attend inbox/index.html URL_RE)도 같은 모양
  var URL_RE = /(^|[^@\w.\-\/])((?:https?:\/\/|www\.)[!#-&*-;=?-~]+|[a-z0-9][a-z0-9\-]*(?:\.[a-z0-9\-]+)*\.(?:kr|com|net|org|io)(?![a-z0-9\-])(?:\/[!#-&*-;=?-~]*)?)/gi;
  function linkify(node, text) {
    var last = 0, m; URL_RE.lastIndex = 0;
    while ((m = URL_RE.exec(text))) {
      var start = m.index + m[1].length, url = m[2];
      var trail = (url.match(/[.,!?)\]」』]+$/) || [''])[0]; url = url.slice(0, url.length - trail.length);
      if (!url) continue;
      node.appendChild(document.createTextNode(text.slice(last, start)));
      var a = document.createElement('a'); a.textContent = url;
      a.href = /^https?:\/\//i.test(url) ? url : 'https://' + url.replace(/^\/+/, '');
      a.target = '_blank'; a.rel = 'noopener noreferrer';
      node.appendChild(a); last = start + url.length;
    }
    node.appendChild(document.createTextNode(text.slice(last)));
  }

  // ── 서버 부르기(22 rec run()과 같은 결) ──
  //   읽기 = 4초 안에 안 오면 같은 요청을 하나 더(먼저 온 것). 구글이 JSON 대신 HTML을 줄 때가 있다(BAD_REPLY = 일시적)
  //   쓰기 = 한 번만. 응답을 못 받으면 v_job으로 결과를 묻는다
  //   모든 요청에 시한(11-18 감사 F-05): 시한 없는 대기 하나가 묻기를 영영 멈춘다(근태 알약 07-31 사고 — attend REQ_TIMEOUT_MS와 같은 15초, 첨부 받기만 2분).
  //   시한이 지나면 이 약속이 직접 TIMEOUT으로 끝난다(AbortController가 없는 브라우저, 본문 읽기에서 매달림까지) = 일시 오류
  var REQ_MS = 15000, FILE_MS = 120000;
  function once(body, ms) {
    if (DEMO) return fake(body);
    return new Promise(function (res, rej) {
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, opt = { method: 'POST', body: JSON.stringify(body) };
      if (ctl) opt.signal = ctl.signal;
      var tm = setTimeout(function () { rej(new Error('TIMEOUT')); if (ctl) ctl.abort(); }, ms || REQ_MS);
      fetch(GAS, opt)
        .then(function (r) { return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (x) { throw new Error('BAD_REPLY'); } })
        .then(function (d) { clearTimeout(tm); res(d); }, function (x) { clearTimeout(tm); rej(x); });
    });
  }
  function transient(x) { var m = String(x && x.message); return x instanceof TypeError || m === 'BAD_REPLY' || m === 'TIMEOUT'; }
  function read(body, hedgeMs, ms) {   // hedgeMs = 두 번째 요청까지 기다릴 시간(기본 4초 — 첨부처럼 큰 응답은 길게 줘서 같은 파일을 두 번 받지 않게) · ms = 요청마다 시한(기본 15초)
    return new Promise(function (res, rej) {
      var started = 0, inflight = 0, done = false, timer = 0;
      var go = function () {
        started++; inflight++;
        once(body, ms).then(function (d) { inflight--; if (done) return; done = true; clearTimeout(timer); res(d); },
          function (x) {
            inflight--; if (done) return;
            if (!transient(x)) { done = true; clearTimeout(timer); return rej(x); }
            if (started < 2) { clearTimeout(timer); return go(); }
            if (!inflight) { done = true; rej(x); }
          });
      };
      go();
      timer = setTimeout(function () { if (!done && started < 2) go(); }, hedgeMs || 4000);
    });
  }
  // 먼저 보낸 첫 읽기(10-18 — /ask, 문자 링크 /c/ 페이지는 창 코드를 받는 동안 같은 요청을 먼저 보낸다, open({ pre })).
  //   같은 요청이면 그 답을 쓴다. 그 답이 없으면(null = 구글 HTML·끊김) 보통 읽기로, 보낸 지 4초가 지나도 안 오면 보통 읽기를 하나 더(먼저 온 것)
  var PRE = null;
  function first(body) {
    var pre = PRE; PRE = null;
    if (!pre || pre.id !== body.action + '|' + (body.key || '')) return read(body);
    return new Promise(function (res, rej) {
      var settled = false, preDone = false, alt = null, altErr = null, t = 0;
      var win = function (r) { if (settled) return; settled = true; clearTimeout(t); res(r); };
      var lose = function () { if (!settled && preDone && altErr) { settled = true; rej(altErr); } };   // 둘 다 못 받았을 때만 실패
      var other = function () { if (!alt) alt = read(body).then(win, function (x) { altErr = x; lose(); }); };
      t = setTimeout(other, Math.max(0, 4000 - (Date.now() - pre.at)));
      setTimeout(function () { if (!preDone) { preDone = true; other(); lose(); } }, Math.max(0, REQ_MS - (Date.now() - pre.at)));   // 먼저 보낸 요청(페이지가 따로 만든 fetch)이 매달려도 시한 = 못 받은 것으로(감사 F-05 — 전엔 뼈대가 영영 남았다)
      Promise.resolve(pre.p).then(function (r) { preDone = true; if (r) win(r); else { other(); lose(); } }, function () { preDone = true; other(); lose(); });
    });
  }

  // ── 상태 ──
  var R = null, P, TH, TA;
  var S = { open: false, key: '', mode: '', read: 0, lastSeq: 0, rv: 0, ev: '', hasPhone: false, more: false, loaded: '', sentFresh: false, noteMode: '', phonePending: '', saidMail: false };
  var known = {};          // 화면에 그린 줄 번호
  var queue = [], sending = null;
  var pollT = 0, polling = false, lastChange = Date.now();

  // 동의 = 저장소 + 이 창 안 기억(11-18 감사 F-02 — 저장이 막힌 브라우저는 동의 시트가 계속 다시 떠서 첫 문의를 못 보냈다. 방 열쇠 S.key와 같은 결).
  //   칸 이름(K)별로 따로 = 연습 화면 동의가 실제 동의로 안 샌다. 지울 땐 setConsent('')
  var CSM = {};
  function consentAt() { var m = CSM[K('tf_inq_cs')]; if (m) return m; try { var c = JSON.parse(ls(K('tf_inq_cs')) || 'null'); return c && c.ver === CONSENT_VER ? c.at : ''; } catch (e) { return ''; } }
  function setConsent(at) { CSM[K('tf_inq_cs')] = at || ''; ls(K('tf_inq_cs'), at ? JSON.stringify({ ver: CONSENT_VER, at: at }) : null); }

  // ── 모양(5차 실값, 이 창 안에만 — site.css 클래스와 안 겹치게 ti- 접두) ──
  var CSS = [
    '#tfInq{--ease:cubic-bezier(.22,.7,.25,1);font-family:"Pretendard Variable",Pretendard,-apple-system,sans-serif;color:var(--g900);word-break:keep-all;letter-spacing:-.2px;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}',
    '#tfInq *{box-sizing:border-box}',
    '#tfInq button{font-family:inherit}',
    '#tfInq .ti-pane{position:fixed;left:0;top:0;width:100%;height:100%;z-index:1150;background:#fff;display:flex;flex-direction:column;overflow:hidden;transform-origin:left bottom;transform:scale(.4);opacity:0;pointer-events:none;transition:transform .38s var(--ease),opacity .22s ease;-webkit-user-select:none;user-select:none;touch-action:pan-x pan-y}',   // 기준점 = 폰 「문의하기」(왼쪽 아래 — 실제 값은 open·close 때 버튼 가운데를 재서 originToBtn, 이 값은 버튼이 없을 때만) · touch-action = 두 손가락 확대 막음(유성 10-10 「렉이 걸려」)
    '#tfInq.on .ti-pane{transform:none;opacity:1;pointer-events:auto}',
    '@media (min-width:761px){#tfInq .ti-pane{left:auto;top:auto;right:20px;bottom:20px;width:380px;height:min(640px,calc(100vh - 40px));border-radius:20px;box-shadow:0 12px 40px rgba(25,31,40,.18),0 2px 8px rgba(25,31,40,.08);transform-origin:calc(100% - 40px) calc(100% - 20px)}}',
    '#tfInq.page .ti-pane{transition:none;transform:none;opacity:1;pointer-events:auto}',
    '@media (min-width:761px){#tfInq.page .ti-pane{left:calc(50% - 240px);right:auto;top:0;bottom:auto;width:480px;height:100%;border-radius:0;box-shadow:0 0 0 1px var(--g200)}}',
    'html.tfinq-open,html.tfinq-open body{overflow:hidden}',
    '@media (min-width:761px){html.tfinq-open:not(.tfinq-page),html.tfinq-open:not(.tfinq-page) body{overflow:visible}}',
    // 머리
    '#tfInq .ti-hd{display:flex;align-items:center;gap:10px;padding:16px 16px 12px;border-bottom:1px solid var(--g100);flex:none}',
    '#tfInq .ti-x{width:38px;height:38px;border:0;background:none;border-radius:12px;display:flex;align-items:center;justify-content:center;color:var(--g700);cursor:pointer;transition:transform .16s;padding:0}',
    '#tfInq .ti-x:active{transform:scale(.82)}',
    '#tfInq .ti-x svg{width:22px;height:22px}',   // 창 = −(내리기, 유성 10-23 「x 버튼이 아닌 - 버튼으로 … 부정적인 느낌」 — 대화는 그대로 남는다) / 문자 링크·/ask 페이지 = X(홈으로 가기)
    '#tfInq .ti-av{width:38px;height:38px;flex:none;display:flex}',
    '#tfInq .ti-av img{width:100%;height:100%;display:block}',   // 생각공작소 로고(말풍선 모양 그대로 — 「생」 글자는 AI 같다, 유성 10-10)
    '#tfInq .ti-tt{flex:1;min-width:0}',
    '#tfInq .ti-nm{font-size:17px;font-weight:700;letter-spacing:-.3px;line-height:1.3;display:flex;align-items:center;gap:4px}',
    '#tfInq .ti-onp{font-size:10.5px;font-weight:800;letter-spacing:.3px;color:var(--green700);background:#fff;border:1.5px solid var(--green600);border-radius:99px;padding:0 4px;line-height:14px;display:none}',
    '#tfInq.chat .ti-onp{display:inline-block;animation:tiPop .32s cubic-bezier(.3,1.5,.5,1) backwards}',
    '#tfInq .ti-tel{font-size:12px;color:var(--g600);font-variant-numeric:tabular-nums;display:flex;align-items:center;gap:5px;-webkit-user-select:text;user-select:text}',
    '#tfInq .ti-tel i{display:none;width:7px;height:7px;border-radius:50%;background:var(--green600);flex:none}',
    '#tfInq.chat .ti-tel i{display:inline-block}',
    // 대화
    '#tfInq .ti-th{flex:1 1 0;min-height:0;overflow-y:auto;padding:18px 16px 12px;display:flex;flex-direction:column;scrollbar-width:none;position:relative;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
    '#tfInq .ti-th::-webkit-scrollbar{width:0}',
    // 대화 칸 위아래 흐림(§4.13-6 — 문의 창만 회색 예외, 유성 10-24 「회색 4안은 권장대로, 회색 어디까지도 권장대로」 = 원칙 두 겹 모양 그대로, 색만 g900 + 진하기 절반)
    //   넘칠 때만, 맨 위 = 아래만 / 가운데 = 둘 다 / 맨 끝 = 위만. 띠 = 창(.ti-pane) 안 절대 위치, 자리는 thFadeWatch가 실측. 입력 칸(.ti-taw)은 초록 그대로
    '#tfInq .ti-thf{position:absolute;left:0;right:0;height:24px;pointer-events:none;opacity:0;transition:opacity .2s;z-index:3}',
    '#tfInq .ti-thf.t{background:linear-gradient(to top,rgba(25,31,40,0) 0%,rgba(25,31,40,.028) 100%),linear-gradient(to top,rgba(25,31,40,0) 58%,rgba(25,31,40,.058) 100%)}',
    '#tfInq .ti-thf.b{background:linear-gradient(to bottom,rgba(25,31,40,0) 0%,rgba(25,31,40,.028) 100%),linear-gradient(to bottom,rgba(25,31,40,0) 58%,rgba(25,31,40,.058) 100%)}',
    '#tfInq .ti-pane.thMore .ti-thf.b,#tfInq .ti-pane.thTop .ti-thf.t{opacity:1}',
    '#tfInq .ti-sys{align-self:center;font-size:12px;color:var(--g600);margin:16px 0 0;text-align:center;line-height:1.5}',
    // 날짜 줄 = 대화 폭 전체 가로 선 + 가운데 달력 + 날짜(유성 10-18 「b」 — 받은함 attend .day와 같은 값). 말풍선 옆 시각과 같은 회색 글자라 날 바뀜이 안 읽히던 것
    '#tfInq .ti-day{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:600;color:var(--g700);margin:24px 0 16px;white-space:nowrap;line-height:1.5}',
    '#tfInq .ti-day::before,#tfInq .ti-day::after{content:"";flex:1;height:1px;background:var(--g200)}',
    '#tfInq .ti-day svg{width:13px;height:13px;flex:none;color:var(--g600);margin-right:-5px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '#tfInq .ti-sys{white-space:pre-line}',   // 안내 두 줄(메일 모드 + 번호)
    '#tfInq .ti-th>.ti-day:first-child{margin-top:0}',
    '#tfInq .ti-day+.ti-row,#tfInq .ti-day+.ti-sys{margin-top:0}',   // 날짜 줄 아래 16px이 간격(받은함과 같이)
    '#tfInq .ti-row{display:flex;gap:6px;align-items:flex-end;max-width:100%;margin-top:16px}',
    '#tfInq .ti-row.cont{margin-top:4px}',
    '#tfInq .ti-row.me{justify-content:flex-end}',
    '#tfInq .ti-who{font-size:12px;color:var(--g600);margin:0 0 4px 2px}',
    '#tfInq .ti-bub{max-width:258px;padding:10px 13px;border-radius:18px;font-size:16px;font-weight:500;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}',   // 글자 16 / 500(유성 10-28 4방향 중 「b」 = 색은 그대로, 글자로 — 카톡 사진 실측: 글자 12% 큼, 굵기 = Pretendard 500쯤. 옛 15 / 400, 프리뷰 = 생각공작소 git e7ed469e prototype/26_문의창_가독성_4방향_프리뷰.html)
    '#tfInq .them .ti-bub{background:var(--g100);color:var(--g900)}',
    '#tfInq .them:not(.cont) .ti-bub{border-top-left-radius:6px}',
    '#tfInq .them .ti-bub a{color:var(--green700);text-decoration:underline;text-underline-offset:2px}',
    '#tfInq .me .ti-bub{background:var(--green600);color:#fff}',   // 채움 600(유성 10-10 「추천대로」 — 700은 너무 강함)
    // 우리 쪽 말풍선 = 네 모서리 18px(꼬리 모서리 없음) — 유성 10-10 「오른쪽이 잘려있는 듯」, 실측 잘림 0·원인 = 마지막 말풍선의 6px 꼬리(받은함 1-c와 같이)
    '#tfInq .ti-meta{font-size:11px;color:var(--g600);white-space:nowrap;margin-bottom:2px;display:flex;flex-direction:column;align-items:flex-end;line-height:1.35}',
    '#tfInq .them .ti-meta{align-items:flex-start}',
    '#tfInq .ti-row:not(.last) .ti-meta{display:none}',
    '#tfInq .ti-meta .rd{color:var(--green700);font-weight:600;display:none}',
    '#tfInq .ti-row.isread .ti-meta .rd{display:block}',
    '#tfInq .ti-meta .ck{width:12px;height:12px;display:none;color:var(--g500)}',
    '#tfInq .ti-row.pend .ti-meta .ck{display:block}',
    '#tfInq .ti-row.pend .ti-meta .tm{display:none}',
    '#tfInq .ti-note{font-size:12px;color:var(--g600);text-align:right;margin:4px 2px 0;line-height:1.4}',
    '#tfInq .ti-note button{border:0;background:none;color:var(--green700);font-size:12px;font-weight:700;text-decoration:underline;padding:4px 0 4px 6px;cursor:pointer;transition:transform .12s}',
    '#tfInq .ti-note button:active{transform:scale(.93)}',
    '#tfInq .ti-new{animation:tiUp .42s var(--ease) backwards}',
    '@keyframes tiUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}',
    '@keyframes tiPop{from{transform:scale(.3);opacity:0}to{transform:none;opacity:1}}',
    // 뼈대(§5.4 훑기)
    '#tfInq .ti-sk{height:40px;border-radius:18px;background-color:var(--g100);background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);background-size:200% 100%;background-repeat:no-repeat;animation:tiSk 1.5s linear infinite;margin-top:12px}',
    '@keyframes tiSk{0%{background-position:150% 0}70%,100%{background-position:-50% 0}}',
    '@media (prefers-reduced-motion:reduce){#tfInq .ti-sk{animation:none}}',
    // 첨부(10-11 유성 「사진 첨부 가능하게」 — 행정 → 학부모). 사진 = 말풍선 자리에 사진(모서리 = 말풍선과 같은 18, 첫 줄 왼쪽 위 6), PDF = 흰 카드. 누르면 크게 / PDF는 폰이면 받기
    '#tfInq .ti-att{display:block;border:0;padding:0;margin:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .08s}',
    '#tfInq .ti-att:active{transform:scale(.96)}',   // §5.3 카드, 사진 타일 = .96
    '#tfInq .them .ti-att + .ti-bub{margin-top:4px;border-top-left-radius:18px}',   // 사진 밑 글 = 이어지는 말풍선(꼬리 모서리는 첫 칸만)
    '#tfInq .ti-img{width:220px;max-width:100%;max-height:300px;border-radius:18px;overflow:hidden;position:relative;background-color:var(--g100);background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent);background-size:200% 100%;background-repeat:no-repeat;animation:tiSk 1.5s ease-in-out infinite}',
    '#tfInq .ti-img.ok{animation:none;background-image:none}',
    '#tfInq .them:not(.cont) .ti-img{border-top-left-radius:6px}',
    '#tfInq .ti-img img{display:block;width:100%;height:100%;object-fit:cover}',
    '#tfInq .ti-img .ti-again{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;color:var(--g600)}',
    '#tfInq .ti-pdf{display:flex;gap:10px;align-items:center;width:230px;max-width:100%;background:#fff;border:1px solid var(--g200);border-radius:16px;padding:10px 12px;box-shadow:0 1px 3px rgba(25,31,40,.06);transition:transform .1s}',
    '#tfInq .ti-pdf:active{transform:scale(.97)}',
    '#tfInq .them:not(.cont) .ti-pdf{border-top-left-radius:6px}',
    '#tfInq .ti-pdf .ic{flex:none;width:34px;height:40px;border-radius:6px;background:var(--danger-weak-bg);color:var(--danger-weak-fg);font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center;letter-spacing:0}',
    '#tfInq .ti-pdf .tx{flex:1;min-width:0}',
    '#tfInq .ti-pdf .nm{font-size:14px;font-weight:600;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}',
    '#tfInq .ti-pdf .sz{display:block;font-size:12px;color:var(--g600);margin-top:2px}',
    '#tfInq .ti-view{position:fixed;inset:0;z-index:1400;background:rgba(17,20,24,.94);display:none;align-items:center;justify-content:center;padding:56px 12px calc(16px + env(safe-area-inset-bottom, 0px))}',
    '#tfInq .ti-view.on{display:flex;animation:tiFade .2s ease-out}',
    '@keyframes tiFade{from{opacity:0}to{opacity:1}}',
    '#tfInq .ti-vb{width:100%;height:100%;display:flex;align-items:center;justify-content:center}',
    '#tfInq .ti-view img{max-width:100%;max-height:100%;object-fit:contain;border-radius:8px}',
    '#tfInq .ti-view iframe{width:min(920px,100%);height:100%;border:0;border-radius:8px;background:#fff}',
    '#tfInq .ti-vx{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}',
    '#tfInq .ti-vx svg{width:22px;height:22px}',
    '#tfInq .ti-vx{transition:transform .12s}',
    '#tfInq .ti-vx:active{transform:scale(.86)}',   // §5.3 — 누른 X만 잠깐 작아진다(유성 10-11 행정 앱 같은 X 「x 버튼만 버튼처럼 축소」)
    '#tfInq .ldd{display:inline-flex;gap:3px;margin-left:5px;vertical-align:middle}#tfInq .ldd i{width:4px;height:4px;border-radius:50%;background:currentColor;animation:tiLdb 1s ease-in-out infinite}#tfInq .ldd i:nth-child(2){animation-delay:.16s}#tfInq .ldd i:nth-child(3){animation-delay:.32s}',   // §5.2 출렁점
    '@keyframes tiLdb{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-3px);opacity:1}}',
    // 번호 카드
    '#tfInq .ti-nc{align-self:stretch;background:#fff;border:1px solid var(--g200);border-radius:16px;padding:16px 14px 14px;margin-top:8px;box-shadow:0 1px 3px rgba(25,31,40,.06)}',
    '#tfInq .ti-nc .t1{font-size:15px;font-weight:700;margin-bottom:6px}',
    '#tfInq .ti-nc .t2{font-size:13.5px;color:var(--g700);margin-bottom:10px}',
    '#tfInq .ti-nc.ti-info{padding:16px 14px}#tfInq .ti-nc.ti-info .t2{margin-bottom:0}',   // 메일 모드 첫 화면 안내 상자 = 번호 카드의 글만(칸·남기기 없음, 유성 10-10)
    // 첫 화면 자주 묻는 질문(⑦ 10-15 유성 확정 — 생각공작소 prototype/26_문의채팅_자주쓰는답변_첫화면질문_사전계획_프리뷰.html k12·k13): 번호 카드와 같은 상자,
    //   제목 = 작은 회색 이름표(밑 선 없음), 질문 사이 선, 열고 닫기 = /contact .faq와 같은 grid-rows 0.3초 + 같은 +/− 아이콘(site.css 362행)
    '#tfInq .ti-faq{align-self:stretch;background:#fff;border:1px solid var(--g200);border-radius:16px;padding:12px 14px 0;margin-top:8px;box-shadow:0 1px 3px rgba(25,31,40,.06)}',
    '#tfInq .ti-fh{font-size:12.5px;color:var(--g600);line-height:1.4}',
    '#tfInq .ti-fq+.ti-fq{border-top:1px solid var(--g100)}',
    '#tfInq .ti-fqb{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;background:none;border:0;padding:13px 0;font-size:15px;font-weight:700;letter-spacing:-.3px;line-height:1.45;color:var(--g900);cursor:pointer}',
    '#tfInq .ti-fqb .ic{position:relative;flex:none;width:14px;height:14px;pointer-events:none}',
    '#tfInq .ti-fqb .ic::before,#tfInq .ti-fqb .ic::after{content:"";position:absolute;left:0;right:0;top:50%;height:2px;margin-top:-1px;border-radius:2px;background:var(--g400);transition:transform .28s ease}',
    '#tfInq .ti-fqb .ic::after{transform:rotate(90deg)}#tfInq .ti-fq.open .ti-fqb .ic::after{transform:rotate(90deg) scaleX(0)}',
    '#tfInq .ti-fa{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.4,0,.2,1)}#tfInq .ti-fq.open .ti-fa{grid-template-rows:1fr}',
    '#tfInq .ti-fai{overflow:hidden;min-height:0}',
    '#tfInq .ti-fai p{margin:0;font-size:14.5px;color:var(--g700);line-height:1.7;white-space:pre-line}#tfInq .ti-fai p+p{margin-top:1.7em}#tfInq .ti-fai>:last-child{margin-bottom:14px}',
    '#tfInq .ti-fai p a{color:var(--green700);text-decoration:underline;text-underline-offset:2px}',
    '#tfInq .ti-fbtn{display:table;margin-top:14px;margin-left:auto;background:var(--green600);color:#fff;text-decoration:none;font-size:14px;font-weight:700;border-radius:10px;padding:9px 14px;transition:transform .12s,background .15s}#tfInq .ti-fbtn:active{transform:scale(.96);background:var(--green700)}',
    '#tfInq .ti-line{display:flex;gap:8px;align-items:flex-end}',
    '#tfInq .ti-inp{flex:1;min-width:0;background:var(--g100);border:1.5px solid transparent;border-radius:12px;padding:11px 12px;font-size:16px;font-family:inherit;color:var(--g900);outline:none;caret-color:var(--green600);transition:background .15s,border-color .15s;-webkit-user-select:text;user-select:text}',
    '#tfInq .ti-inp::placeholder{color:var(--g500)}',
    '#tfInq .ti-inp:focus{background:#fff;border-color:var(--green600)}',
    '#tfInq .ti-dbtn{border:0;background:var(--g100);color:var(--dark);border-radius:12px;padding:0 16px;height:47px;font-size:15px;font-weight:600;cursor:pointer;transition:transform .08s,background .15s,color .15s;flex:none}',
    '#tfInq .ti-dbtn.ready{background:var(--dark);color:#fff}',
    '#tfInq .ti-dbtn.ready:active{transform:scale(.97);background:var(--g800)}',
    '#tfInq .ti-nc.done{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--g700);padding:11px 14px}',
    '#tfInq .ti-ok{width:18px;height:18px;border-radius:50%;background:var(--green600);display:inline-flex;align-items:center;justify-content:center;flex:none}',
    '#tfInq .ti-ok svg{width:11px;height:11px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
    '#tfInq .ti-gone{align-self:center;text-align:center;margin:auto 0;padding:24px 8px}',
    '#tfInq .ti-gone b{display:block;font-size:17px;margin-bottom:4px}',
    '#tfInq .ti-gone p{margin:0 0 16px;color:var(--g600);font-size:14px}',
    '#tfInq .ti-resume{align-self:center;margin-top:14px;border:0;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.1);border-radius:99px;padding:9px 16px;font-size:14px;font-weight:600;color:var(--g800);cursor:pointer;transition:transform .08s}',
    '#tfInq .ti-resume:active{transform:scale(.96)}',
    // 입력
    // 입력 칸 = 흐름 안 맨 아래(px 여유 없음). 키보드가 커서 보이는 높이가 모자라면 대화 칸이 먼저 0까지 줄고, 그래도 모자라면 입력 칸이 스스로 스크롤
    //   (메모리 responsive-first 10-10 「키보드 위 버튼 — 띄우고 px로 맞추지 말 것」: 지금 적는 칸 우선)
    '#tfInq.kb .ti-comp{padding-bottom:14px}',   // 키패드가 올라오면 아래 막대는 키패드 뒤 = 막대 높이 여백 없음(유성 10-10 「좀 잘려서 붙어」)
    '@media (max-width:760px){#tfInq.on.kb:not(.page)::before{content:"";position:fixed;inset:0;background:#fff;z-index:1149}}',   // 키패드가 올라오는 동안 창(보이는 높이로 먼저 줄어듦)과 키패드 사이에 뒤 화면이 비치지 않게 흰 바닥(유성 10-10 「채팅 뒤쪽 화면이 보이는듯함」)
    '#tfInq .ti-comp{border-top:1px solid var(--g100);padding:10px 12px 14px;padding-bottom:calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;background:#fff;flex:0 1 auto;min-height:0;overflow-y:auto;scrollbar-width:none}',
    '#tfInq .ti-comp::-webkit-scrollbar{width:0}',
    '#tfInq .ti-taw{flex:1;min-width:0;position:relative;border-radius:20px;overflow:hidden}',
    '#tfInq .ti-taw::before,#tfInq .ti-taw::after{content:"";position:absolute;left:0;right:0;height:22px;pointer-events:none;opacity:0;transition:opacity .2s;z-index:1}',
    '#tfInq .ti-taw::before{top:0;background:var(--sf-top)}',
    '#tfInq .ti-taw::after{bottom:0;background:var(--sf-bot)}',
    '#tfInq .ti-taw.more::after,#tfInq .ti-taw.moreTop::before{opacity:1}',
    '#tfInq .ti-ta{display:block;width:100%;resize:none;background:var(--g100);border:1.5px solid transparent;border-radius:20px;padding:10px 14px;font-size:16px;font-family:inherit;line-height:1.45;color:var(--g900);outline:none;max-height:120px;scrollbar-width:none;caret-color:var(--green600);transition:background .15s,border-color .15s;-webkit-user-select:text;user-select:text}',
    '#tfInq .ti-ta::-webkit-scrollbar{width:0;height:0}',
    '#tfInq .ti-ta::placeholder{color:var(--g500)}',
    '#tfInq .ti-ta:focus{background:#fff;border-color:var(--green600)}',
    '#tfInq .ti-send{width:42px;height:42px;border-radius:50%;border:0;background:var(--green600);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none;transition:transform .1s,background .2s;padding:0}',
    '#tfInq .ti-send.off{background:var(--p-disabled);cursor:default}',
    '#tfInq .ti-send:not(.off):active{transform:scale(.92);background:var(--green700)}',
    '#tfInq .ti-send svg{width:20px;height:20px}',
    '#tfInq .ti-mailf{display:none;flex-direction:column;gap:8px}',
    '#tfInq.mailnew .ti-mailf{display:flex}',
    '#tfInq.mailnew .ti-chatline{display:none}',
    '#tfInq .ti-mailf .ti-taw{border-radius:14px}',
    '#tfInq .ti-mailf .ti-ta{border-radius:14px;min-height:70px;max-height:150px}',   // 2줄(유성 10-23 「한 줄 줄여줘. 너무 높이가 크다」 — 전엔 3줄 96px)
    '#tfInq .ti-mailf .ti-inp{flex:none}',
    '#tfInq .ti-fl{font-size:13.5px;font-weight:600;color:var(--g600);margin:2px 0 -2px 4px}',
    '#tfInq .ti-fl.on{color:var(--green600)}',
    '#tfInq .ti-ta.err,#tfInq .ti-inp.err{border-color:var(--red)!important;background:#fff}',
    '#tfInq .ti-shk{animation:tiShk .28s cubic-bezier(.36,.07,.19,.97)}',
    '@keyframes tiShk{20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-2px)}80%{transform:translateX(1px)}}',
    // 채움 버튼(§5.3-1: 어두워짐 + 누른 자리에서 퍼지는 물결 + 살짝 축소, 흰 글자는 그대로)
    '#tfInq .ti-btn{width:100%;font-size:17px;font-weight:700;padding:17px;border-radius:var(--r-md);border:none;background:var(--green600);color:#fff;cursor:pointer;transition:transform .12s,background .12s;position:relative;overflow:hidden}',   // 채움 = green600·누름 green700(유성 10-10, §3.1 기본)
    '#tfInq .ti-btn:active{transform:scale(.97);background:var(--green700)}',
    '#tfInq .ti-btn.gate,#tfInq .ti-btn.gate:active{background:var(--p-disabled);transform:none}',
    '#tfInq .ti-out{width:100%;background:none;border:none;font-size:15px;font-weight:600;color:var(--g500);padding:14px;margin-top:4px;cursor:pointer;transition:transform .12s}',
    '#tfInq .ti-out:active{transform:scale(.93)}',
    '#tfInq .ti-bl{position:relative;z-index:1}',
    '#tfInq .ti-rip{position:absolute;z-index:0;top:50%;width:30px;height:30px;border-radius:50%;background:rgba(0,0,0,.16);transform:translate(-50%,-50%) scale(0);pointer-events:none}',
    '#tfInq .ti-rip.go{transform:translate(-50%,-50%) scale(var(--rs,16));transition:transform .46s cubic-bezier(.25,.6,.3,1)}',
    '#tfInq .ti-rip.fade{opacity:0;transition:opacity .3s}',
    // 토스트(§5.5: 성공만 초록 원 체크, 그 밖엔 글자만 · 입력 칸 위 12px)
    '#tfInq .ti-toast{position:absolute;left:50%;transform:translate(-50%,8px);bottom:80px;z-index:15;background:var(--toast-bg,#333d4b);color:var(--toast-fg,#F9FBFA);font-size:14.5px;font-weight:600;line-height:1.5;padding:12px 19px;border-radius:var(--toast-r,23px);max-width:calc(100% - 32px);width:max-content;text-align:center;white-space:pre-line;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}',
    '#tfInq .ti-toast.on{opacity:1;transform:translate(-50%,0)}',
    // 동의 시트(태블릿 #consentSheet 실값 · §4.3 · §4.16)
    '#tfInq .ti-dim{position:absolute;inset:0;background:rgba(0,0,0,.4);z-index:20;opacity:0;pointer-events:none;transition:opacity .25s}',
    '#tfInq .ti-dim.on{opacity:1;pointer-events:auto}',
    '#tfInq .ti-sheet{touch-action:none;position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));background:#fff;border-radius:var(--r-lg);z-index:21;padding:14px 24px 24px;transform:translateY(calc(100% + 24px));transition:transform .3s cubic-bezier(.2,.8,.3,1)}',
    '#tfInq .ti-sheet.on{transform:none}',
    '#tfInq .ti-sheet,#tfInq .ti-sheet>*{will-change:transform,opacity}',
    '#tfInq .ti-sheet.on>*{animation:tiSheet .6s cubic-bezier(.22,.7,.25,1) backwards}',
    '#tfInq .ti-sheet.on>*:nth-child(1){animation-delay:.06s}#tfInq .ti-sheet.on>*:nth-child(2){animation-delay:.16s}',
    '#tfInq .ti-sheet.on>*:nth-child(3){animation-delay:.26s}#tfInq .ti-sheet.on>*:nth-child(4){animation-delay:.36s}',
    '@keyframes tiSheet{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}',
    '#tfInq .ti-sheet::before{content:"";display:block;width:40px;height:4px;background:var(--g200);border-radius:99px;margin:0 auto 18px}',
    '#tfInq .ti-sheet h2{font-size:21px;font-weight:700;letter-spacing:-.5px;line-height:1.4;margin:0 0 22px;color:var(--g900)}',
    '#tfInq .ti-agl{display:flex;flex-direction:column;gap:7px;margin-bottom:24px}',
    '#tfInq .ti-agi{display:flex;align-items:flex-start;gap:9px;font-size:15px;color:var(--g700);font-weight:500;line-height:1.45;background:none;border:none;text-align:left;cursor:pointer;padding:5px 6px;margin:0 -6px;border-radius:var(--r-md);transition:background .12s;width:calc(100% + 12px)}',
    '#tfInq .ti-agi:active{background:var(--g100)}',
    '#tfInq .ti-agi .ck{flex-shrink:0;color:var(--green600);display:flex;margin-top:1px}',
    '#tfInq .ti-agi .ck svg{width:19px;height:19px;display:block}',
    '#tfInq .ti-agi .req{color:var(--green700);font-weight:700;margin-right:8px}',
    '#tfInq .ti-agi .at{flex:1}',
    '#tfInq .ti-agi .ch{flex-shrink:0;color:var(--g400);display:flex;align-self:center;margin-left:8px;transition:transform .25s}',
    '#tfInq .ti-agi .ch svg{width:18px;height:18px;display:block}',
    '#tfInq .ti-agi.open .ch{transform:rotate(90deg)}',
    '#tfInq .ti-det{overflow:hidden;max-height:0;transition:max-height .35s var(--ease)}',
    '#tfInq .ti-agi.open+.ti-det{max-height:260px}',
    '#tfInq .ti-det dl{margin:4px 0 2px 28px;background:var(--g50);border-radius:12px;padding:11px 13px;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:13.5px}',
    '#tfInq .ti-det dt{color:var(--g600);white-space:nowrap}',
    '#tfInq .ti-det dd{margin:0;color:var(--g900)}',
    // 덫칸 = 사람 눈에도 자동완성에도 안 걸리는 자리(폼 밖·이름 낯섦·자동완성 끔·화면 밖)
    '#tfInq .ti-hpx{position:absolute;left:-9999px;top:auto;width:1px;height:1px;opacity:0;pointer-events:none}',
    // 연습 화면 조종판(?inq=demo 일 때만)
    '#tfInq .ti-demo{position:fixed;left:8px;top:8px;z-index:1300;background:rgba(25,31,40,.92);color:#fff;border-radius:12px;padding:8px;display:flex;flex-wrap:wrap;gap:6px;max-width:300px;font-size:12px}',
    '#tfInq .ti-demo b{width:100%;font-size:12px;color:#ace8c3;cursor:pointer}',
    '#tfInq .ti-demo.min button{display:none}',
    '#tfInq .ti-demo button{border:0;border-radius:8px;background:rgba(255,255,255,.14);color:#fff;font-size:12px;padding:6px 8px;cursor:pointer}',
    '#tfInq .ti-demo button.on{background:#ace8c3;color:#191f28}'
  ].join('\n');

  var ICO = {
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12h12"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>',
    clock: '<svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    ok: '<span class="ti-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
  };

  function build() {
    var st = document.createElement('style'); st.id = 'tfInqCss'; st.textContent = CSS; document.head.appendChild(st);
    R = el('<div id="tfInq" data-clarity-mask="True" role="dialog" aria-label="문의 창"></div>');   // Clarity 문서 표기 그대로(창 안 글자 전부 가림, 무게 0)
    R.innerHTML =
      '<div class="ti-pane">'
      + '<div class="ti-hd"><div class="ti-av"><img src="/assets/favicon-96x96.png" alt="" width="38" height="38"></div><div class="ti-tt"><div class="ti-nm">생각공작소 <span class="ti-onp">ON</span></div><div class="ti-tel"><i></i>' + TEL + '</div></div>'
      + '<button class="ti-x" type="button" aria-label="' + (PAGE ? '홈페이지로 가기' : '창 내리기') + '">' + (PAGE ? ICO.x : ICO.min) + '</button></div>'
      + '<div class="ti-th" aria-live="polite"></div>'
      + '<div class="ti-comp">'
      + '<div class="ti-line ti-chatline"><div class="ti-taw"><textarea class="ti-ta" id="tiTa" rows="1" maxlength="' + MAX_LEN + '" placeholder="어떤 점이 궁금하세요?" autocomplete="off"></textarea></div>'
      + '<button class="ti-send off" type="button" aria-label="보내기">' + ICO.up + '</button></div>'
      + '<div class="ti-mailf"><div class="ti-fl f1">문의 내용</div><div class="ti-taw"><textarea class="ti-ta" id="tiTa2" maxlength="' + MAX_LEN + '" placeholder="어떤 점이 궁금하세요?" autocomplete="off"></textarea></div>'
      + '<div class="ti-fl f2">휴대폰 번호</div><input class="ti-inp" id="tiPh2" inputmode="numeric" placeholder="010-0000-0000" autocomplete="off">'
      + '<button class="ti-btn gate" type="button" id="tiMail"><span class="ti-bl">보내기</span></button></div>'
      + '</div>'
      + '<input class="ti-hpx" type="text" name="tf_q_n0" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<div class="ti-toast" role="status"></div>'
      + '<div class="ti-dim"></div>'
      + '<div class="ti-sheet" role="dialog" aria-label="동의">'
      + '<h2>서비스 문의에<br>꼭 필요한 동의만 담았어요</h2>'
      + '<div class="ti-agl"><button type="button" class="ti-agi"><span class="ck">' + ICO.check + '</span><span class="at"><span class="req">필수</span>개인정보 수집 및 이용</span><span class="ch">' + ICO.chev + '</span></button>'
      + '<div class="ti-det"><dl><dt>수집 항목</dt><dd>문의 내용, 휴대폰 번호<span style="white-space:nowrap">(남길 때만)</span></dd><dt>이용 목적</dt><dd>문의 답장</dd><dt>보유 기간</dt><dd>마지막 대화 후 1년</dd>'
      + '<dt>거부 권리</dt><dd>동의하지 않으면 문의 창을 쓸 수 없어요. 전화(' + TEL + ')로 문의할 수 있어요.</dd></dl></div></div>'
      + '<button class="ti-btn" type="button" id="tiAgree"><span class="ti-bl">동의하고 시작하기</span></button>'
      + '<button class="ti-out" type="button" id="tiLater">다음에 하기</button>'
      + '</div>'
      + '</div>';
    document.body.appendChild(R);
    P = $('.ti-pane'); TH = HOST = $('.ti-th'); TA = $('#tiTa');
    thFadeWatch();
    wire();
  }

  // ── 누름: 솔리드 버튼 물결(§5.3-1, 상담일지 pressRipple) ──
  function ripple(btn) {
    btn.addEventListener('pointerdown', function (e) {
      if (btn.classList.contains('gate')) return;
      var r = btn.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      var sp = document.createElement('span'); sp.className = 'ti-rip'; sp.style.left = x + 'px'; sp.style.top = y + 'px';
      sp.style.setProperty('--rs', Math.ceil(Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) / 15) + 1);
      btn.appendChild(sp); requestAnimationFrame(function () { sp.classList.add('go'); });
      var end = function () { sp.classList.add('fade'); setTimeout(function () { if (sp.parentNode) sp.remove(); }, 340); btn.removeEventListener('pointerup', end); btn.removeEventListener('pointerleave', end); };
      btn.addEventListener('pointerup', end); btn.addEventListener('pointerleave', end);
    });
  }
  function fadeWatch(ta) {   // 넘칠 때만 위아래 초록 그라디언트(§4.13-6)
    var host = ta.parentNode;
    var f = function () { var over = ta.scrollHeight > ta.clientHeight + 1;
      host.classList.toggle('more', over && ta.scrollTop + ta.clientHeight < ta.scrollHeight - 1);
      host.classList.toggle('moreTop', over && ta.scrollTop > 1); };
    ta.addEventListener('scroll', f); ta.addEventListener('input', f); return f;
  }
  // 대화 칸 흐림 띠 둘(위 .t / 아래 .b) = 창(P)에 붙이고 대화 칸 위아래 끝에 실측으로 맞춘다. 켜는 클래스는 P에, 감시는 내용이 바뀌는 TH에
  //   (§4.13-6 함정 — 띠 클래스를 붙이는 요소를 감시하면 자기 토글이 자기를 깨운다 / 다시 그림·사진 늦게 옴·질문 펼침 0.3초 = 스크롤 없이 길이가 바뀜)
  function thFadeWatch() {
    var t = document.createElement('div'), b = document.createElement('div'), q = 0;
    t.className = 'ti-thf t'; b.className = 'ti-thf b'; P.appendChild(t); P.appendChild(b);
    var f = function () {
      q = 0; var h = TH.clientHeight; if (!h) return;   // 높이 0 = 아직 안 그려짐, 재지 않는다
      t.style.top = TH.offsetTop + 'px'; b.style.top = (TH.offsetTop + h - b.offsetHeight) + 'px';
      var over = TH.scrollHeight > h + 1;
      P.classList.toggle('thMore', over && TH.scrollTop + h < TH.scrollHeight - 1);
      P.classList.toggle('thTop', over && TH.scrollTop > 1);
    };
    var later = function () { if (!q) q = requestAnimationFrame(f); };
    TH.addEventListener('scroll', later, { passive: true });
    TH.addEventListener('transitionend', later);   // 질문 펼침·접힘이 끝난 뒤
    TH.addEventListener('load', later, true);       // 사진이 늦게 들어와 길어질 때
    if (window.ResizeObserver) new ResizeObserver(later).observe(TH);   // 입력 칸이 커지거나 메일 칸으로 바뀌어 대화 칸 높이가 바뀔 때
    if (window.MutationObserver) new MutationObserver(later).observe(TH, { childList: true, subtree: true, attributes: true, characterData: true });
  }
  function autosize(ta, max) { ta.style.height = 'auto'; ta.style.height = Math.min(max, ta.scrollHeight + 3) + 'px'; }
  // 메일 칸이 떠 있는 동안 채팅 칸은 숨어 있어 autosize가 0을 재 3px로 굳는다 → 보이게 되는 자리마다 다시 잰다(유성 10-11 「인풋이 갑자기 쪼그라들었어」 — 실측 22px, 정상 46)
  function showChatLine() { R.classList.remove('mailnew'); autosize(TA, 120); }
  var toastT = 0;
  function toast(msg) {
    var t = $('.ti-toast'); t.textContent = msg;
    t.style.bottom = ($('.ti-comp').offsetHeight + 12) + 'px';   // 입력 칸 위 12px(§5.5) — 높이는 자기 것만 잰다
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  function wire() {
    [].forEach.call(R.querySelectorAll('.ti-btn'), ripple);
    $('.ti-x').addEventListener('click', function () { if (PAGE) { location.href = '/'; return; } requestClose(); });
    R.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });   // 아이폰 사파리 = touch-action 대신 이것으로 확대 막음
    // 빈 칸을 누르고 있으면 뜨는 안드로이드 글자 돋보기(유성 10-10 「매우 불편함. 없애」) = 빈 칸일 때만 기본 동작을 막고 손을 떼면 직접 포커스.
    // 글이 있는 칸은 그대로 — 커서 옮기기·글자 고르기에 돋보기가 쓰이고, 안드로이드 시스템 기능이라 웹이 따로 끌 수 없다. 빈 칸 길게 눌러 붙여넣기도 같이 막힘(키보드 클립보드 버튼은 됨)
    var tz = null;
    R.addEventListener('touchstart', function (e) {
      var t = e.target; tz = null;
      if (e.touches.length !== 1 || !t || !/^(TEXTAREA|INPUT)$/.test(t.tagName) || t.value) return;
      e.preventDefault(); tz = { el: t, x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: false });
    R.addEventListener('touchmove', function (e) { if (tz && Math.hypot(e.touches[0].clientX - tz.x, e.touches[0].clientY - tz.y) > 10) tz = null; }, { passive: true });
    R.addEventListener('touchend', function (e) { if (!tz) return; var el = tz.el; tz = null; e.preventDefault(); if (csGate(el)) return; el.focus(); }, { passive: false });
    // 동의 전 새 문의 = 입력 칸, 번호 칸을 누르면 키보드 대신 동의 시트(⑦ 10-15 3차 A). 마우스는 누르는 순간 포커스를 막고, 탭 키 같은 다른 길은 포커스가 들어온 뒤 뺀다
    R.addEventListener('mousedown', function (e) { if (needCs(e.target)) { e.preventDefault(); csGate(e.target); } }, true);
    R.addEventListener('focusin', function (e) { if (needCs(e.target)) { e.target.blur(); csGate(e.target); } });
    var send = $('.ti-send'), fTa = fadeWatch(TA);
    TA.value = ss(K('tf_inq_draft')) || '';
    var sync = function () { send.classList.toggle('off', !TA.value.trim()); autosize(TA, 120); fTa(); ss(K('tf_inq_draft'), TA.value); };
    TA.addEventListener('input', sync);
    TA.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.shiftKey || coarse) return;   // 폰은 줄바꿈, PC는 Enter = 보내기
      if (e.isComposing || e.keyCode === 229) return;          // 한글 조합 중 Enter는 글자 확정일 뿐
      e.preventDefault(); doSend();
    });
    send.addEventListener('click', function () { if (!TA.value.trim()) { shk(send); return; } doSend(); });
    // 메일 모드 새 문의
    var ta2 = $('#tiTa2'), ph2 = $('#tiPh2'), ms = $('#tiMail'), fTa2 = fadeWatch(ta2);
    var mailOk = function () { return { t: !!ta2.value.trim(), p: ph2.value.replace(/\D/g, '').length === 11 }; };
    var gate = function () { var o = mailOk(); ms.classList.toggle('gate', !(o.t && o.p)); if (o.t) ta2.classList.remove('err'); if (o.p) ph2.classList.remove('err'); };
    ta2.value = ss(K('tf_inq_draft2')) || ''; gate();   // 「바우처 안내」처럼 다른 페이지로 갔다 와도 쓰던 글 그대로(채팅 칸과 같은 규칙 — 번호는 안 남긴다)
    ta2.addEventListener('input', function () { gate(); autosize(ta2, 150); fTa2(); ss(K('tf_inq_draft2'), ta2.value); });
    [[ta2, '.f1'], [ph2, '.f2']].forEach(function (p) {   // 칸에 들어가면 그 칸 이름이 초록(§4.1)
      var lb = $('.ti-fl' + p[1]);
      p[0].addEventListener('focus', function () { lb.classList.add('on'); });
      p[0].addEventListener('blur', function () { lb.classList.remove('on'); });
    });
    ph2.addEventListener('input', function () { var was = ph2.dataset.full === '1'; ph2.value = fmtPh(ph2.value); gate();
      if (ph2.value.replace(/\D/g, '').length === 11 && !was && !ph2.dataset.fix) ph2.blur(); });   // 11자리 = 키패드 내림(§3.7), 고치러 연 땐 안 내림
    ph2.addEventListener('focus', function () { ph2.dataset.fix = ph2.value.replace(/\D/g, '').length === 11 ? '1' : ''; });
    ms.addEventListener('click', function () {
      var o = mailOk();
      if (!(o.t && o.p)) { shk(ms); if (!o.t) { ta2.classList.add('err'); shk(ta2.parentNode); } if (!o.p) { ph2.classList.add('err'); shk(ph2); } return; }
      sendMail(ta2.value.trim(), ph2.value);
    });
    // 동의 시트
    $('.ti-agi').addEventListener('click', function () { $('.ti-agi').classList.toggle('open'); });
    $('#tiAgree').addEventListener('click', function () {
      setConsent(new Date().toISOString()); ev('inq_consent');
      closeSheet(); pump();   // 동의 전에 막혀 있던 첫 줄이 있으면 이어서
      var back = S.csEl; S.csEl = null;
      if (!coarse) setTimeout(function () { (back && R.contains(back) && back.offsetParent ? back : R.classList.contains('mailnew') ? ta2 : TA).focus(); }, 320);
    });
    $('#tiLater').addEventListener('click', function () { ev('inq_later'); closeSheet(); S.csEl = null; });
    $('.ti-dim').addEventListener('click', function () { $('#tiLater').click(); });
    (function (sheet) {   // §4.3-5 위쪽(핸들+제목 72px)을 아래로 80px 넘게 끌면 닫힘 = 다음에 하기(태블릿 상담일지 initSheetDrag 그대로)
      var y0 = 0, dy = 0, on = false, GRAB = 72;
      var move = function (e) { if (!on) return; dy = Math.max(0, e.clientY - y0); sheet.style.transform = 'translateY(' + dy + 'px) scale(.97)'; };   // 아래로만
      var end = function () {
        if (!on) return; on = false;
        removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
        sheet.style.transition = ''; sheet.style.transform = ''; if (dy > 80) $('#tiLater').click();
      };
      sheet.addEventListener('pointerdown', function (e) {
        if (e.clientY - sheet.getBoundingClientRect().top > GRAB) return;
        on = true; y0 = e.clientY; dy = 0; sheet.style.transition = 'none'; sheet.style.transform = 'scale(.97)';   // 잡았다는 피드백(살짝 작아짐)
        addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);   // window = 손가락이 밖으로 나가도 끝남
      });
    })($('.ti-sheet'));
    // 위로 올리면 이전 대화
    TH.addEventListener('scroll', function () { if (TH.scrollTop < 40 && S.more && !S.loadingMore) loadMore(); });
    // PC 페이지 넘기기(홈·서비스·이야기)가 휠과 방향키를 가져가지 않게 — 창 안에서 생긴 것만 창에서 끊는다
    addEventListener('wheel', function (e) { if (S.open && R.contains(e.target)) e.stopPropagation(); }, { capture: true, passive: true });
    addEventListener('keydown', function (e) {
      if (!S.open) return;
      if (e.key === 'Escape' && viewerOpen()) { closeViewer(); return; }   // 크게 보기만 닫는다(한 단계)
      if (e.key === 'Escape' && photoViewerOn()) return;   // Esc = 위에 뜬 사진 뷰어 몫(뷰어가 닫힘), 창은 그대로 — 안 막으면 이 캡처가 창부터 닫고 뷰어도 닫혀 뒤로가 두 번 돈다(11-27 유성 「권장대로」)
      if (e.key === 'Escape' && !PAGE) { requestClose(); return; }
      if (R.contains(document.activeElement) && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End|\s)$/.test(e.key)) e.stopPropagation();
    }, true);
    // 뒤로 = 창만 닫힘(§4.11 한 단계). 사진 뷰어가 떠 있고 돌아온 칸이 이 창 칸이면 = 뷰어 칸이 빠진 것 = 창은 그대로(11-27 — 전엔 홍보지, 활동 글 사진을 닫으면 창도 닫히고 창 칸이 남아 다음 뒤로가 헛돌았다).
    // 창 칸 조건 = 뷰어를 먼저 열고 창을 나중에 연 순서(키보드, 자동 열림)면 뒤로가 창 칸을 빼는 것이라 창을 닫아야 해서
    addEventListener('popstate', function () { if (viewerOpen()) { closeViewer(true); return; } if (photoViewerOn() && history.state && history.state.tfinq) return; if (S.open && !PAGE) doClose(); });
    // 첨부 누르기(사진 = 크게, PDF = PC는 크게 / 폰은 받기, 못 받은 사진 = 다시 받기)
    TH.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.ti-att'); if (a && TH.contains(a)) openFile(a); });
    // 폰 키보드: 보이는 높이에 창을 맞춘다(§4.2-2 — 메인 페이지는 키보드가 화면을 줄이는 설정이 없다)
    if (window.visualViewport) { visualViewport.addEventListener('resize', fitVV); visualViewport.addEventListener('scroll', fitVV); }
    addEventListener('resize', fitVV);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && S.open) { lastChange = Date.now(); hideResume(); poll(); } });
  }

  function fitVV() {
    if (!R || !S.open) return;
    if (!mqPhone.matches && !PAGE) { P.style.height = ''; P.style.top = ''; return; }
    var v = window.visualViewport;
    if (v && v.scale > 1.01) return;   // 확대 중엔 손대지 않음(확대를 키패드로 알고 창을 줄였다 늘였다 = 렉 — 확대는 막았지만 접근성 강제 확대 대비)
    var atEnd = TH.scrollTop + TH.clientHeight >= TH.scrollHeight - 30;
    var kb = !!v && ((screen.height - v.height) / screen.height > 0.25 || (innerHeight - v.height) / innerHeight > 0.15);   // 키패드 = 보이는 높이가 화면의 3/4 아래(레이아웃이 같이 줄어도 잡힘). 비율 = 기기 크기 무관(유성 10-10 「반응형으로 고친 것 맞는지?」 — 옛 200px·60px 고정 숫자)
    R.classList.toggle('kb', kb);
    if (kb) { P.style.height = Math.round(v.height) + 'px'; P.style.top = Math.round(v.offsetTop) + 'px'; }   // 키보드 = 보이는 높이에 맞춤(§4.2-2)
    else { P.style.height = ''; P.style.top = ''; }   // 키보드 없음 = 화면 끝까지(제스처 막대 자리 포함 — 어두운 막이 화면 전체를 덮게, 아래 vpCover)
    if (atEnd) scrollEnd();
    var a = document.activeElement;   // 줄어든 뒤 지금 적는 칸이 보이게(스크롤 위치만 — 치수는 흐름이 정한다)
    if (a && a !== document.body && R.contains(a) && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' });
  }
  function scrollEnd() { TH.scrollTop = TH.scrollHeight; }
  // 동의 시트가 떠 있는 동안만 viewport-fit=cover(크롬 135+ 안드로이드 edge-to-edge) — 페이지가 화면 맨 아래 제스처 막대 자리까지 그려져
  // 시트의 어두운 막이 그 띠까지 덮는다(유성 10-10 「맨 하단 하얀선」). 시트 버튼은 env(safe-area-inset-bottom)로 막대 위에. 시트가 닫히면 원래대로.
  // 창 내내 켜 두던 것(10-10 12:40)을 좁힘 — 그 뒤 갤럭시에서 키패드 위 입력 줄이 잘리기 시작(13:23 캡처, 첫 시험 11:16엔 지적 없음). 시트엔 입력 칸이 없어 키패드와 안 겹친다
  var VP0 = null;
  function vpCover(on) {
    var m = document.querySelector('meta[name=viewport]'); if (!m || PAGE) return;
    if (on && VP0 === null) { VP0 = m.getAttribute('content') || ''; if (!/viewport-fit/.test(VP0)) m.setAttribute('content', VP0 + ', viewport-fit=cover'); }
    else if (!on && VP0 !== null) { m.setAttribute('content', VP0); VP0 = null; }
  }

  // ── 그리기 ──
  var lastDay = '', HOST = null;   // HOST = 지금 그리는 곳(평소 대화 칸, 이전 줄을 불러올 땐 따로 만든 상자)
  var DAY_CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><line x1="3.5" y1="10" x2="20.5" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></svg>';   // 날짜 줄 달력(10-18)
  function dayIf(iso) { var k = dayKey(iso); if (k !== lastDay) { lastDay = k; var d = el('<div class="ti-day">' + DAY_CAL + '<span>' + dayLabel(iso) + '</span></div>'); d.dataset.k = k; HOST.appendChild(d); } }
  function sideOf(r) { return r && r.classList.contains('me') ? 'me' : r ? 'them' : ''; }
  function rowEl(side, text, at, anim) {
    var prev = HOST.lastElementChild, cont = prev && prev.classList.contains('ti-row') && sideOf(prev) === side;
    if (cont) prev.classList.remove('last');
    var r;
    if (side === 'me') {
      r = el('<div class="ti-row me last' + (cont ? ' cont' : '') + (anim ? ' ti-new' : '') + '"><div class="ti-meta"><span class="rd">읽음</span>' + ICO.clock + '<span class="tm"></span></div><div class="ti-bw"><div class="ti-bub"></div></div></div>');
      r.querySelector('.ti-bub').textContent = text;
    } else {
      r = el('<div class="ti-row them last' + (cont ? ' cont' : '') + (anim ? ' ti-new' : '') + '"><div>' + (cont ? '' : '<div class="ti-who">생각공작소</div>') + '<div class="ti-bub"></div></div><div class="ti-meta"><span class="tm"></span></div></div>');
      linkify(r.querySelector('.ti-bub'), text);
    }
    r.querySelector('.tm').textContent = at ? hm(at) : '';
    HOST.appendChild(r); return r;
  }
  function addMsg(m, anim) {   // 서버 줄 하나
    if (known[m.seq]) return;
    known[m.seq] = 1; S.lastSeq = Math.max(S.lastSeq, m.seq);
    if (m.who === 'v' && bindPending(m)) return;
    dayIf(m.at);
    var r = rowEl(m.who === 'v' ? 'me' : 'them', m.text, m.at, anim);
    r.dataset.seq = m.seq;
    if (m.file) attach(r, m);
    if (m.who !== 'v') lastChange = Date.now();
  }
  // 고친 답장(10-23) = 그 말풍선 글만 바꾼다(움직임·표시 없음 — 유성 「수정됨 이라는 표시는 넣지 않을것」). 학부모 줄은 안 바뀐다(관리자 답장만 고친다)
  function editedLines(list) {
    list.forEach(function (x) {
      var r = TH.querySelector('.ti-row.them[data-seq="' + (+x.seq) + '"]'), b = r && r.querySelector('.ti-bub');
      if (!b || typeof x.text !== 'string' || b.textContent === x.text) return;
      b.textContent = ''; linkify(b, x.text);
    });
  }
  // 거둔 답장(10-12) = 흔적 없이 뺀다. 이웃 말풍선 묶음(이어 말함, 「생각공작소」 이름, 시각이 붙는 마지막 말풍선)과 날짜 줄만 고친다
  function dropRecalled(list) {
    S.rv = list.length;
    list.forEach(function (seq) {
      known[seq] = 1;   // 늦게 온 응답이 다시 그리지 않게
      var r = TH.querySelector('.ti-row[data-seq="' + (+seq) + '"]'); if (!r) return;
      var prev = r.previousElementSibling, next = r.nextElementSibling, side = sideOf(r), wasLast = r.classList.contains('last'), wasCont = r.classList.contains('cont');
      r.remove();
      var p = prev && prev.classList.contains('ti-row') && sideOf(prev) === side ? prev : null;
      var n = next && next.classList.contains('ti-row') && sideOf(next) === side ? next : null;
      if (wasLast && p) p.classList.add('last');
      if (!wasCont && n && n.classList.contains('cont')) {
        n.classList.remove('cont');
        if (side === 'them' && !n.querySelector('.ti-who')) { var box = n.firstElementChild; box.insertBefore(el('<div class="ti-who">생각공작소</div>'), box.firstChild); }
      }
      if (prev && prev.classList.contains('ti-day') && (!next || next.classList.contains('ti-day'))) {   // 그날 줄이 그것뿐이었다
        prev.remove();
        if (!next) { var ds = TH.querySelectorAll('.ti-day'); lastDay = ds.length ? ds[ds.length - 1].dataset.k || '' : ''; }
      }
    });
  }
  // ── 첨부(10-11 유성 「사진 첨부 가능하게」 — 행정 → 학부모) ──
  //   받기 = v_file(그 방 열쇠 + 줄 번호)뿐, 드라이브 링크 0. 받은 건 이 창 메모리에만(사진 = data 주소, PDF = blob 주소) — 열쇠+줄 번호로 기억
  var FILES = {};
  function fmtSize(s) { s = +s || 0; return s >= 1048576 ? (Math.round(s / 104857.6) / 10) + 'MB' : Math.max(1, Math.round(s / 1024)) + 'KB'; }
  function attach(r, m) {
    var bub = r.querySelector('.ti-bub'), f = m.file, a;
    if (f.t === 'application/pdf') {
      a = el('<button type="button" class="ti-att ti-pdf"><span class="ic">PDF</span><span class="tx"><span class="nm"></span><span class="sz"></span></span></button>');
      a.querySelector('.nm').textContent = f.n;
      a.querySelector('.sz').textContent = fmtSize(f.s) + (coarse ? ', 누르면 받아요' : ', 누르면 열려요');
    } else {
      a = el('<button type="button" class="ti-att ti-img" aria-label="사진 크게 보기"></button>');
      a.style.aspectRatio = f.w && f.h ? f.w + ' / ' + f.h : '4 / 3';   // 받기 전에도 자리를 그 크기로 잡아 둔다(사진이 와도 대화가 안 밀림)
      showImg(a, m.seq);
    }
    a.dataset.fseq = m.seq;
    if (m.text) bub.parentNode.insertBefore(a, bub); else bub.parentNode.replaceChild(a, bub);
  }
  function fileGet(seq) {
    var k = S.key + ':' + seq, c = FILES[k];
    if (c) return c.p;
    c = FILES[k] = {};
    c.p = read({ action: 'v_file', key: S.key, seq: seq }, 15000, FILE_MS).then(function (r) {
      if (!r || !r.ok || !r.b64) throw new Error((r && r.error) || 'nofile');
      c.t = r.t; c.n = r.n;
      if (r.t === 'application/pdf') {
        var bin = atob(r.b64), u = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        c.url = URL.createObjectURL(new Blob([u], { type: r.t }));
      } else c.url = 'data:' + r.t + ';base64,' + r.b64;
      return c;
    });
    c.p.catch(function () { delete FILES[k]; });   // 실패는 기억 안 함(다시 누르면 다시 받는다)
    return c.p;
  }
  function showImg(a, seq) {
    fileGet(seq).then(function (f) {
      var img = new Image(); img.alt = '사진';
      img.onload = function () { a.classList.add('ok'); };
      img.src = f.url; a.innerHTML = ''; a.appendChild(img);
    }, function () { a.classList.add('ok'); a.dataset.again = '1'; a.innerHTML = '<span class="ti-again">눌러서 다시 불러오기</span>'; });
  }
  function openFile(a) {
    var seq = +a.dataset.fseq, sz = a.querySelector('.sz'), was = sz && sz.textContent;
    if (a.dataset.again) { delete a.dataset.again; a.classList.remove('ok'); a.innerHTML = ''; showImg(a, seq); return; }
    if (sz) sz.innerHTML = '불러오는 중<span class="ldd"><i></i><i></i><i></i></span>';
    fileGet(seq).then(function (f) {
      if (sz) sz.textContent = was;
      if (f.t === 'application/pdf' && coarse) {   // 폰 = 받기(폰 브라우저는 창 안에서 PDF를 못 그린다) — 받은 파일은 폰의 PDF 앱이 연다
        var d = document.createElement('a'); d.href = f.url; d.download = f.n || '파일.pdf'; document.body.appendChild(d); d.click(); d.remove(); return;
      }
      viewer(f);
    }, function () { if (sz) sz.textContent = was; toast('파일을 불러오지 못했어요. 다시 눌러 주세요'); });
  }
  // 크게 보기 = 창 위 어두운 막(창 안이라 녹화 가림 그대로). 닫기 = X, 바깥 누르기, Esc, 뒤로(한 단계 — 창은 그대로, §4.11)
  var VW = null;
  function viewer(f) {
    if (!VW) {
      VW = el('<div class="ti-view" role="dialog" aria-label="첨부 크게 보기"><button type="button" class="ti-vx" aria-label="닫기">' + ICO.x + '</button><div class="ti-vb"></div></div>');
      VW.addEventListener('click', function (e) { if (e.target === VW || e.target.classList.contains('ti-vb') || e.target.closest('.ti-vx')) closeViewer(); });
      R.appendChild(VW);
    }
    var b = VW.querySelector('.ti-vb'); b.innerHTML = '';
    if (f.t === 'application/pdf') { var fr = document.createElement('iframe'); fr.title = f.n || 'PDF'; fr.src = f.url; b.appendChild(fr); }
    else { var im = new Image(); im.alt = '사진'; im.src = f.url; b.appendChild(im); }
    VW.classList.add('on');
    try { history.pushState({ tfinq: 1, tfv: 1 }, ''); } catch (e) {}   // /c/ 페이지도 뒤로 = 크게 보기만 닫기
    VW.querySelector('.ti-vx').focus();
  }
  function viewerOpen() { return !!(VW && VW.classList.contains('on')); }
  // 홈페이지 사진 뷰어(js/photo-viewer.js — 홍보지 크게 보기, 활동 글 사진)가 이 창 위에 떠 있나. PC는 창이 옆에 떠 있어 창을 연 채 그 뷰어를 열 수 있다.
  // 닫힐 때 .on이 0.28초 남아(사라지는 동안) popstate 리스너 순서와 상관없이 보인다 — .in은 뷰어 리스너가 먼저 돌면 이미 빠져 있어 안 씀(11-27)
  function photoViewerOn() { return !!document.querySelector('.tfpv.on'); }
  function closeViewer(fromPop) {
    if (!viewerOpen()) return;
    if (!fromPop && history.state && history.state.tfv) { history.back(); return; }   // 뒤로가기와 같은 길로 닫는다(기록 한 칸이 안 남게)
    VW.classList.remove('on'); VW.querySelector('.ti-vb').innerHTML = '';
  }
  function bindPending(m) {   // 보낸 응답보다 묻기가 먼저 온 경우 = 이미 그린 말풍선에 줄 번호만 붙인다
    var rows = TH.querySelectorAll('.ti-row.me:not([data-seq])');
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector('.ti-bub').textContent === m.text) { sentOk(rows[i], m.seq, m.at); return true; }
    }
    return false;
  }
  function sentOk(r, seq, at) {
    r.dataset.seq = seq; known[seq] = 1; r.classList.remove('pend');
    r.querySelector('.tm').textContent = hm(at);
    var n = r.querySelector('.ti-note'); if (n) n.remove();
    markRead();
  }
  function markRead() {
    [].forEach.call(TH.querySelectorAll('.ti-row.me[data-seq]'), function (r) { r.classList.toggle('isread', +r.dataset.seq <= S.read); });
  }
  function sys(text, cls) { var n = el('<div class="ti-sys ti-new' + (cls ? ' ' + cls : '') + '"></div>'); n.textContent = text; TH.appendChild(n); return n; }

  // ── 인사, 번호 카드, 모드 ──
  // 메일 모드 인사 = 한 말풍선 4줄(⑦ 10-15 유성 「메일 모드 = 인사 한 말풍선 4줄 + 안내 상자 그대로」 — 10-10의 두 말풍선을 합침. 줄 = 말풍선 폭에서 「답해/드릴게요」로 안 끊기게, 「:)」 = 첫 줄 ☺️와 안 겹치게)
  var GREET = { chat: '안녕하세요, 생각공작소예요.\n궁금한 점을 편하게 남겨 주세요 ☺️', mail: '안녕하세요, 생각공작소예요 ☺️\n지금은 채팅 시간이 아니에요\n문의를 남겨 주시면,\n문자로 답해 드릴게요 :)' };
  // 첫 화면 자주 묻는 질문 넷(⑦) — q = 질문, p = 문단(조각: 글자 = 문자열, 링크 = [글자, 주소]), btn = 답 끝 「신청폼 열기」. 글은 /contact, 받은함 자주 쓰는 답변과 같은 정본에서 나온다
  /* 문의답변 first 시작 (tools/문의답변/동기.js가 씀 — 글은 생각공작소 tools/문의답변/정본.js에서 고칠 것) */
  var FAQ = [{"q":"본인부담금은 얼마인가요?","p":[["소득 등급에 따라 달라져요. 등급은 바우처를 신청할 때 가구원 수와 건강보험료로 정해지고, 결과 문자나 통지서에 같이 나와요."],["서비스별, 등급별 금액은 홈페이지 ",["바우처 안내","/services#price"],"에 표로 정리해 두었어요. 등급이 나오면 알려 주세요. 한 달에 얼마인지 바로 안내드릴게요 :)"]],"btn":0},{"q":"선생님이 집으로 오는 건가요?","p":[["서비스마다 달라요. 오감쑥쑥과 정신건강 토탈케어는 선생님이 집으로 찾아가고, 아동청소년 심리지원은 센터에서 상담해요."],["어떤 서비스를 알아보시는지 알려 주시면, 횟수와 시간까지 함께 안내해 드릴게요."]],"btn":0},{"q":"바우처가 처음인데 어떻게 신청하나요?","p":[["거주하시는 동네 행정복지센터에서 신청하실 수 있어요. 필요한 서류는 서비스마다 달라서, 가시기 전에 행정복지센터에 전화로 한 번 물어보시면 좋아요."],["신청하시면 14일 안에 문자나 통지서로 결과가 오니, 결과 받으시면 저희에게 연락 주세요 ☺️"]],"btn":0},{"q":"신청하면 어떻게 진행되나요?","p":[["어떤 서비스인지, 거주하시는 동네 주변에 방문 가능하신 선생님이 계신지, 요일과 시간이 가능한지에 따라 달라서, 아래 신청폼에 일정과 시간을 넉넉히 적어 주시면 선생님 스케줄을 보고 연락드려요."],["신청하시는 분이 많아서 맞는 자리가 생길 때만 연락드리고 있어요. 양해 부탁드려요 🙏🏻"]],"btn":1}];
  /* 문의답변 first 끝 */
  function skel() {   // 모드·대화를 아직 모를 때 = 훑는 뼈대(§5.4)
    TH.innerHTML = '<div class="ti-sk" style="width:62%"></div><div class="ti-sk" style="width:48%;align-self:flex-end"></div><div class="ti-sk" style="width:70%"></div>';
    lastDay = ''; showChatLine();
  }
  function freshView() {
    TH.innerHTML = ''; lastDay = ''; known = {}; S.lastSeq = 0; S.rv = 0; S.read = 0; S.more = false; S.noteMode = '';
    dayIf(new Date().toISOString());
    var g = rowEl('them', GREET[S.mode === 'chat' ? 'chat' : 'mail'], '', false); g.classList.add('greet');
    var step = 0, rise = function (n) { if (!n) return; n.classList.add('ti-new'); n.style.animationDelay = (step++ * 0.1) + 's'; };   // 인사, 상자, 질문이 0.1초 간격(⑦ 10-15 — 합쳐 0.7초 안)
    rise(g);
    S.saidMail = S.mode !== 'chat';
    if (S.saidMail) {   // 메일 모드 = 인사 말풍선 1 + 안내 상자 1(유성 10-10 「전화번호를 넣어야하는 설명문구 같은게 없어서」, 10-15 말풍선 하나로)
      TH.appendChild(el('<div class="ti-nc ti-info"><div class="t1">창을 닫아도 답을 받을 수 있어요</div><div class="t2">휴대폰 번호를 남겨 주시면 문자로 답해 드려요.</div></div>'));
      rise(TH.lastElementChild);
    }
    rise(faqBox()); faqReopen();
    if (S.mode !== 'chat') R.classList.add('mailnew'); else showChatLine();
    if (S.mode !== 'chat' && TA.value.trim() && !$('#tiTa2').value) { $('#tiTa2').value = TA.value; TA.value = ''; }   // 뼈대 동안 채팅 칸에 쓴 글은 메일 칸으로 옮겨 준다
    if (S.mode === 'chat' && !S.hasPhone && !S.phonePending) { var nc = numCard(); nc.classList.remove('ti-new'); rise(nc); }
    if (S.phonePending && S.mode === 'chat') phoneDone(S.phonePending);
  }
  // 첫 화면 자주 묻는 질문 상자(⑦) — 하나를 열면 열려 있던 것은 닫힘(/contact와 같은 규칙). 연 질문 번호만 Clarity에(글 0 — inq_faq1~4)
  function faqBox() {
    if (!FAQ.length) return null;
    var box = el('<div class="ti-faq"><div class="ti-fh">자주 묻는 질문</div></div>');
    FAQ.forEach(function (f, i) {
      var qa = el('<div class="ti-fq"><button class="ti-fqb" type="button" aria-expanded="false"><span></span><i class="ic"></i></button><div class="ti-fa"><div class="ti-fai"></div></div></div>');
      qa.querySelector('.ti-fqb span').textContent = f.q;
      var body = qa.querySelector('.ti-fai');
      f.p.forEach(function (segs) {
        var p = document.createElement('p');
        segs.forEach(function (sg) {
          if (typeof sg === 'string') { p.appendChild(document.createTextNode(sg)); return; }
          var a = document.createElement('a'); a.href = sg[1]; a.textContent = sg[0]; p.appendChild(a);
          a.addEventListener('click', function (e) { faqGo(e, a, i); });
        });
        body.appendChild(p);
      });
      if (f.btn) {
        var b = el('<a class="ti-fbtn" href="/contact">신청폼 열기</a>');
        b.addEventListener('click', function (e) {   // /contact 위에 뜬 창이면 창만 닫고 신청폼(맨 위)으로 — 같은 페이지를 다시 열지 않게
          ev('inq_faq_form');
          if (!PAGE && /^\/contact(\.html)?$/.test(location.pathname)) { e.preventDefault(); requestClose(); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (x) { window.scrollTo(0, 0); } }
        });
        body.appendChild(b);
      }
      qa.querySelector('.ti-fqb').addEventListener('click', function () {
        var open = qa.classList.contains('open');
        [].forEach.call(box.querySelectorAll('.ti-fq'), function (o) { o.classList.remove('open'); o.querySelector('.ti-fqb').setAttribute('aria-expanded', 'false'); });
        if (!open) { qa.classList.add('open'); this.setAttribute('aria-expanded', 'true'); ev('inq_faq' + (i + 1)); }
      });
      box.appendChild(qa);
    });
    TH.appendChild(box); return box;
  }
  // 답 속 홈페이지 링크(유성 10-23 「바우처 안내 페이지로 이동 되어도 문의 채팅이 내려가지 않게 … '표'가 위치 될 수 있도록」)
  //   PC = 창이 오른쪽 아래 작은 칸이라 표와 같이 보인다 → 도착한 페이지가 창을 다시 연다(js/inquiry.js tf_inq_back, 열었던 질문도 열린 채)
  //   폰 = 창이 화면 전체라 다시 열면 표를 가린다 → 표만 보여 주고, 「문의하기」를 누르면 같은 질문이 열린 채로 돌아온다(10분)
  //   문자 링크·/ask 페이지 = 새 탭(그 페이지가 곧 대화라 떠나지 않게) / 이미 그 페이지 = 창은 그대로(폰은 내림) 두고 표로만
  function faqGo(e, a, i) {
    ev('inq_faq_link');
    if (PAGE) { a.target = '_blank'; a.rel = 'noopener'; return; }
    ss(K('tf_inq_faq'), JSON.stringify({ i: i, at: Date.now() }));
    var u = new URL(a.href, location.href);
    if (u.origin === location.origin && u.pathname.replace(/\.html$/, '') === location.pathname.replace(/\.html$/, '') && window.tfGoHash) {
      e.preventDefault(); if (mqPhone.matches) requestClose(); window.tfGoHash(u.hash); return;
    }
    if (!mqPhone.matches) ss('tf_inq_back', String(Date.now()));   // 저장 칸 이름 = js/inquiry.js와 같이(연습 화면도 같은 칸 — 그쪽이 demo를 따로 안다)
  }
  function faqReopen() {   // 링크로 떠났던 질문을 다시 열어 둔다(창을 새로 그릴 때 한 번)
    var f = null; try { f = JSON.parse(ss(K('tf_inq_faq')) || 'null'); } catch (x) {}
    ss(K('tf_inq_faq'), null);
    if (!f || !(Date.now() - f.at < 600000)) return;
    var q = TH.querySelectorAll('.ti-faq .ti-fq')[f.i]; if (!q) return;
    q.classList.add('open'); q.querySelector('.ti-fqb').setAttribute('aria-expanded', 'true');
    setTimeout(function () { if (q.isConnected) TH.scrollTop = Math.max(0, q.offsetTop - TH.offsetTop - 12); }, 360);   // 열림(0.3초) 뒤 그 질문이 위로 오게
  }
  function applyMode(m, noStore) {   // 머리 ON 표시 + 버튼 초록 점 + 3분 기억
    R.classList.toggle('chat', m === 'chat');
    if (!noStore) ss(K('tf_inq_mode'), JSON.stringify({ m: m, at: Date.now() }));
    if (window.tfInqSetLive) window.tfInqSetLive(m);
  }
  function setMode(m) {
    if (!m) return;
    var was = S.mode; S.mode = m; applyMode(m);
    if (m === 'chat') S.saidMail = false;   // 채팅을 거치면 다음 메일 전환 땐 가운데 안내 줄을 다시 띄운다
    if (!S.key && !S.sentFresh) {   // 아직 아무것도 안 보낸 새 문의 = 인사와 입력 칸을 모드에 맞게 다시
      if (was !== m) freshView();
      return;
    }
    showChatLine();   // 대화가 있으면 입력은 늘 채팅 칸
    noteForMode();
  }
  function noteForMode() {   // 메일 모드로 대화를 이어 가면 한 줄로 알린다(5차에 없던 상태 — 사전 계획 §4 ⑧ ⑨)
    var want = S.mode === 'mail' ? (S.hasPhone ? 'mailphone' : 'mail') : '';
    if (want === S.noteMode) return;
    var old = TH.querySelector('.ti-sys.mode'); if (old) old.remove();
    var oldNc = TH.querySelector('.ti-nc.bymode:not(.done)'); if (oldNc && want !== 'mail') oldNc.remove();
    S.noteMode = want;
    if (want === 'mailphone') { if (!S.saidMail) sys('지금은 채팅 시간이 아니에요\n이어서 남겨 주시면 문자로 답해 드릴게요 :)', 'mode'); }   // 채팅하다 메일로 바뀐 방 + 번호. 메일로 처음 연 방은 둘째 말풍선이 같은 말이라 안 띄움(유성 10-10 「중앙 글자 x 삭제」)
    // 메일 모드 + 번호 없음 = 번호 카드(이미 떠 있으면 그대로, 이 창에서 한 번만)
    else if (want === 'mail') { sys('지금은 채팅 시간이 아니에요', 'mode'); if (!TH.querySelector('.ti-nc:not(.ti-info)') && !S.mailNc) { S.mailNc = true; numCard(true); } }
    scrollEnd();
  }
  function numCard(byMode) {
    var c = el('<div class="ti-nc ti-new' + (byMode ? ' bymode' : '') + '"><div class="t1">창을 닫아도 답을 받을 수 있어요</div><div class="t2">휴대폰 번호를 남기면 문자로도 보내 드려요.</div>'
      + '<div class="ti-line"><input class="ti-inp" inputmode="numeric" placeholder="010-0000-0000" autocomplete="off"><button class="ti-dbtn" type="button">남기기</button></div></div>');
    TH.appendChild(c);
    var ph = c.querySelector('.ti-inp'), ok = c.querySelector('.ti-dbtn');
    ph.addEventListener('focus', function () { ph.dataset.fix = ph.value.replace(/\D/g, '').length === 11 ? '1' : ''; });
    ph.addEventListener('input', function () { ph.value = fmtPh(ph.value); ph.classList.remove('err');
      var full = ph.value.replace(/\D/g, '').length === 11; ok.classList.toggle('ready', full); if (full && !ph.dataset.fix) ph.blur(); });
    ok.addEventListener('click', function () {
      if (!ok.classList.contains('ready')) { shk(ok); ph.classList.add('err'); shk(ph); ph.focus(); return; }
      savePhone(ph.value, c);
    });
    return c;
  }
  function phoneDone(num, card) {
    var d = el('<div class="ti-nc done ti-new">' + ICO.ok + '<span></span></div>');
    d.querySelector('span:last-child').textContent = num + '로도 답을 보내 드릴게요';
    if (card) card.replaceWith(d); else TH.appendChild(d);
  }
  function savePhone(num, card) {
    ev('inq_phone');
    if (!S.key) { S.phonePending = num; phoneDone(num, card); return; }   // 아직 방이 없으면 첫 줄과 같이 보낸다
    var ok = card.querySelector('.ti-dbtn'); ok.disabled = true;
    var go = function (n) {
      return once({ action: 'v_phone', key: S.key, phone: num }).then(function (r) {
        if (r && r.ok) { S.hasPhone = true; phoneDone(r.phone || num, card); noteForMode(); return; }
        ok.disabled = false; if (r && r.code === 'gone') return gone(); toast((r && r.error) || '잠시 후 다시 해 주세요');
      }, function (x) { if (transient(x) && n < 1) return go(n + 1); ok.disabled = false; toast('연결이 잠깐 끊겼어요\n다시 눌러 주세요'); });
    };
    go(0);   // 같은 번호를 다시 써도 결과가 같아서 한 번 더 보내도 안전
  }

  // ── 보내기(채팅 칸) — 한 번에 하나씩, 응답을 못 받으면 결과만 묻는다 ──
  function doSend() {
    var v = TA.value.trim(); if (!v) return;
    if (!S.key && !consentAt()) { openSheet(); return; }
    TA.value = ''; ss(K('tf_inq_draft'), ''); $('.ti-send').classList.add('off'); autosize(TA, 120);
    if (!S.key) { S.sentFresh = true; showChatLine(); if (TH.querySelector('.ti-sk')) { TH.innerHTML = ''; lastDay = ''; } }
    hideResume(); dayIf(new Date().toISOString());   // 어제 대화에 오늘 보내면 「오늘」 줄부터(번호 카드는 5차처럼 인사 아래 제자리)
    var r = rowEl('me', v, '', true); r.classList.add('pend');
    scrollEnd(); lastChange = Date.now();
    queue.push({ text: v, row: r, cid: cid(), kind: 'chat' }); pump();
    ev('inq_send_chat');
  }
  function sendMail(text, phone) {   // 메일 모드 첫 문의(내용+번호) = 채팅과 똑같이 그 자리 말풍선, 입력은 바로 채팅 칸(유성 10-10 「별 다른 페이지로 이동되지 않게」)
    if (!consentAt()) { openSheet(); return; }
    S.sentFresh = true; S.phonePending = phone;
    var ta2 = $('#tiTa2'); ta2.value = ''; ss(K('tf_inq_draft2'), null); $('#tiPh2').value = ''; $('#tiMail').classList.add('gate'); autosize(ta2, 150);
    showChatLine();
    hideResume(); dayIf(new Date().toISOString());
    var r = rowEl('me', text, '', true); r.classList.add('pend');
    scrollEnd(); lastChange = Date.now();
    queue.push({ text: text, row: r, cid: cid(), kind: 'chat' }); pump();
    ev('inq_send_mail');
    if (!coarse) setTimeout(function () { TA.focus(); }, 60);
  }
  function pump() {
    if (sending || !queue.length) return;
    if (!S.key && !consentAt()) { openSheet(); return; }   // 동의 없이는 첫 줄을 안 보낸다(동의하면 이어서)
    var job = sending = queue.shift(), done = false, t0 = Date.now(), blank = 0, timer = 0;
    var body = { action: 'v_send', text: job.text, cid: job.cid, src: SRC || (PAGE ? 'c' : (location.pathname || '/')) };
    if (S.key) body.key = S.key;
    else { body.consent = { ver: CONSENT_VER, at: consentAt() }; if (job.phone || S.phonePending) body.phone = job.phone || S.phonePending; }
    var hp = $('.ti-hpx'); if (hp && hp.value) body.hp = hp.value;
    var lim = DEMO ? { blank: 2, total: 20000, late: 3000 } : { blank: 12, total: 240000, late: 45000 };
    var sendErr = '', quiet = 0, asking = false;   // sendErr = 보내기가 화면 쪽 오류로 끝남('html' 구글 HTML · 'net' 끊김, 시한) · quiet = 그 뒤 하는 중(run) 없이 지난 결과 묻기 수
    if (!S.key) ss(K('tf_inq_pcid'), job.cid + '|' + t0);   // 첫 줄 = 보내기 **전에** 작업 번호를 적어 둔다(11-18 감사 F-03 — 보내는 1~5초에 새로고침, 페이지 이동이면 열쇠도 번호도 없었다). 성공, 거절이면 지움
    function finish(res, unknown) {
      if (done) return; done = true; clearInterval(timer); sending = null;
      if (unknown) {
        if (!S.key) ss(K('tf_inq_pcid'), job.cid + '|' + Date.now());   // 첫 줄이면 다음에 창을 열 때 이 번호로 방을 찾아 본다(10분)
        failed(job, '', true);
      }
      else if (res && res.ok) {
        ss(K('tf_inq_pcid'), null);
        if (res.key && !S.key) setKey(res.key);
        if (body.phone) { S.hasPhone = true; S.phonePending = ''; }
        if (res.mode) setMode(res.mode);
        if (job.row) sentOk(job.row, res.seq, res.at);   // lastSeq는 안 올린다 — 그 사이 온 행정 줄을 묻기가 놓치지 않게(묻기·불러오기만 올림)
      } else {
        if (res && res.code === 'gone') { gone(); return; }
        if (res && res.code === 'consent') setConsent('');   // 동의 판이 바뀌었다 = 다시 받는다
        ss(K('tf_inq_pcid'), null);   // 서버가 거절 = 그 번호로 찾을 방 없음
        failed(job, (res && res.error) || '', false);
      }
      pump(); schedule(true);
    }
    // 보내기 = 한 번만. 화면 쪽 오류(끊김, 시한, 구글 HTML)로는 「못 보냈어요」라 하지 않는다 = 서버가 받았는지 모름 → 끝은 결과 묻기가 낸다(감사 F-04, F-05).
    //   「못 보냈어요」(새 번호로 다시)는 서버가 낸 거절에서만 — 화면 쪽 오류는 「결과를 아직 못 받았어요」(같은 번호로 다시 = 두 번 안 감)
    once(body).then(function (r) { if (r && r.code === 'run') return; finish(r); }, function (x) { sendErr = String(x && x.message) === 'BAD_REPLY' ? 'html' : 'net'; });
    // 결과 묻기 = 5초마다 한 번에 하나. 전체 상한(4분)은 매 차례 맨 앞에서 재되 끝내기 전에 한 번은 묻는다
    //   = 묻기가 계속 실패해도(망 끊김) 끝나고(받은함 askJob과 같은 약속), 보내는 중 앱을 바꿨다 돌아와도 닿은 글은 성공으로
    timer = setInterval(function () {
      if (done || asking) return;
      var over = Date.now() - t0 > lim.total;
      asking = true;
      once({ action: 'v_job', cid: job.cid }).then(function (r) {
        asking = false; if (done) return;
        if (r && r.state === 'done') return finish(r.result);
        if (r) { blank = r.state === 'none' ? blank + 1 : 0; quiet = r.state === 'run' ? 0 : quiet + 1; }
        if (over || blank >= lim.blank || gaveUp()) finish(null, true);
      }, function () { asking = false; if (done) return; quiet++; if (over || gaveUp()) finish(null, true); });
    }, DEMO ? 1500 : 5000);
    // 보내기가 화면 쪽 오류로 끝났고 서버에도 「하는 중」이 안 보인다 = 못 나갔을 가능성이 크다 → 1분(기록 없음 12번)을 다 기다리지 않는다.
    //   구글 HTML = 그 요청은 구글에서 끝났다 → 기록 없음 두 번이면 / 끊김, 시한 = 아직 길 위일 수 있다(구글 응답 최대 43초 실측) → 보낸 지 45초 뒤.
    //   같은 번호로 다시 보내도 두 번 안 가지만, 26 _job_은 번호 확인과 적기가 잠금 밖이라 원래 요청과 **같은 순간에** 시작하면 둘 다 돈다 → 45초는 그 틈을 피하는 값
    function gaveUp() { return !!sendErr && quiet >= 2 && (sendErr === 'html' ? blank >= 2 : Date.now() - t0 >= lim.late); }
  }
  // 빨강 없이(§4.5 되돌릴 수 있는 실패). 두 갈래:
  //   unknown = 응답을 못 받음(서버가 받았는지 모름) → 「다시 보내기」는 **같은 작업 번호** = 이미 받았으면 그 결과만 온다(두 번 안 감)
  //   서버가 거절(busy·long·err 등) → 「다시 보내기」는 새 번호(거절 결과가 그 번호에 10분 남아 있어서)
  function failed(job, msg, unknown) {
    var r = job.row; if (!r) return;
    var old = r.querySelector('.ti-note'); if (old) old.remove();
    var n = el('<div class="ti-note"></div>'); n.appendChild(document.createTextNode(unknown ? '결과를 아직 못 받았어요' : '못 보냈어요'));
    var b = document.createElement('button'); b.type = 'button'; b.textContent = '다시 보내기'; n.appendChild(b);
    b.addEventListener('click', function () { n.remove(); queue.push({ text: job.text, row: r, cid: unknown ? job.cid : cid(), kind: 'chat' }); pump(); });
    if (!unknown && msg) toast(msg);
    r.querySelector('.ti-bw').appendChild(n);
  }
  function setKey(k) { S.key = k; S.loaded = k; ls(K('tf_inq_key'), k); }

  // ── 이어보기 · 묻기 ──
  function loadRoom() {
    TH.innerHTML = '<div class="ti-sk" style="width:62%"></div><div class="ti-sk" style="width:48%;align-self:flex-end"></div><div class="ti-sk" style="width:70%"></div>';
    showChatLine();
    first({ action: 'v_load', key: S.key }).then(function (r) {
      if (!r || !r.ok) { if (r && r.code === 'gone') return gone(); return loadFail(); }
      TH.innerHTML = ''; lastDay = ''; known = {}; S.lastSeq = 0; S.noteMode = ''; S.saidMail = false;   // 이어보기엔 첫 화면 말풍선이 없음
      S.hasPhone = !!r.hasPhone; S.more = !!r.more; S.read = r.read || 0; S.loaded = S.key; S.rv = +r.rcn || 0; S.ev = typeof r.ev === 'string' ? r.ev : '';
      (r.msgs || []).forEach(function (m) { addMsg(m, false); });
      if (+r.upto > S.lastSeq) S.lastSeq = +r.upto;   // 마지막 줄이 거둔 줄이면(10-12) 그 번호까지 받은 것으로
      markRead(); setMode(r.mode || S.mode || 'mail'); noteForMode(); scrollEnd();
      lastChange = Date.now(); schedule(true);
    }, loadFail);
  }
  function loadFail() {   // §4.5 일시 오류 = 빨강 없음 + 주액션 하나
    TH.innerHTML = '';
    var g = el('<div class="ti-gone"><b>대화를 아직 못 불러왔어요</b><p>인터넷이 느리면 조금 더 걸려요</p><button class="ti-btn" type="button"><span class="ti-bl">다시 불러오기</span></button></div>');
    ripple(g.querySelector('.ti-btn')); g.querySelector('.ti-btn').addEventListener('click', loadRoom); TH.appendChild(g);
  }
  function gone() {
    ls(K('tf_inq_key'), null); S.key = ''; S.loaded = ''; S.sentFresh = false; queue = []; clearTimeout(pollT);
    TH.innerHTML = ''; showChatLine();
    var g = el('<div class="ti-gone"><b>대화를 찾을 수 없어요</b><p>마지막 대화 뒤 1년이 지나면 지워져요</p><button class="ti-btn" type="button"><span class="ti-bl">' + (PAGE ? '홈페이지로 가기' : '새로 문의하기') + '</span></button></div>');
    ripple(g.querySelector('.ti-btn'));
    g.querySelector('.ti-btn').addEventListener('click', function () { if (PAGE) { location.href = '/'; return; } fresh(); });
    TH.appendChild(g);
  }
  function loadMore() {   // 위로 올리면 이전 50줄 — 따로 그린 뒤 맨 앞에 붙이고, 이음매(같은 날 줄·같은 쪽 묶음)만 고친다
    var first = TH.querySelector('.ti-row[data-seq]'); if (!first) return;
    S.loadingMore = true;
    read({ action: 'v_load', key: S.key, before: +first.dataset.seq }).then(function (r) {
      S.loadingMore = false; if (!r || !r.ok) return;
      S.more = !!r.more;
      var head = TH.firstElementChild, saveDay = lastDay, box = document.createElement('div');
      HOST = box; lastDay = '';
      (r.msgs || []).forEach(function (m) { if (known[m.seq]) return; known[m.seq] = 1; dayIf(m.at); var rr = rowEl(m.who === 'v' ? 'me' : 'them', m.text, m.at, false); rr.dataset.seq = m.seq; if (m.file) attach(rr, m); });
      HOST = TH; var olderDay = lastDay; lastDay = saveDay;
      if (!box.firstChild) return;
      var h0 = TH.scrollHeight, top0 = TH.scrollTop, tail = box.lastElementChild;
      if (head && head.classList.contains('ti-day') && olderDay === dayKeyOfLabel(head)) { var nx = head.nextElementSibling; head.remove(); head = nx; }
      if (head && tail && head.classList.contains('ti-row') && tail.classList.contains('ti-row') && sideOf(head) === sideOf(tail)) {
        tail.classList.remove('last'); head.classList.add('cont'); var w = head.querySelector('.ti-who'); if (w) w.remove();
      }
      while (box.firstChild) TH.insertBefore(box.firstChild, head || null);
      markRead(); TH.scrollTop = top0 + (TH.scrollHeight - h0);
    }, function () { S.loadingMore = false; });
  }
  function dayKeyOfLabel(n) { return n.dataset.k || ''; }
  function schedule(now) {
    clearTimeout(pollT);
    if (!S.open || !S.key || document.hidden) return;
    var idle = Date.now() - lastChange;
    if (idle > STOP_AFTER) { showResume(); return; }
    pollT = setTimeout(poll, now ? 0 : idle > SLOW_AFTER ? T_SLOW : T_LIVE);
  }
  function poll() {
    if (polling || !S.open || !S.key || document.hidden) return;
    polling = true;
    once({ action: 'v_poll', key: S.key, after: S.lastSeq, rv: S.rv, ev: S.ev }).then(function (r) {
      if (!r) return;
      if (r.code === 'gone') { gone(); return; }
      if (!r.ok) return;
      if (r.mode && r.mode !== S.mode) setMode(r.mode);
      var atEnd = TH.scrollTop + TH.clientHeight >= TH.scrollHeight - 40;
      if (r.msgs && r.msgs.length) { r.msgs.forEach(function (m) { addMsg(m, true); }); if (atEnd) scrollEnd(); }
      if (r.rc && r.rc.length) dropRecalled(r.rc);   // 거둔 답장(10-12) — 이미 그린 줄도
      if (r.ed && r.ed.length) editedLines(r.ed);   // 고친 답장(10-23) — 글만 바꾼다
      if (typeof r.ev === 'string') S.ev = r.ev;
      if (+r.upto > S.lastSeq) S.lastSeq = +r.upto;
      if (typeof r.read === 'number' && r.read !== S.read) { S.read = r.read; markRead(); }
    }).then(pollEnd, pollEnd);
  }
  function pollEnd() { polling = false; schedule(); }   // 성공, 실패, 처리 중 예외 모두 = 끝에서 늘 풀고 다음을 건다(11-18 감사 F-05 — 전엔 처리기가 던지면 묻기가 영영 멈췄다)
  var resumeEl = null;
  function showResume() {
    if (resumeEl) return;
    resumeEl = el('<button type="button" class="ti-resume ti-new">새 답장 보기</button>');
    resumeEl.addEventListener('click', function () { lastChange = Date.now(); hideResume(); poll(); });
    TH.appendChild(resumeEl); scrollEnd();
  }
  function hideResume() { if (resumeEl) { resumeEl.remove(); resumeEl = null; } }

  // ── 창 열기·닫기 ──
  function openSheet() { if (mqPhone.matches && !PAGE) vpCover(true); var d = $('.ti-dim'), s = $('.ti-sheet'); d.classList.add('on'); s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); }
  function needCs(t) {   // 동의 전 새 문의의 입력 칸, 번호 칸인가(열쇠 있는 대화 = 이미 동의함)
    return !!t && !S.key && !consentAt() && /^(TEXTAREA|INPUT)$/.test(t.tagName) && !t.classList.contains('ti-hpx') && R.contains(t);
  }
  function csGate(t) { if (!needCs(t)) return false; S.csEl = t; if (!$('.ti-sheet.on')) openSheet(); return true; }
  function closeSheet() { vpCover(false); $('.ti-dim').classList.remove('on'); $('.ti-sheet').classList.remove('on'); }
  function fresh() {
    S.key = ''; S.sentFresh = false; S.hasPhone = false;
    var c = null; try { c = JSON.parse(ss(K('tf_inq_mode')) || 'null'); } catch (e) {}
    if (c && Date.now() - c.at < 180000) { S.mode = c.m; applyMode(c.m, true); freshView(); }
    else {   // 모드를 모르면 뼈대 → 답이 오면 그 모드로 한 번만 그린다(메일 칸이 떴다가 채팅 칸으로 바뀌는 깜빡임 없게). 못 받으면 메일(안전한 쪽)
      S.mode = ''; skel();
      first({ action: 'v_mode' }).then(function (r) { return r && r.mode; }, function () { return ''; }).then(function (m) {
        if (S.key || S.sentFresh || S.mode) return;
        S.mode = m || 'mail'; applyMode(S.mode, !m); freshView();
      });
    }
  }
  var recT = 0;
  function recover() {   // 첫 줄을 보냈는데 결과를 못 받았다(창 닫기, 새로고침, 페이지 이동 — 번호는 보내기 전에 적힌다) = 그 작업 번호로 방 열쇠를 찾아 본다(서버가 10분 기억)
    clearTimeout(recT);
    var pc = (ss(K('tf_inq_pcid')) || '').split('|');
    if (!pc[0] || !(Date.now() - +pc[1] < 600000)) { ss(K('tf_inq_pcid'), null); return; }
    var again = function () { if (S.open && !S.key && !S.sentFresh) recT = setTimeout(recover, 5000); };   // 하는 중, 아직 길 위, 묻기 실패 = 창이 열려 있는 동안 5초 뒤 다시(10분이 지나면 위에서 끝)
    read({ action: 'v_job', cid: pc[0] }).then(function (r) {
      if (S.key || S.sentFresh) return;   // 그 사이 새로 보냈거나 열쇠가 생겼다 = 옛 결과로 창을 바꾸지 않는다
      if (!r || r.state === 'run' || (r.state === 'none' && Date.now() - +pc[1] < 60000)) return again();   // 기록 없음도 보낸 지 1분 안이면 버리지 않는다(요청이 아직 길 위일 수 있다 — 11-18 감사 F-03)
      ss(K('tf_inq_pcid'), null);
      var x = r.result; if (r.state !== 'done' || !x || !x.ok || !x.key) return;
      setKey(x.key); S.loaded = ''; S.sentFresh = true; loadRoom();
    }, again);
  }
  function open(opts) {
    opts = opts || {};
    GAS = opts.gas || GAS; DEMO = !!opts.demo; PAGE = !!opts.page; SRC = opts.src || '';
    if (!R) { build(); if (DEMO) demoPanel(); }
    if (S.open) return;
    originToBtn();
    S.open = true; R.classList.add('on'); R.classList.toggle('page', PAGE);
    document.documentElement.classList.add('tfinq-open'); if (PAGE) document.documentElement.classList.add('tfinq-page');
    if (!PAGE) { try { history.pushState({ tfinq: 1 }, ''); } catch (e) {} }
    ev('inq_open');
    if (opts.key && opts.key !== ls(K('tf_inq_key'))) { ls(K('tf_inq_key'), opts.key); S.loaded = ''; }   // 문자 링크 열쇠가 이 기기 열쇠보다 우선
    S.key = opts.key || ls(K('tf_inq_key')) || S.key || '';   // 저장이 막힌 브라우저(사생활 보호)는 이 창 안에서만 기억
    PRE = opts.pre || null;   // 아래 첫 읽기만 쓴다(못 쓰면 버림 — 다음 열기·다시 불러오기는 보통 읽기)
    if (S.key && S.loaded === S.key) { lastChange = Date.now(); schedule(true); }
    else if (S.key) loadRoom();
    else if (!S.sentFresh) { fresh(); recover(); }
    PRE = null;
    requestAnimationFrame(fitVV);
    autosize(TA, 120); $('.ti-send').classList.toggle('off', !TA.value.trim());
    if (!coarse && consentAt()) setTimeout(function () { if (S.open) (R.classList.contains('mailnew') ? $('#tiTa2') : TA).focus({ preventScroll: true }); }, 380);   // PC = 바로 칠 수 있게(폰은 키보드가 화면을 덮으니 안 함)
  }
  function requestClose() { if (!PAGE && history.state && history.state.tfinq) history.back(); else doClose(); }
  function doClose() {
    if (!S.open) return;
    S.open = false; clearTimeout(pollT); clearTimeout(recT); hideResume();
    if (viewerOpen()) { VW.classList.remove('on'); VW.querySelector('.ti-vb').innerHTML = ''; }
    R.classList.remove('on'); closeSheet();
    document.documentElement.classList.remove('tfinq-open'); vpCover(false);
    P.style.height = ''; P.style.top = ''; R.classList.remove('kb'); originToBtn();
    if (document.activeElement && R.contains(document.activeElement)) document.activeElement.blur();
  }
  function originToBtn() {   // 폰 = 창이 「문의하기」(왼쪽 아래)에서 나오고 그리로 들어감(유성 10-10 「좌하단으로 내려가야해」). PC·문자 링크 페이지는 CSS 값
    if (!P) return;
    var b = document.getElementById('tfInqBtn'), r = b && mqPhone.matches && !PAGE ? b.getBoundingClientRect() : null;
    P.style.transformOrigin = r && r.width ? Math.round(r.left + r.width / 2) + 'px ' + Math.round(r.top + r.height / 2) + 'px' : '';
  }

  // ── 연습 화면(?inq=demo — 서버 없이, 수집 0) ──
  // 서버 규칙을 그대로 흉내: 작업 번호(cid)를 처음 보면 run → 끝나면 결과, 같은 번호가 또 오면 실행 안 하고 run/결과만
  var F = { mode: 'chat', rooms: {}, slow: false, lost: false, fail: false, jobs: {}, blobs: {} };
  function fake(b) {
    var wait = function (ms, v) { return new Promise(function (ok) { setTimeout(function () { ok(v); }, ms); }); };
    var broken = function (ms) { return new Promise(function (ok, no) { setTimeout(function () { no(new Error('BAD_REPLY')); }, ms); }); };
    var now = new Date().toISOString(), room = F.rooms[b.key];
    if (b.action === 'v_mode') return wait(500, { ok: true, mode: F.mode });
    if (b.action === 'v_job') { var j = F.jobs[b.cid]; return wait(300, !j ? { ok: true, state: 'none' } : j === 'run' ? { ok: true, state: 'run' } : { ok: true, state: 'done', result: j }); }
    if (b.action === 'v_send') {
      if (F.lost) { F.lost = false; return broken(1500); }   // 요청이 서버에 안 닿음 = 기록 없음 → 화면은 「결과를 아직 못 받았어요」
      if (b.cid && F.jobs[b.cid]) return wait(300, F.jobs[b.cid] === 'run' ? { ok: false, code: 'run' } : F.jobs[b.cid]);
      if (b.cid) F.jobs[b.cid] = 'run';
      var res;
      if (F.fail) { F.fail = false; res = { ok: false, code: 'busy', error: '지금 문의가 많아요. 잠시 후 다시 보내 주세요' }; }
      else if (b.key && !room) res = { ok: false, code: 'gone', error: '대화를 찾을 수 없어요' };
      else {
        if (!room) { var k = 'demo' + Math.random().toString(36).slice(2, 10); room = F.rooms[k] = { key: k, msgs: [], read: 0, phone: b.phone || '' }; }
        var m = { seq: room.msgs.length + 1, at: now, who: 'v', text: b.text }; room.msgs.push(m);
        res = { ok: true, key: room.key, seq: m.seq, at: now, mode: F.mode };
      }
      if (F.slow) { F.slow = false; setTimeout(function () { F.jobs[b.cid] = res; }, 4000); return broken(1500); }   // 서버는 받았는데 응답을 놓침 → 결과 묻기로 늦게 성공
      F.jobs[b.cid] = res; return wait(700, res);
    }
    if (!room) return wait(300, { ok: false, code: 'gone' });
    if (b.action === 'v_phone') { room.phone = b.phone; return wait(500, { ok: true, phone: fmtPh(b.phone) }); }
    if (b.action === 'v_load') return wait(900, { ok: true, msgs: room.msgs.slice(-50), read: room.read, hasPhone: !!room.phone, more: false, mode: F.mode });
    if (b.action === 'v_file') { var fb = F.blobs[room.key + ':' + b.seq], fm = room.msgs[+b.seq - 1]; return wait(1200, fb && fm ? { ok: true, n: fm.file.n, t: fm.file.t, b64: fb } : { ok: false, code: 'nofile' }); }
    if (b.action === 'v_poll') { var news = room.msgs.filter(function (x) { return x.seq > (b.after || 0); }); return wait(250, news.length ? { ok: true, msgs: news, read: room.read, mode: F.mode } : { ok: true, same: true, read: room.read, mode: F.mode }); }
    return wait(200, { ok: false });
  }
  function demoRoom() { var k = ls(K('tf_inq_key')) || S.key; return k && F.rooms[k]; }
  function demoFile(kind) {   // 연습 첨부 = 이 자리에서 그린 사진(캔버스) / 한 쪽짜리 PDF — 서버·네트워크 0
    var r = demoRoom(); if (!r) return;
    var b64, f;
    if (kind === 'img') {
      var c = document.createElement('canvas'); c.width = 900; c.height = 1200; var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 900, 1200);
      g.addColorStop(0, '#e8f3ec'); g.addColorStop(1, '#3a8a5f'); x.fillStyle = g; x.fillRect(0, 0, 900, 1200);
      x.fillStyle = '#fff'; x.font = 'bold 72px sans-serif'; x.fillText('연습 사진', 80, 160);
      b64 = c.toDataURL('image/jpeg', 0.85).split(',')[1];
      f = { n: '사진.jpg', t: 'image/jpeg', s: Math.round(b64.length * 3 / 4), w: 900, h: 1200 };
    } else {
      var pdf = '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length 39>>stream\nBT /F1 36 Tf 72 740 Td (Demo PDF) Tj ET\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF';
      b64 = btoa(pdf); f = { n: '10월 안내문.pdf', t: 'application/pdf', s: pdf.length };
    }
    r.read = r.msgs.length;
    var seq = r.msgs.length + 1; F.blobs[r.key + ':' + seq] = b64;
    r.msgs.push({ seq: seq, at: new Date().toISOString(), who: 's', text: kind === 'img' ? '' : '안내문 보내 드려요', file: f });
  }
  function demoPanel() {
    var d = el('<div class="ti-demo"><b>연습 화면(서버 없음, 수집 0) 접기</b></div>');
    d.firstChild.addEventListener('click', function () { d.classList.toggle('min'); d.firstChild.textContent = d.classList.contains('min') ? '연습 펴기' : '연습 화면(서버 없음, 수집 0) 접기'; });
    var add = function (label, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', function () { fn(b); }); d.appendChild(b); return b; };
    var mc = add('채팅 모드', function () { F.mode = 'chat'; mc.classList.add('on'); mm.classList.remove('on'); }), mm = add('메일 모드(퇴근)', function () { F.mode = 'mail'; mm.classList.add('on'); mc.classList.remove('on'); });
    mc.classList.add('on');
    add('처음부터', function () {
      ls(K('tf_inq_key'), null); setConsent(''); ss(K('tf_inq_mode'), null); ss(K('tf_inq_pcid'), null);
      queue = []; S.phonePending = ''; S.mailNc = false; S.loaded = ''; S.hasPhone = false; clearTimeout(pollT); hideResume();
      $('#tiTa2').value = ''; $('#tiPh2').value = ''; $('#tiMail').classList.add('gate'); fresh();
    });
    add('답장 오기', function () { var r = demoRoom(); if (!r) return; r.read = r.msgs.length; r.msgs.push({ seq: r.msgs.length + 1, at: new Date().toISOString(), who: 's', text: r.msgs.length < 3 ? '안녕하세요, 확인했어요.\n신청은 여기서 해 주세요 think-factory.kr/contact' : '네, 확인하고 다시 알려 드릴게요.' }); });
    add('사진 답장 오기', function () { demoFile('img'); });
    add('PDF 답장 오기', function () { demoFile('pdf'); });
    add('읽음', function () { var r = demoRoom(); if (r) r.read = r.msgs.length; });
    add('다음 보내기 = 응답 놓침(늦게 성공)', function () { F.slow = true; });
    add('다음 보내기 = 안 닿음', function () { F.lost = true; });
    add('다음 보내기 = 거절', function () { F.fail = true; });
    add('대화 지워짐', function () { var k = ls(K('tf_inq_key')) || S.key; if (k) delete F.rooms[k]; });
    add('창 닫고 다시 열기', function () { requestClose(); setTimeout(function () { open({ gas: GAS, demo: true }); }, 500); });
    R.appendChild(d);
  }

  window.tfInqPane = { open: open, close: requestClose, _t: { linkify: linkify, fmtPh: fmtPh, hm: hm, dayLabel: dayLabel, URL_RE: URL_RE } };
})();
/* 숫자 칸(전화, 생년월일) 가운데를 고쳐도 커서가 그 자리에 남게(유성 12-31 「커서가 맨 뒤로 가버려」) — 칸마다 있는 자동 줄 긋기가 값을 통째로 다시 써서 커서가 끝으로 튄다.
   자동 줄 긋기 앞(capture)에 커서 앞 숫자 개수를 세고, 뒤(bubble)에 그만큼 뒤로 되돌린다. 줄표나 점을 지우면 그 앞 숫자를 지운다. 같은 블록 = 06, 09, 14, 16, 22, kr recommend/mail, result, safety, js/inquiry-pane.js */
(function(){
  var st = null;
  function ok(e){ return !!e && e.tagName === 'INPUT' && (e.type === 'tel' || (e.type === 'text' && e.getAttribute('inputmode') === 'numeric')); }
  function dig(s){ return String(s || '').replace(/\D/g, ''); }
  document.addEventListener('focusin', function(e){ if (ok(e.target)) e.target._pv = e.target.value; });
  document.addEventListener('input', function(e){
    var el = e.target; st = null; if (!ok(el)) return;
    var v = el.value, p = el.selectionStart; if (p === null || p >= v.length) return;
    var n = dig(v.slice(0, p)).length;
    if (e.inputType === 'deleteContentBackward' && n > 0 && v.length < (el._pv || '').length && dig(v) === dig(el._pv)) {
      var i = p - 1; while (i >= 0 && !/\d/.test(v[i])) i--;
      el.value = v.slice(0, i) + v.slice(i + 1); n--;
    }
    st = { el: el, n: n };
  }, true);
  document.addEventListener('input', function(e){
    var el = e.target; if (!ok(el)) return; el._pv = el.value;
    if (st && st.el === el && document.activeElement === el) { var i = 0, c = 0; while (c < st.n && i < el.value.length) { if (/\d/.test(el.value[i])) c++; i++; } try { el.setSelectionRange(i, i); } catch (x) {} }
    st = null;
  });
})();
