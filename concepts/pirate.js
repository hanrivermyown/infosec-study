/* concepts/pirate.js — 해적선 항해일지: 바다 5곳 = 과목. 문제를 풀 때마다 배가 다음 섬으로 가고 항해일지가 한 줄씩 쌓인다.
   유리병 편지(실기 직접 입력)가 있다. */
(function () {
  var RANKS = ['갑판 청소부', '망꾼', '항해사', '부선장', '선장'];
  var SEA = ['톱니바퀴 해협', '전령 군도', '신기루 만', '자물쇠 심해', '총독령 내해'];
  var RAW = {
    1: ['항구 관리소 리눅스에서 선원 암호 해시를 감춰 둔 파일은?', '화약고 문서 권한이 755다. 누가 무엇을 할 수 있나?', '새 적하목록을 만든다. 배의 umask는 022. 파일 권한은?', '밤새 누가 선장실 암호를 틀렸다. 실패 기록 파일은?', 'SetUID가 걸린 키(舵)를 견습 선원이 잡았다. 누구의 권한으로 도는가?', '노획한 윈도우 해도기. 로컬 계정 해시는 어느 파일에?', '"친절한 항로 안내기"가 뒷문을 열었다. 스스로 번식은 안 한다. 정체는?'],
    2: ['봉화대에 "들리나?"만 수만 번 오고 뒷말이 없다. 대기 줄이 터졌다. 무슨 공격?', '적선이 "내가 항구다"라며 거짓 ARP를 흘린다. 수법의 이름은?', '우리 깃발을 위조해 온 함대에 ping을 쏴서 답신이 우리를 덮친다. 이름은?', '망꾼이 Xmas 스캔을 봤다. 동시에 올라간 플래그 깃발은?', '전령선 편지의 속 내용까지 감추려면 IPSec의 무엇을 싣나?', '수배 해적선 그림과 대조해 잡아내는 침입탐지 방식은?', '출발항과 도착항이 똑같이 적힌 배가 들어온다. Land Attack의 특징은?'],
    3: ['선원 모집 창구에 SQL을 적어 내는 자가 있다. 근본 방어는?', '게시판 현상수배서를 열자 선원 브라우저에서 스크립트가 돌았다. 취약점은?', '내가 로그인한 채 조는 사이 내 이름으로 금화가 송금됐다. CSRF 방어책은?', '승선증 쿠키에 HttpOnly를 달았다. 무엇을 막는가?', '선창(버퍼)에 짐이 넘쳐 배가 기운다. 대책이 아닌 것은?', '누가 ../ 로 선장 금고 목록까지 거슬러 갔다. 수법 이름은?', '항구 게시판의 OWASP Top 10(2021). 가장 위험한 1위는?'],
    4: ['노획한 암호 도구 넷 중 대칭키가 아닌 것은?', '항로도는 AES로 잠겨 있다. 블록 하나는 몇 비트인가?', '선장 명령서에 전자서명을 한다. 어떤 키로 찍는가?', '보물 상자의 RSA 자물쇠. 무엇이 어려워서 안 열리는가?', '제독의 문서 규칙 Bell-LaPadula. 옳은 설명은?', '보물 목록을 SHA-256으로 봉인했다. 해시 길이는?', '처음 만난 두 배가 큰 소리로 말하면서 비밀키를 만든다. Diffie-Hellman의 용도는?'],
    5: ['화물 손실을 런던 보험상에게 넘겼다. 위험을 어떻게 처리한 것인가?', '늙은 선장들의 의견을 모아 항로 위험을 매긴다. 이 정성 기법은?', '기함이 침몰해도 곧바로 이어 싸울 수 있는 예비 거점은?', '배 값 1,000만 냥, 노출계수 0.5, 연 2회 좌초. ALE는?', '총독의 ISMS-P 칙령 사본. 위조된 조항은?', '침몰 대비 계획에서 무엇부터 건질지 정하는 분석은?', '승선 명부가 새 나갔다. 당사자에게 원칙적으로 언제까지 알려야 하나?']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, G = null, dr = null;
  function btn(attr, t, c) { return '<button type="button" class="pb' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function head() { var rk = Core.rank(RANKS); return '<header class="deck"><a href="index.html">⚓ 검은갈매기호</a><span>' + rk.name + '</span><nav><a href="study.html?t=bottle">유리병 편지</a><a href="study.html?t=notebook">난파 기록 ' + Core.wrong().length + '</a><a href="study.html?t=rank">선원 명부</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="chart">' + h + '</main>'; }
  function home(r) {
    var found = Core.local('pirate.found') || {}, n = Object.keys(found).length;
    r.innerHTML = head() + '<main class="chart"><h1>항해 지도</h1><p class="sub">' + (n === 5 ? '다섯 바다를 모두 건넜다. 보물섬의 이름은 «합격».' : '다섯 바다를 건너면 보물섬이 나온다. 해도 조각 ' + n + ' / 5') + '</p><div class="seas">' +
      SEA.map(function (s, i) { var k = i + 1, t = Core.stats(k); return '<a class="sea" href="study.html?s=' + k + '"><i>' + (found[k] ? '🗺️' : '🌊') + '</i><b>' + s + '</b><small>' + SUBJECTS[i].name + '</small><em>진도 ' + t.tried + '/' + t.total + '</em></a>'; }).join('') +
      '<div class="sea goal' + (n === 5 ? ' on' : '') + '"><i>' + (n === 5 ? '💰' : '❔') + '</i><b>보물섬</b><small>' + (n === 5 ? '합격' : '아직 안개 속') + '</small></div></div></main>';
  }
  function port(n) {
    var s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← 항해 지도</a></p><h2>' + SEA[n - 1] + '</h2><p class="sub">' + s.name + ' · 섬 7개를 지나는 항로다. 맞히면 순풍, 틀리면 폭풍. 한 문제라도 건너뛸 수 없다.</p>' + btn('data-sail="' + n + '"', '⛵ 닻을 올린다', 'go') + '<h3>선장의 해도 메모</h3>' +
      s.topics.map(function (t) { return '<details><summary>' + t.t + '</summary><ul>' + t.pts.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></details>'; }).join(''));
  }
  function sail() {
    var ss = G.ss, P = ss.pool;
    if (!P.length) return page('<h2>난파 기록이 없다</h2><p><a href="index.html">항해 지도로</a></p>');
    var log = '<div class="logbook"><h3>항해일지</h3>' + (G.log.length ? '<ol>' + G.log.map(function (l) { return '<li class="' + (l.ok ? 'ok' : 'no') + '">' + (l.ok ? '순풍' : '폭풍') + ' · ' + l.topic + ' — ' + Core.esc(l.ans) + '</li>'; }).join('') + '</ol>' : '<p>아직 적힌 것이 없다.</p>') + '</div>';
    var at = ss.i + (ss.picked != null ? 1 : 0), isles = '';
    for (var k = 0; k < P.length; k++) isles += '<i class="' + (k < G.log.length ? (G.log[k].ok ? 'ok' : 'no') : '') + '">' + (k < G.log.length ? (G.log[k].ok ? '🏝️' : '🌩️') : '·') + '</i>';
    var track = '<div class="track">' + isles + '<span class="ship" style="left:' + (Math.min(at, P.length) / P.length * 92) + '%">⛵</span></div>';
    if (ss.done()) {
      var pct = Math.round(ss.hits / P.length * 100);
      if (pct >= 60 && G.key !== 'wrong') { var f = Core.local('pirate.found') || {}; f[G.key] = 1; Core.local('pirate.found', f); }
      return page(track + '<div class="arrive"><h2>' + (pct === 100 ? '상처 하나 없이 입항' : pct >= 60 ? '돛이 찢겼지만 입항' : '표류 끝에 구조') + '</h2><p>순풍 ' + ss.hits + ' / ' + P.length + (G.key === 'wrong' ? '' : pct >= 60 ? ' · 해도 조각을 얻었다' : ' · 60% 이상이면 해도 조각을 얻는다') + '</p><div class="acts">' + btn('data-sail="' + G.key + '"', '다시 출항', 'go') + ' <a class="pb" href="index.html">항해 지도</a></div></div>' + log);
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    page(track + '<div class="parch"><small>' + (ss.i + 1) + '번째 섬 · ' + q.topic + '</small><h3>' + q.q + '</h3><div class="opts">' +
      q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), o + (done && i === q.a ? '  ✓ 정답' : done && i === ss.picked ? '  ✕ 내 답' : ''), done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>' +
      (done ? '<div class="memo ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '순풍이다!' : '폭풍에 휘말렸다.') + '</b> ' + q.e + '</div><div class="acts">' + btn('data-next', ss.i + 1 >= P.length ? '입항한다' : '다음 섬으로', 'go') + '</div>' : '') + '</div>' + log);
  }
  function bottleMenu() { page('<p><a href="index.html">← 항해 지도</a></p><h2>유리병 편지</h2><p class="sub">떠내려온 질문에 직접 써서 답장한다 (실기 대비)</p><div class="opts">' + SEA.map(function (s, i) { return btn('data-bottle="' + (i + 1) + '"', '🍾 ' + s + '에서 온 편지 · ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function bottle() {
    if (dr.done()) return page('<div class="arrive"><h2>병을 모두 띄워 보냈다</h2><p>' + dr.hits + ' / ' + dr.pool.length + '</p><div class="acts">' + btn('data-bottle="' + dr.sid + '"', '다시 줍기', 'go') + ' <a class="pb" href="index.html">항해 지도</a></div></div>');
    var q = dr.cur(), r = dr.res;
    page('<div class="parch"><small>' + SEA[dr.sid - 1] + ' · ' + (dr.i + 1) + '번째 병</small><h3>' + q.q + '</h3><form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="답장" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="5" placeholder="긴 답장을 쓴다"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<div class="acts"><button class="pb go" type="submit">병에 담아 띄우기</button></div>') + '</form>' +
      (r ? '<div class="memo ' + (r.ok ? 'ok' : 'no') + '"><b>' + (r.ok ? '제대로 닿았다.' : r.partial ? '글씨 절반이 젖었다.' : '병이 되돌아왔다.') + '</b> ' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '모범답안: ') + q.e + '</div><div class="acts">' + btn('data-dnext', '다음 병', 'go') + '</div>' : '') + '</div>');
  }
  function notebook() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 항해 지도</a></p><h2>난파 기록</h2>' + (W.length ? '<div class="acts">' + btn('data-sail="wrong"', W.length + '척 인양하러 간다', 'go') + '</div>' : '<p>난파한 배가 없다.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function roster() {
    var rk = Core.rank(RANKS), f = Core.local('pirate.found') || {};
    page('<p><a href="index.html">← 항해 지도</a></p><div class="parch"><h2>선원 명부</h2><h3>' + rk.name + ' · 현상금 ' + rk.xp + '냥</h3><p>' + (rk.next == null ? '이 배의 주인이다.' : rk.nextName + '까지 ' + (rk.next - rk.xp) + '냥') + '</p>' +
      SEA.map(function (s, i) { var t = Core.stats(i + 1); return '<p class="row"><span>' + (f[i + 1] ? '🗺️ ' : '🌊 ') + s + '</span><span>진도 ' + t.tried + '/' + t.total + ' · 정답률 ' + (t.pct == null ? '-' : t.pct + '%') + '</span></p>'; }).join('') + '</div><div class="acts">' + btn('data-reset', '기록 초기화') + '</div>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.sail) { G = { key: d.sail, ss: Core.session(d.sail, QX), log: [] }; sail(); }
      else if (d.opt != null) { var q = G.ss.cur(), ok = G.ss.answer(+d.opt); if (ok !== null) G.log.push({ ok: ok, topic: q.topic, ans: q.o[q.a] }); sail(); }
      else if (b.hasAttribute('data-next')) { G.ss.next(); sail(); window.scrollTo(0, 0); }
      else if (d.bottle) { dr = Core.drill(+d.bottle); bottle(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); bottle(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); roster(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { bottle(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'bottle') bottleMenu(); else if (t === 'notebook') notebook(); else if (t === 'rank') roster(); else port(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.pirate = { home: home, study: study };
})();
