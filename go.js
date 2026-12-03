// 고정 QR → 지금 켜져 있는 추첨 서버 주소로 넘겨줌
// current.json 은 추첨 서버가 새 인터넷 주소를 받을 때마다 자동으로 고쳐 올림
(function () {
  var game = document.documentElement.getAttribute('data-game'); // glass | escape
  var msg = document.getElementById('msg'), btn = document.getElementById('retry');
  var tries = 0;
  function say(t) { msg.textContent = t; }
  function later() {
    tries++;
    btn.hidden = false;
    setTimeout(go, Math.min(10000, 3000 + tries * 1000));
  }
  function go() {
    say('추첨 화면으로 연결하는 중입니다...');
    fetch('../current.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.url) { say('아직 추첨 서버가 열리지 않았습니다. 잠시 후 자동으로 다시 연결합니다.'); return later(); }
        var target = j.url.replace(/\/+$/, '') + '/' + game + '/join' + (/[?&]yt=1(&|$)/.test(location.search) ? '?yt=1' : '');
        // 주소가 실제로 열려 있는지 먼저 확인 (서버 주소가 막 바뀐 중이면 잠시 기다렸다 다시)
        return fetch(j.url.replace(/\/+$/, '') + '/api/ping?t=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .then(function (p) { if (!p || !p.ok) throw 0; location.replace(target); })
          .catch(function () { say('추첨 서버 주소를 새로 받는 중입니다. 잠시 후 자동으로 다시 연결합니다.'); later(); });
      })
      .catch(function () { say('인터넷 연결을 확인해 주세요. 잠시 후 자동으로 다시 연결합니다.'); later(); });
  }
  btn.addEventListener('click', function () { tries = 0; go(); });
  go();
})();
