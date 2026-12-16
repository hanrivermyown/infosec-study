/* concepts/arcade.js — 레트로 오락실: 오락기 5대 = 과목. 제한시간·목숨·콤보, 보너스 게임은 짝맞추기와 타자(실기).
   이 컨셉이 직접 쓴 것: 게임 타이틀, 한 줄 스피드 문제, 공략 팁 */
(function () {
  var RANKS = ['초보', '동네 고수', '상가 챔피언', '전국구', '전설'];
  var GAME = ['ROOT HUNTER', 'PACKET FIGHTER', 'WEB PUZZLE', 'CRYPTO RACER', 'RISK TYCOON'];
  var HUE = ['#f43f5e', '#38bdf8', '#a3e635', '#fbbf24', '#c084fc'];
  var TIP = {
    '리눅스 계정과 권한': 'r=4 w=2 x=1. 숫자 콤보를 외워라!', '로그 관리': 'b=bad. 실패는 btmp!', '윈도우 보안': '세 글자 금고 SAM.', '악성코드': '혼자 퍼지면 웜!',
    'TCP/IP와 포트스캔': '3번 주고받으면 연결!', 'DoS / DDoS 공격': '이름=수법. 짝을 맞춰라.', '스푸핑과 스니핑': '속이면 스푸핑, 엿들으면 스니핑.', '보안 장비와 VPN': 'IPS는 P = 막는다(Prevent).',
    '웹 취약점': '입력값은 적!', '세션과 쿠키': 'HttpOnly=JS 금지.', '시큐어 코딩과 메모리 취약점': '길이 검사 없으면 게임 오버.', 'OWASP Top 10': '2021 1위=접근통제.',
    '보안 3요소': 'C·I·A 3연타.', '암호 알고리즘': 'AES 블록 128.', 'PKI와 전자서명': '서명은 개인키!', '접근통제 모델': 'D=주인, M=강제, R=역할.',
    '관리체계와 ISMS-P': '3영역 콤보.', '위험관리': 'SLE × ARO = ALE.', 'BCP / DRP': '미러>핫>웜>콜드.', '개인정보 관련 법규': '유출 통지 72!'
  };
  var RAW = {
    1: [['해시가 숨은 파일은?', 'shadow!'], ['755 = ?', 'rwx r-x r-x'], ['umask 022 → 새 파일은?', '644'], ['lastb 가 읽는 파일?', 'btmp'], ['SetUID 실행 = 누구 권한?', '파일 소유자'], ['윈도우 해시 금고?', 'SAM'], ['위장은 하지만 복제는 안 한다!', '트로이 목마']],
    2: [['SYN 폭격, ACK 없음!', 'SYN Flood'], ['ARP 거짓말쟁이!', 'ARP Spoofing'], ['위조 IP + 브로드캐스트 ping!', 'Smurf'], ['Xmas 트리에 켜지는 플래그?', 'FIN PSH URG'], ['IPSec 암호화 담당?', 'ESP'], ['시그니처 대조 방식?', '오용 탐지'], ['Land 어택의 정체?', '출발지=목적지']],
    3: [['SQLi 를 막는 필살기?', 'Prepared Statement'], ['브라우저에서 터지는 남의 스크립트!', 'XSS'], ['CSRF 방패는?', 'CSRF 토큰'], ['HttpOnly 가 막는 것?', 'JS의 쿠키 접근'], ['오버플로우 대책이 아닌 것!', 'strcpy 는 함정'], ['../../ 콤보의 이름?', 'Path Traversal'], ['OWASP 2021 1등은?', '접근통제 실패']],
    4: [['대칭키 팀이 아닌 선수는?', 'RSA'], ['AES 블록 = ?비트', '128'], ['서명할 때 꺼내는 키?', '송신자 개인키'], ['RSA 의 방어력 원천?', '소인수분해'], ['Bell-LaPadula 는?', '기밀성 NRU/NWD'], ['SHA-256 출력?', '256비트'], ['Diffie-Hellman 의 주특기?', '키 교환']],
    5: [['보험 가입 = 무슨 처리?', '전가'], ['정성적 분석 선수는?', '델파이'], ['복구 속도 1등 사이트?', '미러'], ['1000만×0.5×2 = ?', 'ALE 1,000만 원'], ['ISMS-P 에 없는 것!', '개발 감리'], ['업무 우선순위 정하기 = ?', 'BIA'], ['유출 통지 제한시간?', '72시간']]
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = x; }); });

  var root, G = null, M = null, T = null, timer = null, LIMIT = 20;
  function stop() { clearInterval(timer); timer = null; }
  function hi(n, v) { var h = Core.local('arc.hi') || {}; if (v != null && v > (h[n] || 0)) { h[n] = v; Core.local('arc.hi', h); } return h[n] || 0; }
  function head() { var rk = Core.rank(RANKS); return '<header class="marq"><a href="index.html">★ 보안 오락실 ★</a><span>' + rk.name + ' · ' + rk.xp + ' PT</span><nav><a href="study.html?t=match">짝맞추기</a><a href="study.html?t=type">타자왕</a><a href="study.html?t=notebook">재도전 ' + Core.wrong().length + '</a><a href="study.html?t=rank">랭킹</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function screen(h) { root.innerHTML = head() + '<main class="crt">' + h + '</main>'; }
  function home(r) {
    r.innerHTML = head() + '<h1 class="neon">INSERT COIN</h1><p class="sub">하고 싶은 게임기를 고르세요</p><div class="cabs">' +
      GAME.map(function (g, i) { return '<a class="cab" href="study.html?s=' + (i + 1) + '" style="--h:' + HUE[i] + '"><span class="title">' + g + '</span><span class="scr"><b>HI</b>' + hi(i + 1) + '</span><span class="stick"></span><small>' + SUBJECTS[i].name + '</small></a>'; }).join('') + '</div>';
  }
  function title(n) {
    stop(); var s = SUBJECTS[n - 1];
    screen('<h2 style="color:' + HUE[n - 1] + '">' + GAME[n - 1] + '</h2><p class="sub">' + s.name + ' · 목숨 3 · 문제당 ' + LIMIT + '초 · 연속 정답은 보너스</p><button type="button" class="ab big" data-start="' + n + '">▶ START</button>' +
      '<h3>공략집</h3>' + s.topics.map(function (t) { return '<details class="guide"><summary>' + t.t + '</summary><p class="tip">TIP! ' + (TIP[t.t] || '') + '</p><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></details>'; }).join(''));
  }
  function start(n) { var ss = Core.session(n, QX); if (!ss.pool.length) return notebook(); G = { n: n, ss: ss, life: 3, score: 0, combo: 0, left: LIMIT }; play(); tick(); }
  function tick() {
    stop();
    timer = setInterval(function () {
      if (document.querySelector('.pk-scrim') || document.hidden) return;
      G.left--; var el = document.getElementById('time');
      if (el) { el.style.width = G.left / LIMIT * 100 + '%'; el.parentNode.nextSibling.textContent = G.left + 's'; }
      if (G.left <= 0) hit(-1);
    }, 1000);
  }
  function hit(i) {
    stop(); var ok = G.ss.answer(i);
    if (ok) { G.combo++; G.score += 100 + G.left * 5 + (G.combo - 1) * 20; } else { G.combo = 0; G.life--; }
    play();
  }
  function play() {
    var ss = G.ss, P = ss.pool;
    if (ss.done() || (G.life <= 0 && ss.picked == null)) {
      stop(); var clear = G.life > 0; if (G.n !== 'wrong') hi(G.n, G.score);
      return screen('<h2 class="neon">' + (clear ? 'STAGE CLEAR!' : 'GAME OVER') + '</h2><p class="big-n">' + G.score + '</p><p>' + ss.hits + '개 적중' + (G.n !== 'wrong' ? ' · 최고 기록 ' + hi(G.n) : '') + '</p><button type="button" class="ab big" data-start="' + G.n + '">CONTINUE?</button> <a class="ab" href="index.html">오락실로</a>');
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    screen('<div class="hud"><span>SCORE ' + G.score + '</span><span>' + (ss.i + 1) + '/' + P.length + '</span><span class="life">' + '♥'.repeat(Math.max(0, G.life)) + '</span></div>' +
      '<div class="time"><i id="time" style="width:' + G.left / LIMIT * 100 + '%"></i></div><small>' + G.left + 's</small><p class="q">' + q.q + '</p><div class="pad">' +
      q.o.map(function (o, i) { var c = done ? (i === q.a ? ' good' : i === ss.picked ? ' bad' : ' off') : ''; return '<button type="button" class="ab' + c + '" data-opt="' + i + '"' + (done ? ' disabled' : '') + '><em>' + 'ABXY'[i] + '</em>' + o + '</button>'; }).join('') + '</div>' +
      (done ? '<p class="pop ' + (ok ? 'ok' : 'no') + '">' + (ok ? (G.combo > 1 ? G.combo + ' COMBO!' : 'HIT!') : (ss.picked < 0 ? 'TIME UP!' : 'MISS!')) + '</p><p class="tip">' + q.e + '</p><p>' + q.base + '</p><button type="button" class="ab" data-next>NEXT ▶</button>' : ''));
  }
  /* 짝맞추기: 용어와 설명 카드 6쌍 */
  function matchMenu() { stop(); screen('<h2 class="neon">짝맞추기</h2><p class="sub">용어를 누르고 알맞은 설명을 누르세요</p><div class="pad">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="ab" data-match="' + n + '"><em>' + n + '</em>' + SUBJECTS[n - 1].name + '</button>'; }).join('') + '</div>'); }
  function newMatch(n) { var p = PAIRS[n]; M = { n: n, left: shuffle(p.map(function (_, i) { return i; })), right: shuffle(p.map(function (_, i) { return i; })), sel: null, got: {}, miss: 0, msg: '' }; match(); }
  function match() {
    var p = PAIRS[M.n], done = Object.keys(M.got).length === p.length;
    screen('<h2>짝맞추기 · ' + SUBJECTS[M.n - 1].name + '</h2><div class="hud"><span>PAIR ' + Object.keys(M.got).length + '/' + p.length + '</span><span>MISS ' + M.miss + '</span></div><div class="cols"><div>' +
      M.left.map(function (i) { return '<button type="button" class="card' + (M.got[i] ? ' got' : M.sel === i ? ' sel' : '') + '" data-term="' + i + '">' + p[i][0] + '</button>'; }).join('') + '</div><div>' +
      M.right.map(function (i) { return '<button type="button" class="card def' + (M.got[i] ? ' got' : '') + '" data-def="' + i + '">' + p[i][1] + '</button>'; }).join('') + '</div></div><p class="pop ' + (M.msg === 'MISS!' ? 'no' : 'ok') + '">' + M.msg + '</p>' +
      (done ? '<h2 class="neon">' + (M.miss === 0 ? 'PERFECT!' : 'CLEAR!') + '</h2><button type="button" class="ab" data-match="' + M.n + '">한 판 더</button>' : ''));
  }
  /* 타자왕: 실기 단답·서술 */
  function typeMenu() { stop(); screen('<h2 class="neon">타자왕</h2><p class="sub">정답을 직접 쳐서 입력 (실기 대비)</p><div class="pad">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="ab" data-type="' + n + '"><em>' + n + '</em>' + SUBJECTS[n - 1].name + '</button>'; }).join('') + '</div>'); }
  function typing() {
    if (T.done()) return screen('<h2 class="neon">RESULT</h2><p class="big-n">' + T.hits + ' / ' + T.pool.length + '</p><button type="button" class="ab" data-type="' + T.sid + '">한 판 더</button> <a class="ab" href="index.html">오락실로</a>');
    var q = T.cur(), r = T.res;
    screen('<div class="hud"><span>WORD ' + (T.i + 1) + '/' + T.pool.length + '</span><span>HIT ' + T.hits + '</span></div><p class="q">' + q.q + '</p><form class="typer">' +
      (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="TYPE HERE" value="' + Core.esc(T.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="BONUS STAGE: 문장으로"' + (r ? ' readonly' : '') + '>' + Core.esc(T.text) + '</textarea>') + (r ? '' : '<button type="submit" class="ab">ENTER</button>') + '</form>' +
      (r ? '<p class="pop ' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? 'HIT!' : 'MISS!') + '</p><p>' + (q.type === 'short' ? q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '</p><button type="button" class="ab" data-dnext>NEXT ▶</button>' : ''));
    if (!r) root.querySelector('[name=ans]').focus();
  }
  function notebook() {
    stop(); var W = Core.wrong();
    screen('<h2>재도전 목록</h2>' + (W.length ? '<button type="button" class="ab big" data-start="wrong">RETRY (' + W.length + ')</button>' : '<p>놓친 문제가 없습니다.</p>') +
      W.map(function (q0) { var q = Core.view(q0, QX); return '<details class="guide"><summary>' + q.q + '</summary><p class="tip">' + q.o[q.a] + '</p><p>' + q.e + ' ' + q.base + '</p></details>'; }).join(''));
  }
  function ranking() {
    var rk = Core.rank(RANKS);
    screen('<h2 class="neon">HIGH SCORE</h2><table>' + GAME.map(function (g, i) { var t = Core.stats(i + 1); return '<tr><td>' + (i + 1) + 'ST</td><td style="color:' + HUE[i] + '">' + g + '</td><td>' + hi(i + 1) + '</td><td>' + (t.pct == null ? '-' : t.pct + '%') + '</td></tr>'; }).join('') + '</table><p>' + rk.name + ' · ' + rk.xp + ' PT' + (rk.next == null ? '' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp)) + '</p><button type="button" class="ab" data-reset>기록 초기화</button>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.start) start(d.start === 'wrong' ? 'wrong' : +d.start);
      else if (d.opt != null) hit(+d.opt);
      else if (b.hasAttribute('data-next')) { G.ss.next(); G.left = LIMIT; play(); if (G.life > 0 && !G.ss.done()) tick(); }
      else if (d.match) newMatch(+d.match);
      else if (d.term != null) { if (!M.got[d.term]) { M.sel = +d.term; M.msg = ''; match(); } }
      else if (d.def != null) { if (M.sel == null || M.got[d.def]) return; if (+d.def === M.sel) { M.got[M.sel] = 1; M.msg = 'HIT!'; } else { M.miss++; M.msg = 'MISS!'; } M.sel = null; match(); }
      else if (d.type) { T = Core.drill(+d.type); typing(); }
      else if (b.hasAttribute('data-dnext')) { T.next(); typing(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); ranking(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (T) T.check(e.target.elements.ans.value, function () { typing(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'notebook') notebook(); else if (t === 'rank') ranking(); else if (t === 'match') matchMenu(); else if (t === 'type') typeMenu(); else title(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.arcade = { home: home, study: study };
})();
