/* 권한 상태를 쉬지 않고 물어 답이 늦는 순간을 적는다(08 반출납 누름 재기, 2026-12-26). 칸 쪽 사본 = saenggak uatest/press.html — 고치면 둘 다.
   답은 사파리 껍데기가 준다(WebKit WebPermissionController → WebPermissionControllerProxy). 껍데기가 바쁘면 답이 늦고, 이 화면이 바빠도 늦으니 따로 재서 뺀다 */
var Press={state:'',watch:function(cb){
  var last=performance.now(),gap=0,c=new MessageChannel();
  c.port1.onmessage=function(){var n=performance.now();if(n-last>gap)gap=n-last;last=n;setTimeout(function(){c.port2.postMessage(0)},1)};c.port2.postMessage(0);
  (function ask(){
    if(document.visibilityState!=='visible')return setTimeout(ask,200);
    var t=performance.now(),e=Date.now();gap=0;
    navigator.permissions.query({name:'geolocation'}).then(function(s){Press.state=s.state;var n=performance.now(),b=Math.max(gap,n-last);cb(e,n-t,b>8?b:0);setTimeout(ask,8)},function(){Press.state='못 물음'});
  })();
}};
