/* 반출납 겉 페이지(q/index.html)가 띄우는 「위치를 켜 주세요」 안내 — 아이폰 사파리 26, 세로, 이 사이트 위치가 막힌 때만.
   왜 겉에서 그리나: 앱은 구글 칸 안이라 그림이 칸 끝에서 잘린다. 초록 파장은 사파리 막대와 작은 창 뒤까지 나가야 한다.
   모양과 숫자의 바탕 = 같은 폴더 check/real.html 13판(진짜 사파리 창을 재서 맞춤). 숫자를 고치면 시험(갇힘, 원본되감기, 겉안내)을 다시 돌린다.
   쓰는 법: IosGuide.show(새로 열 차례에 부를 함수, 켠 것을 알았을 때, 못 그렸을 때) / IosGuide.hide(). 못 쓰는 폰에서는 IosGuide = null */
window.IosGuide=(function(){
var ua=navigator.userAgent;
if(!/iPhone/.test(ua)||!(+((ua.match(/Version\/(\d+)/)||[])[1]||0)>=26)||/CriOS|FxiOS|EdgiOS|KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|Line\//.test(ua)||!navigator.permissions||!window.MessageChannel||!Element.prototype.animate)return null;
var CSS=[
`html.gdon{height:100%;overflow:hidden;background:#292929;overscroll-behavior:none}html.gdon body{background:#292929}`,
`#gd{--g:#3a8a5f;position:absolute;z-index:9;left:0;right:0;top:0;height:130lvh;overflow:hidden;background:#292929;touch-action:none;font-family:"Pretendard Variable",Pretendard,-apple-system,sans-serif;color:#fff;letter-spacing:-.3px;line-height:1.3;word-break:keep-all;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#gd *{box-sizing:border-box}`,
`#gu{position:absolute;inset:0;overflow:hidden;pointer-events:none}#ga{position:fixed;inset:0}#gm{position:fixed;left:0;top:0}.pg{position:absolute;inset:0}.mv .pg{animation:pg .32s ease-out}@keyframes pg{from{opacity:0}}`,
`.say{position:absolute;left:0;right:0;text-align:center;font-size:28.8px;font-weight:800;letter-spacing:-.9px;line-height:1.4}`,
`.gi{overflow:visible;width:.9em;height:.9em;vertical-align:-.1em;margin:0 .09em 0 .04em}.gi>circle{fill:#e5e8eb}`,
`.arr{position:absolute;left:0;top:0;overflow:visible;fill:none;stroke:#fff;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;pointer-events:none;animation:nu 1.5s infinite ease-in-out}@keyframes nu{50%{transform:translateY(var(--d,-9px))}}`,
`.rip{position:absolute;pointer-events:none}.rip i{position:absolute;left:-120px;top:-120px;width:240px;height:240px;border-radius:50%;border:7px solid #4fd37f;background:radial-gradient(circle,rgba(79,211,127,.5),rgba(79,211,127,.12) 70%);animation:rip 2.4s infinite cubic-bezier(.2,.5,.4,1);opacity:0}.rip i:nth-child(2){animation-delay:.8s}.rip i:nth-child(3){animation-delay:1.6s}.rip.b i{left:-110px;top:-110px;width:220px;height:220px;background:radial-gradient(circle,rgba(79,211,127,.9),rgba(79,211,127,.3) 70%)}@keyframes rip{0%{transform:scale(.25);opacity:0}15%{opacity:.95}100%{transform:scale(1);opacity:0}}`,
`.chk{position:absolute;left:50%;margin-left:-46px;width:92px;height:92px;border-radius:50%;background:var(--g);display:flex;align-items:center;justify-content:center;animation:up .3s}.chk svg{width:52px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}@keyframes up{from{transform:translateY(24px);opacity:0}}`,
`.fm{position:absolute;z-index:2;border-radius:20px;overflow:hidden;background:#191f28;box-shadow:0 0 0 2px rgba(255,255,255,.28),0 8px 28px rgba(0,0,0,.4);opacity:0;visibility:hidden}.fm.on{opacity:1;visibility:visible}.mv .fm{transition:opacity .32s,visibility 0s .32s}.mv .fm.on{transition:opacity .32s}`,
`.fs{position:absolute;left:0;top:0;width:360px;height:430px;transform-origin:0 0;color:#000;font-size:17px}.fs>*,.fv>*{position:absolute;left:0;top:0;transform-origin:0 0}.fv{width:360px;height:340px;overflow:hidden;background:#292929}`,
`.fr0{width:390px;background:#f1f1f6;box-shadow:3px 0 0 #f1f1f6}.fr0::after{content:"";position:absolute;left:0;right:-3px;top:calc(100% - 2px);height:122px;background:#f1f1f6}.fp{width:390px;height:290px}.fq{width:390px;height:100px}`,
`.fq div{position:absolute;left:16px;right:16px;top:28px;height:44px;border-radius:22px;background:#3b3b3b;box-shadow:inset 0 0 0 1px #5a5a5a;color:#fff;font-weight:500;display:flex;align-items:center;justify-content:center}.fq i{position:absolute;left:3px;top:3px;width:38px;height:38px;border-radius:50%;background:#2f7d54;box-shadow:0 0 0 4px #4fd37f}.fq svg{position:absolute;fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round}`,
`.fs>.fl{left:150px;width:196px;height:166px;padding:8px 0;border-radius:28px;overflow:hidden;background:#fff;font-size:26px;font-weight:600;box-shadow:0 10px 50px rgba(0,0,0,.28)}.fl div{position:relative;height:50px;display:flex;align-items:center;padding-left:50px}.fl .k::before{content:'✓';position:absolute;left:18px}.fl i{position:absolute;left:0;right:0;top:-1px;bottom:-8px;padding:0 0 7px 50px;display:flex;align-items:center;font-style:normal;background:#d9f2e3}`,
`.fh i{position:absolute;left:-55px;top:-55px;width:110px;height:110px;border-radius:50%;border:9px solid #3a8a5f;background:rgba(58,138,95,.25)}.fh svg{position:absolute;left:-37px;top:6px;width:87px;height:105px}`,
`.fs>.fc{top:340px;width:360px;height:90px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:42px;font-weight:800;letter-spacing:-1.5px;line-height:1}.fc .gi{margin:0 .12em 0 0}`,
`.fc b{font-weight:500;letter-spacing:0;margin-right:.28em}`,
`.gzpop{position:absolute;left:8px;right:8px;bottom:8px;height:142px;border-radius:34px;background:#ececec;padding:16px 15px;font-weight:500}.gzpop .a{background:#dedede;border-radius:24px;padding-left:54px}.gzpop .a div{position:relative;height:50px;display:flex;align-items:center}.gzpop .a div + div{border-top:1px solid #c9c9c9}.gzpop .a svg{position:absolute;left:-38px;top:13px}.gzpop .b{display:flex;gap:8px;margin-top:15px}.gzpop .b span{width:46px;height:46px;border-radius:23px;background:#dedede;display:flex;align-items:center;justify-content:center;flex:none}.gzpop .b span:nth-child(2){flex:1;justify-content:space-around}.gzpop svg, .gzmn .ic svg{width:24px;height:24px;fill:none;stroke:#111;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.gzpop .f, .gzmn .f{fill:#111;stroke:none}.gzmn .sc{position:relative;z-index:1;padding:20px 16px 104px}.gzmn b{display:block;margin:0 16px 10px;font-size:15.5px;font-weight:600;color:#85858b;line-height:20px;white-space:nowrap}.gzmn .g{background:#fff;border-radius:26px;margin-bottom:26px;padding:0 16px}.gzmn .g:last-child{margin:0}.gzmn .g div{position:relative;height:52px;display:flex;align-items:center;font-weight:500;font-size:16px;white-space:nowrap}.gzmn .g div + div{border-top:1px solid #e4e4e8}.gzmn .ic div{padding-left:40px}.gzmn .ic svg{position:absolute;left:0;top:14px}.gzmn em{margin-left:auto;font-style:normal;color:#8a8a8f;display:flex;align-items:center;gap:9px}.gzmn em svg{width:12px;height:18px;fill:none;stroke:#b9b9be;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.gzmn u{margin-left:auto;flex:none;width:63px;height:28px;border-radius:14px;background:#c4c4c7;position:relative}.gzmn u::after{content:'';position:absolute;left:2px;top:2px;width:37px;height:24px;border-radius:12px;background:#fff}.gzpop .b span:last-child{background:#d9f7e4;box-shadow:0 0 0 4px #3a8a5f}`,
`.loc i{position:absolute;inset:0 -8px;padding:0 8px;display:flex;align-items:center;font-style:normal;border-radius:12px;background:#d9f7e4;box-shadow:0 0 0 5px #3a8a5f}.lo{font-weight:500;font-size:16px;white-space:nowrap}.loc s{position:absolute;left:-36px;right:-36px;top:-240px;bottom:-130px;background:rgba(0,0,0,.42)}.loc span{font-weight:700}.loc em{position:relative}.loc em b{margin:0;color:inherit;font:inherit}.loc em .no{position:absolute;right:19px;top:-2px;bottom:-2px;padding:0 2px;display:flex;align-items:center;background:#d9f7e4;font-weight:inherit}`,
`.nb{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:15px;background:var(--g);color:#fff;font-size:19px;font-weight:700;margin-right:7px;vertical-align:3px}`
].join('\n');
var add=function(t,a){var e=document.createElement(t);for(var k in a)e[k]=a[k];document.head.appendChild(e)};
add('link',{rel:'stylesheet',href:'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'});add('style',{textContent:CSS});
var now1=null;
/* 띄울 때마다 새로 만든다 — 닫으면 step 9 = 도는 것이 다 스스로 멈춘다 */
function Guide(again,done,fail){
var root=document.createElement('div'),ears=[],on=function(t,e,f,o){t.addEventListener(e,f,o);ears.push([t,e,f,o])};
root.id='gd';root.innerHTML='<div id="gu"></div><div id="ga"></div><div id="gm" aria-hidden="true"></div>';document.body.appendChild(root);document.documentElement.classList.add('gdon');
var $=function(x){return document.getElementById(x)},A=$('ga'),T0=performance.now(),step=0,W=function(){return innerWidth},H=function(){return innerHeight};
/* 그림 조각 */
var ICON='<g transform="translate(8.35 7)" fill="none" stroke="#191f28" stroke-width="1.67" stroke-linecap="round"><rect x=".83" y=".83" width="13.63" height="8.02" rx="1.7"/><path d="M.83 13.05h13.63M.83 17.15h9.2"/></g>',ic=function(b){return '<svg class="gi" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16"/>'+b+'</svg>'},PAGE=ic(ICON),DOTS=ic('<g fill="#191f28"><circle cx="8.5" cy="16" r="2"/><circle cx="16" cy="16" r="2"/><circle cx="23.5" cy="16" r="2"/></g>'),CK='<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg>';
var say=function(y,l){return '<div class="say" style="top:'+y+'px">'+l.join('<br>')+'</div>'},rip=function(x,y,c){return '<div class="rip '+(c||'')+'" style="left:'+x+'px;top:'+y+'px"><i></i><i></i><i></i></div>'},arr=function(x,a,b,d){var k=b>a?-1:1,s=d||24;return '<svg class="arr" width="1" height="1" style="--d:7px"><path d="M'+x+' '+a+'V'+b+'M'+(x-s)+' '+(b+k*s)+' '+x+' '+b+'l'+s+' '+(k*s)+'"/></svg>'};
var draw=function(n,h){var g=n===2||n===3;step=n;if(!g)film(0);$('gu').innerHTML='';A.innerHTML=g?'<div class="pg">'+h+'</div>':h};
var lvh=function(){var d=document.createElement('div');d.style.cssText='position:fixed;visibility:hidden;width:1px;height:100lvh';document.body.appendChild(d);var h=Math.round(d.getBoundingClientRect().height);d.remove();return h},SH=screen.height,bar=function(){return ({844:47,926:47,852:59,932:59,874:62,956:62,912:68,896:48,812:50,667:20,736:20})[SH]||47},
 up=false,ix=48,LV=0,topIn=function(){return bar()+(up?60:0)},pop=function(){return SH-200-topIn()},low=function(){return SH-150-topIn()},
 /* 화면 크기와 주소 칸 자리는 여는 순간 한 번 재서 정하지 않는다: 링크로 새 탭이 뜨는 동안에는 크기가 0이거나 lvh가 아직 작게 나온다(주소 칸이 위인데 아래로 읽거나, 그림이 화면 밖으로 나가 까맣게 보인다). 처음 4초는 자주, 그 뒤로는 1초마다 다시 재고 달라지면 다시 그린다 */
 geo=function(){LV=lvh();/* 상단은 여는 순간 lvh가 797(= 844 - 47)이었다가 0.9초 뒤 844가 된다. 하단과 축소는 739 */up=LV>=SH-bar()-30&&SH-H()>=175;ix=up?39:SH-H()<175?114:48;},
 sane=function(){return W()>=300&&H()>=400},geoG='',
 /* 다시 그리는 것은 자리가 달라질 때만 */
 fit=function(){geo();var g=[W(),H(),up,ix].join();if(g===geoG)return;geoG=g;if(step===2)two();else if(step===3)three()},
 watch=function(){if(step===9||step===5)return;if(sane())fit();setTimeout(watch,performance.now()-T0<4000?150:1000)};
on(window,'resize',function(){if(step===5)five(asked);else if(geoG&&sane())fit()});
/* 2~5번: 사파리 메뉴 안내. 그림 둘 = 2번은 주소 왼쪽 그림을 누르는 것부터(PRE초 더), 3번은 작은 창의 점 세 개를 누르는 것부터 「허용」까지 되풀이. 크기는 같다.
   때표(초): 여기 숫자만 고치면 빠르기가 바뀐다. 움직이는 시간은 옛 영상의 1.25 ~ 1.5배, 멈춰 보이는 시간은 1.2배쯤 */
var PRE=2.4,B=2.6,C=6.2,E=8.8,END=11.8,Z0=360/390,
 INNER={menu:'<b>페이지 동작</b><div class="g ic"><div><svg viewBox="0 0 24 24"><path d="M12 3.500l7 2.500v5c0 5-3 8-7 9.500C8 19 5 16 5 11V6z"/><path class="f" d="M12 3.500V20.500C8 19 5 16 5 11V6z"/></svg>개인정보 보호 리포트</div><div><svg viewBox="0 0 24 24"><path d="M4.5 10V4.500H10M4.5 4.500l6 6M19.5 14v5.500H14M19.5 19.500l-6-6"/></svg>도구 막대 가리기</div><div><svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path class="f" d="M9 17h6v3H9zM3 14h18v2.500H3z"/></svg>데스크탑 웹사이트 요청</div><div><svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="10" rx="2"/><path d="M7 8V4.500h10V8"/><rect x="7" y="12" width="10" height="8" fill="#fff"/><path d="M9.5 15h5M9.5 17.500h5"/></svg>프린트</div><div><svg viewBox="0 0 24 24"><path d="M6 4.500h12a2.5 2.5 0 0 1 2.5 2.500v7a2.5 2.5 0 0 1-2.5 2.500h-7L7 20v-3.500H6A2.5 2.5 0 0 1 3.5 14V7A2.5 2.5 0 0 1 6 4.500zM12 7.500v4M12 13.700v.1"/></svg>웹사이트 문제 리포트</div><div><svg viewBox="0 0 24 24"><rect x="6" y="10.5" width="12" height="10" rx="2"/><path d="M8.5 10.500V7a3.5 3.5 0 0 1 7 0v3.5"/></svg>연결 보안 세부사항</div></div><b>탭 동작</b><div class="g ic"><div><svg viewBox="0 0 24 24"><path d="M12 3.500l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.900l6.1-.8z"/></svg>즐겨찾기에 추가</div><div><svg viewBox="0 0 24 24"><path d="M12 6.500C10 4.5 6 4.5 3 5.500v13c3-1 7-1 9 1 2-2 6-2 9-1v-13c-3-1-7-1-9 1zM12 6.500v13"/></svg>북마크 추가</div><div><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path class="f" d="M4 4.500h16V8H4z"/><path d="M8 16l2.5-4 .5 4 2.5-4 .5 4 2-1"/></svg>빠른 메모에 추가</div><div><svg viewBox="0 0 24 24"><circle cx="6.5" cy="12" r="4"/><circle cx="17.5" cy="12" r="4"/><path d="M10.5 11.500c1-1 2-1 3 0M2.5 12H1M21.5 12H23"/></svg>읽기 목록에 추가</div><div><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M9 15l6-6M10 9h5v5"/></svg>탭 그룹으로 이동</div><div><svg viewBox="0 0 24 24"><path d="M8 3.500h8M9 3.500l.5 6C7.5 10.5 6 12 6 14h12c0-2-1.5-3.5-3.5-4.500l.5-6M12 14v7"/></svg>탭 고정</div></div><b>think-factory.kr에 대한 웹사이트 설정</b><div class="g"><div>데스크탑 웹사이트 요청<u></u></div><div>자동으로 읽기 도구 사용<u></u></div><div>카메라<em>묻기<svg viewBox="0 0 12 18"><path d="M2 6l4-4 4 4M2 12l4 4 4-4"/></svg></em></div><div>마이크<em>묻기<svg viewBox="0 0 12 18"><path d="M2 6l4-4 4 4M2 12l4 4 4-4"/></svg></em></div><div class="loc"><span>위치</span><em>거부<svg viewBox="0 0 12 18"><path d="M2 6l4-4 4 4M2 12l4 4 4-4"/></svg></em></div></div>',
  row:'<s></s><i><span>위치</span><em><b>허용</b><span class="no">거부</span><svg viewBox="0 0 12 18"><path d="M2 6l4-4 4 4M2 12l4 4 4-4"/></svg></em></i>',
  pop:'<div class="gzpop"><div class="a"><div><svg viewBox="0 0 24 24"><path class="f" d="M2 12c2.500-4.500 6-6.500 10-6.500s7.500 2 10 6.500c-2.500 4.500-6 6.500-10 6.500S4.500 16.500 2 12z"/><circle cx="12" cy="12" r="3" stroke="#dedede" fill="none"/><path d="M4 4.500l16 15" stroke="#dedede" stroke-width="4"/><path d="M4 4.500l16 15"/></svg>방해 요소 가리기</div></div><div class="b"><span><svg viewBox="0 0 24 24"><rect x="4" y="3" width="13.500" height="18" rx="2"/><path d="M7.500 7h6.500M7.500 10.500h4"/><circle cx="14.500" cy="15" r="3" fill="#dedede"/><path d="M16.700 17.300l3.300 3.200"/></svg></span><span><em style="font-style:normal;font-size:15px">가</em><em style="font-style:normal;font-size:21px">가</em></span><span><svg viewBox="0 0 24 24"><circle class="f" cx="4.5" cy="12" r="2"/><circle class="f" cx="12" cy="12" r="2"/><circle class="f" cx="19.5" cy="12" r="2"/></svg></span></div></div>'},
 M=$('gm'),FM={},
 /* 토막 = [초, 값]. 값이 바뀌는 구간은 부드럽게(smoothstep과 같은 곡선), 같은 구간은 멈춤. 브라우저가 직접 돌리므로(WAAPI, transform과 opacity만) 아래 Pop이 바빠도 안 끊긴다 */
 run=function(el,len,off,K){var F=K.map(function(k){var f={offset:Math.min(1,Math.max(0,(k[0]+off)/len)),easing:'cubic-bezier(.333,0,.667,1)'};if(k[1]!==null)f.opacity=k[1];if(k[2])f.transform=k[2];return f}),z=F[F.length-1];
  if(F[0].offset>0)F.unshift(Object.assign({},F[0],{offset:0}));if(z.offset<1)F.push(Object.assign({},z,{offset:1}));return el.animate(F,{duration:len*1000,iterations:Infinity})},
 T=function(x,y,s){return 'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)'+(s?' scale('+s.toFixed(4)+')':'')},
 make=function(pre){var d=document.createElement('div'),off=pre?PRE:0,len=END+off,q=function(c){return d.querySelector(c)},cap=function(c,n,h){return '<div class="fc '+c+'"><span>'+(n?'<b>'+n+'.</b>':'')+h+'</span></div>'};
  d.className='fm';d.innerHTML='<div class="fs"><div class="fv"><div class="fp">'+INNER.pop+'</div>'+(pre?'<div class="fq"><div><i></i><svg style="left:14.35px;top:13px" width="15.3" height="18" stroke-width="1.67"><rect x=".83" y=".83" width="13.63" height="8.02" rx="1.7"/><path d="M.83 13.05h13.63M.83 17.15h9.2"/></svg>think-factory.kr<svg style="right:10px;top:10px" width="24" height="24" stroke-width="1.9"><path d="M18.500 9A7.500 7.500 0 1 0 19.500 13M18.800 4.500V9h-4.500"/></svg></div></div>':'')+'<div class="fr0 gzmn"><div class="sc">'+INNER.menu+'</div></div><div class="lo gzmn loc">'+INNER.row+'</div></div>'
   +'<div class="fl"><div><span>묻기</span></div><div class="k"><span>거부</span></div><div><span>허용</span><i>허용</i></div></div>'+(pre?cap('c0',1,PAGE+'누르기'):'')+cap('c1',2,DOTS+'누르기')+cap('c2',3,'맨 아래까지')+cap('c3',4,'맨 아래 위치')+cap('c4',0,'허용')
   +'<div class="fh"><i></i><svg viewBox="0 0 58 70"><path d="M21 6c0-5 9-5 9 0v24l14 3c7 1.500 9 5 8 11l-3 15c-1 5-4 8-9 8H28c-4 0-7-2-9-5L6 46c-3-5 3-10 8-6l7 6z" fill="#fff" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/></svg></div></div>';
  M.appendChild(d);
  var r=q('.fr0'),rb=r.getBoundingClientRect(),k=rb.width/390,lb=q('.loc').getBoundingClientRect(),ry=(lb.top-rb.top+lb.height/2)/k,end=rb.height/k*Z0-340,
   dx=343.6*Z0,Y0=228,rest=T(0,0,Z0),half=T(0,-end*.55,Z0),bot=T(0,-end,Z0),yr=ry*Z0-end,ly=yr-26*Z0-8-166,
   at=function(s,x,y){return T(x-343.6*s,y-244*s,s)},H=[],G=[],tap=function(t){G.push([t-.01,0,'scale(.5)'],[t+.14,1,'scale(.64)'],[t+.7,0,'scale(1.2)'],[t+.71,0,'scale(.5)'])},
   A=[];
  /* 앞: 주소 왼쪽 그림을 누른다 */
  if(pre){A.push([q('.fq'),[[-PRE+.2,1,T(0,140-50*Z0,Z0)],[-PRE+.9,1,T(95-38*1.6,140-80,1.6)],[-.5,1,T(95-38*1.6,140-80,1.6)],[-.1,0,T(95-38*1.6,140-80,1.6)]]]);
   A.push([q('.c0'),[[-.3,1],[-.05,0]]]);H.push([-PRE+.2,1,T(38*Z0,140)],[-PRE+.9,1,T(95,140)],[-.45,1,T(95,140)],[-.25,0,T(95,140)],[-.05,0,T(dx,Y0)],[.15,1,T(dx,Y0)]);tap(-PRE+1.15)}
  else H.push([0,1,T(dx,Y0)]);
  /* 1. 점 세 개 */
  A.push([q('.fp'),(pre?[[-.55,null,at(Z0,dx,Y0+300)],[0,null,at(Z0,dx,Y0)]]:[]).concat([[.25,null,at(Z0,dx,Y0)],[.95,null,at(1.6,268,178)]])]);
  H.push([.25,1,T(dx,Y0)],[.95,1,T(268,178)],[1.95,1,T(268,178)],[2.1,0,T(268,178)],[B-.1,0,T(250,240)],[B+.1,1,T(250,240)]);tap(1.25);
  /* 2. 위로 두 번 */
  H.push([B+.35,1,T(250,240)],[B+1.35,1,T(250,60)],[B+1.5,0,T(250,60)],[B+1.51,0,T(250,240)],[B+1.65,1,T(250,240)],[B+1.75,1,T(250,240)],[B+2.75,1,T(250,60)],[B+2.95,0,T(250,60)]);
  /* 3. 맨 아래 위치 */
  A.push([r,[[2,null,T(0,345,Z0)],[B,null,rest],[B+.35,null,rest],[B+1.35,null,half],[B+1.75,null,half],[B+2.75,null,bot],[END,null,bot]]]);
  A.push([q('.loc i'),[[C,0],[C+.3,1]]],[q('.loc s'),[[C,0],[C+.3,1]]]);H.push([C+1.2,0,T(305,yr+4)],[C+1.4,1,T(305,yr+4)]);tap(C+1.7);q('.fl').style.top=ly+'px';
  q('.lo').style.cssText='width:'+lb.width/k+'px;height:'+lb.height/k+'px;transform:'+T((lb.left-rb.left)/k*Z0,(lb.top-rb.top)/k*Z0-end,Z0);
  A.push([q('.fl'),[[C+2.25,0],[E,1],[E+1.85,1],[E+2.1,0]]]);
  /* 4. 허용 */
  H.push([E+.2,1,T(305,yr+4)],[E+.9,1,T(212,ly+140)],[E+2.05,1,T(212,ly+140)],[E+2.3,0,T(212,ly+140)]);tap(E+1.15);
  A.push([q('.fl i'),[[E+1.12,0],[E+1.25,1]]],[q('.loc .no'),[[E+1.6,1],[E+1.61,0]]],/* 글은 앞 글이 다 사라진 뒤에 나온다(겹치면 두 글이 포개져 보인다) */[q('.c1'),(pre?[[-.05,0],[.15,1]]:[]).concat([[B-.2,1],[B,0]])],[q('.c2'),[[B,0],[B+.2,1],[C-.2,1],[C,0]]],[q('.c3'),[[C,0],[C+.2,1],[E-.2,1],[E,0]]],[q('.c4'),[[E,0],[E+.2,1]]],[q('.fh'),H],[q('.fh i'),G.sort(function(a,b){return a[0]-b[0]})]);
  /* 끝과 처음 사이 */
  A.push([q('.fs'),[[-off,0],[-off+.25,1],[END-.25,1],[END,0]]]);
  d.an=A.map(function(x){return run(x[0],len,off,x[1])});d.an.forEach(function(a){a.pause()});return d},
 load=function(){FM[2]=make(1);FM[3]=make(0)},
 big=function(){return Math.min(pop()-210,(W()-24)*430/360)},
 film=function(n,y){[2,3].forEach(function(k){var d=FM[k];if(!d)return;var on=k===n;if(on){var h=big(),w=h*360/430;d.style.cssText='top:'+y+'px;height:'+h+'px;width:'+w+'px;left:'+(W()-w)/2+'px';d.firstChild.style.transform='scale('+h/430+')';if(!d.classList.contains('on'))d.an.forEach(function(a){a.currentTime=300;a.play()})}else if(d.classList.contains('on'))d.an.forEach(function(a){a.pause()});d.classList.toggle('on',on)})};
/* 화살표 길이는 두 화면이 같다(ARR). 3번은 낮은 창(694) 바로 위에 두고 첫 번째와 같은 7px만 움직인다. 파장 가운데 = 점 세 개 동그라미 가운데(오른쪽에서 46.4, 화면 아래에서 46.4), 크기는 첫 번째(240)보다 조금 큰 280: 낮은 창 위로 36쯤 보이고 창 유리 안에 비친다. 420은 과했다 */
var ARR=84;
/* 둘째 안내 글: ⋯을 누르면 사파리 메뉴가 화면을 통째로 덮어 글이 안 보인다 = 누르기 전에 그 뒤 할 일까지 읽게. ‘위치’의 따옴표 = 메뉴에서 찾을 낱말이라는 표시(없으면 「맨 아래쪽 자리」로 읽힌다) */
/* 첫 안내 글도 둘째처럼 화살표 꼬리 쪽에 둔다: 아래를 가리키면 바로 위, 위를 가리키면(상단) 바로 아래 */
var two=function(){var h=H(),e=up?18:h-19;draw(2,arr(ix,up?e+ARR:e-ARR,e)+'<div class="say" style="left:14px;right:auto;text-align:left;white-space:nowrap;'+(up?'top:'+(e+ARR+10):'bottom:'+(h-(e-ARR-10)))+'px">위치를 켜야 해요<br>'+NB(1)+PAGE+'을 눌러 주세요</div>');$('gu').innerHTML=up?rip(ix,-38):rip(ix,h+40);film(2,up?206:8)};
var three=function(){taps=0;var e=low()-16;draw(3,'<div class="say" style="left:auto;right:14px;text-align:right;white-space:nowrap;bottom:'+(H()-(e-ARR-10))+'px">'+NB(2)+DOTS+'을 누르고<br>맨 아래 ‘위치’를 허용</div>'+arr(W()-46.4,e-ARR,e,24));$('gu').innerHTML=rip(W()-46.4,SH-46.4-topIn(),'b');film(3,8)};
/* 글 앞 초록 원 숫자 = 누를 순서(영상 속 번호와 같다) */
var NB=function(n){return '<b class="nb">'+n+'</b>'};
/* 허용으로 바뀜(ask = 「묻기」로 바뀜 → 새로 열면 허용 창이 뜬다). 이 문서는 새로 열 때까지 위치를 못 읽는다 → 메뉴를 닫는 신호나 누름에 새로 연다 */
var asked=0,five=function(ask){if(!fixed){fixed=true;asked=ask;fiveAt=performance.now();done()}var h=H();draw(5,'<div class="chk" style="top:'+(h*.3)+'px">'+CK+'</div>'+say(h*.3+120,ask?['화면을 한 번 누르고','허용을 눌러 주세요']:['위치를 켰어요','화면을 한 번 눌러 주세요']))};
var fiveAt=0,fixed=false,tapAt=0,taps=0,tapOne=0,leftAt=0;
var leave=function(){leftAt=performance.now();draw(9,say(H()*.42,['다시 여는 중이에요']));again()};
/* 움직임이 얼마나 고른가: 처음 180칸(3초)의 칸 사이 시간. 계속 재면 매 칸 화면을 새로 그리게 해서 사파리가 바빠지고 아래 신호가 흐려진다(시뮬레이터) */
var moving=false,gaps=[],lastF=0,pace=function(n){if(lastF&&n-lastF<1000)gaps.push(n-lastF);lastF=n;if(!moving&&gaps.length>9){moving=true;root.classList.add('mv');Pop.start()}if(gaps.length<180&&(step===2||step===3))requestAnimationFrame(pace)};
/* 사파리 작은 창이 뜨는 순간 = 권한 물음의 답이 늦는 순간(08 app.html Pop과 같은 물음과 선). 같은 물음으로 허용으로 바뀐 것도 안다.
   ⛔ 신호마다 뒤집지 않는다: 하나가 더 오거나 빠지면 두 안내가 계속 뒤바뀐다(시뮬레이터에서는 불러오는 동안의 늦음 한 번으로 났다).
   신호 크기로 여는 것과 닫는 것을 가른다 — 아이폰 13 여는 72 ~ 143ms, 닫는 52 ~ 77, 시뮬레이터 여는 157 이상, 닫는 42 ~ 125(한 번 188), 같은 누름에서는 늘 여는 쪽이 크다.
   2번에서: 여는 만큼 커야 3번으로. 3번에서: 평소 여는 만큼 크면 그대로, 작으면 닫은 것 = 2번. 그래서 한 번 틀려도 다음에 열거나 닫을 때 맞게 돌아온다 */
/* 갇히지 않게(12-31, 진짜 아이폰에서 여러 번 눌러도 안 바뀜): 선은 계속 다시 재고 50을 안 넘는다, 여는 선은 72를 안 넘는다(처음 한 번이 200이면 110까지 올라가 그 뒤를 다 놓쳤다), 준비는 2.5초를 안 넘긴다, 물음이 거절되거나 3초 넘게 안 와도 다시 묻는다. 시험 = 갇힘.mjs */
var Pop={line:0,id:0,seen:[],calm:0,was:null,on:false,opens:[],d0:0,t3:-1e9,last:null,
  again:function(w){this.line=0;this.seen=[];this.calm=this.from=performance.now()+w},
  cut:function(){return Math.min(50,Math.max(40,3*this.seen.slice().sort(function(a,b){return a-b})[Math.floor(this.seen.length*.9)]))},
  mid:function(){var s=this.opens.slice(-3);return s.length?Math.min.apply(null,s):0},
  /* m = 이 폰에서 요즘 세 번 열 때 가장 작았던 크기(없으면 0, 200까지만 친다). 아이폰 13은 80과 68이, 신호가 다 큰 느린 폰은 m의 몫이 가른다(숫자 = 잰 신호 전부에 돌려 고름, 원본되감기.mjs). 헛신호가 m을 낮춰도 80은 그대로이게 거기는 셋 중 가장 큰 것(big)으로.
     1번에서 68보다 작은 신호는 연 것으로 안 친다: 안 눌렀는데 50, 56이 와서 2번으로 넘어가면 화살표가 사파리의 다른 점 세 개나 탭 버튼을 가리킨다(12-30 시뮬레이터). 놓치면 1번에 머물 뿐이고 그 그림에 순서가 다 있다. 아이폰 13에서 가장 작은 여는 것 = 72 */
  read:function(from,d){var m=this.mid(),big=m?Math.max.apply(null,this.opens.slice(-3)):80;if(from===3)return d>=Math.max(Math.min(80,big),.85*m)?3:2;return d>=Math.max(68,Math.min(72,.55*m))?3:2},
  /* 여진 = 연 지 1.2초 안의 아주 작은 늦음(60 아래이면서 연 것의 3할 아래, 아이폰 13에서 닫는 것은 4할 4푼부터), 메아리 = 닫은 직후 비슷한 크기로 또 오는 것. 둘 다 안 센다 */
  few:[],hit:function(t,d){this.few=this.few.filter(function(x){return t-x[0]<4000});if(d<60){this.few.push([t,d]);if(this.few.length>4)return}
    var l=this.last,same=l&&t-l.t<300&&d>l.d,from=same?l.from:step;var to=same&&d<1.5*l.d&&step===2||step===3&&t-this.t3<1200&&d<60&&d<.3*this.d0?0:1;
    if(!to)return;
    if(same){this.d0=l.d0;this.opens=l.opens}this.last={t:t,d:d,from:from,d0:this.d0,opens:this.opens.slice()};
    to=this.read(from,d);var was=step;if(to===3){this.t3=t;this.d0=d;this.opens=this.opens.concat(Math.min(200,d))}
    if(to!==was)to===3?three():two()},
  start:function(){if(this.on||!navigator.permissions)return;this.on=true;var me=this,ch=new MessageChannel(),now=function(){return performance.now()},last=now(),gap=0,born=now(),full=false;me.again(0);
    ch.port1.onmessage=function(){var n=now();gap=Math.max(gap,n-last);last=n;if(step!==9)setTimeout(function(){ch.port2.postMessage(0)},2)};ch.port2.postMessage(0);
    (function q(){if(step===9)return;var id=++me.id;if(document.visibilityState!=='visible')return setTimeout(q,200);var t=now();gap=0;setTimeout(function(){if(id===me.id)q()},3000);
      /* 다 불러오기 전에는 안 센다(6초까지만 기다림) */
      if(!full&&(document.readyState==='complete'||t-born>6000)){full=true;me.again(0)}
      navigator.permissions.query({name:'geolocation'}).then(function(p){if(id!==me.id||step===9)return;
        if(me.was!==null&&p.state!==me.was){if(!fixed)p.state==='granted'?five():p.state==='prompt'&&me.was==='denied'&&five(1)}me.was=p.state;
        var n=now(),own=Math.max(gap,n-last),all=n-t,d=all-(own>8?own:0),size=own>24?d:all;      /* 알아채기는 우리가 바빴던 몫을 뺀 d로, 크기 견주기는 뺀 것이 작으면 통째로(빼면 여는 72가 56으로 읽힌다) */
        if(full&&tapAt<t-400){
          if(me.line){if(d>me.line)setTimeout(function(){if(step===9||tapAt>=t)return;if(!fixed)return me.hit(t,size);if(step===5&&t-fiveAt>1200)leave()},120)}
          else if(d>40){me.calm=n}
          else me.seen.push(d);
          if(me.line){if(d<=me.line){me.seen.push(d);if(me.seen.length>120)me.seen.shift();if(me.seen.length%20===0||me.seen.length===120&&!(me.k=((me.k||0)+1)%20))me.line=me.cut()}}
          else if(me.seen.length>=25&&n-me.calm>1000||me.seen.length>=10&&n-me.from>2500){me.line=me.cut();}}
        setTimeout(q,12)},function(){if(id!==me.id)return;setTimeout(q,500)})})()}};
on(window,'pointerdown',function(){tapAt=performance.now()},true);
on(document,'visibilitychange',function(){Pop.again(600);if(document.visibilityState==='visible'&&step===3)two()});
/* 누름: 켠 뒤 = 새로 연다 / 둘째 안내 = 첫 안내로 / 첫 안내에서 첫 누름 = 글과 화살표를 다시 띄움, 두 번째(0.8초 넘게 띄워) = 새로 연다 / 새로 여는 중에 4초 넘게 안 열리면 한 번 더 — 못 알아챈 폰, 폰의 위치가 통째로 꺼진 폰이 여기 갇히지 않게(앱이 세 번째마다 폰 설정 길을 보여 준다) */
root.onclick=function(){var n=performance.now();if(step===5)leave();else if(step===3){taps=0;two()}else if(step===2&&n-tapOne>800){tapOne=n;if(++taps>1)leave();else two()}else if(step===9&&n-leftAt>4000)leave()};
var bye=function(){step=9;ears.forEach(function(x){x[0].removeEventListener(x[1],x[2],x[3])});root.remove();document.documentElement.classList.remove('gdon')};
var boot=function(){try{boot1()}catch(e){bye();fail()}},boot1=function(){if(step===9)return;if((!sane()||document.visibilityState!=='visible')&&performance.now()-T0<5000)return setTimeout(boot,50);geo();geoG=[W(),H(),up,ix].join();load();two();watch();requestAnimationFrame(pace);setTimeout(function(){if(!moving&&step!==9)Pop.start()},2000)};
setTimeout(boot,0);
return {hide:bye};
}
return {show:function(again,done,fail){if(now1)return;now1=Guide(again,done,function(){now1=null;fail()})},hide:function(){if(now1){now1.hide();now1=null}}};
})();
