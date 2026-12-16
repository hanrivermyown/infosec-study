/* concepts/dungeon.js — 던전 크롤러: 5층 탑. 층마다 비석(개념)을 읽고 보스와 턴제 전투. 맞히면 공격, 틀리면 하트 감소.
   이 컨셉이 직접 쓴 것: 층·보스, 보스의 수수께끼(문제), 마도서 기록(해설), 비석 문구 */
(function () {
  var RANKS = ['견습 모험가', '방패병', '마법검사', '성기사', '전설의 수호자'];
  var FLOORS = ['지하 서버 묘지', '패킷 폭포', '거미줄 도서관', '봉인된 암호 신전', '감사관의 왕좌'];
  var BOSS = ['권한 탐식 골렘', '홍수의 히드라', '주입의 거미 여왕', '암호문 스핑크스', '서류의 고룡'];
  var BCOL = ['#8d99ae', '#38bdf8', '#c026d3', '#eab308', '#ef4444'];
  /* 픽셀 스프라이트: X=몸, o=눈, .=빈칸 */
  var SPR = [
    ['..XXXXXX..', '.XXXXXXXX.', '.XoXXXXoX.', 'XXXXXXXXXX', 'XX.XXXX.XX', 'XX.X..X.XX', '...XXXXXX.', '..XX....XX'],
    ['XX..XX..XX', 'Xo..Xo..Xo', '.X...X...X', '.XX.XX.XX.', '..XXXXXX..', '.XXXXXXXX.', 'XXXXXXXXXX', '.X.X..X.X.'],
    ['X..X..X..X', '.X.XXXX.X.', '..XoXXoX..', 'XXXXXXXXXX', '..XXXXXX..', '.X.XXXX.X.', 'X..X..X..X', '...X..X...'],
    ['...XXXX...', '..XXXXXX..', '.XXoXXoXX.', 'XXXXXXXXXX', 'XX.XXXX.XX', '...XXXX...', '..XXXXXX..', 'XXXXXXXXXX'],
    ['X........X', 'XX.XXXX.XX', 'XXXoXXoXXX', 'XXXXXXXXXX', 'X.XXXXXX.X', '..X.XX.X..', '..XXXXXX..', '.XX....XX.']];
  var HERO = ['...XXXX...', '...XooX...', '...XXXX...', '.XXXXXXXX.', 'X.XXXXXX.X', '..XXXXXX..', '..XX..XX..', '.XXX..XXX.'];
  function sprite(rows, col) {
    var r = '';
    rows.forEach(function (line, y) { line.split('').forEach(function (c, x) { if (c !== '.') r += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + (c === 'o' ? '#fff' : col) + '"/>'; }); });
    return '<svg class="spr" viewBox="0 0 10 8" shape-rendering="crispEdges">' + r + '</svg>';
  }
  var RUNE = {
    '리눅스 계정과 권한': '"그림자 파일을 지키는 자, 서버를 지키리라."', '로그 관리': '"발자국은 지워지지 않는다. utmp, wtmp, btmp."', '윈도우 보안': '"창문 성의 열쇠 창고는 SAM이라 불린다."', '악성코드': '"탈을 쓴 목마와 기어 다니는 벌레를 구별하라."',
    'TCP/IP와 포트스캔': '"세 번의 악수 없이는 문이 열리지 않는다."', 'DoS / DDoS 공격': '"홍수는 이름에 수법을 새긴다."', '스푸핑과 스니핑': '"가짜 얼굴과 엿듣는 귀를 조심하라."', '보안 장비와 VPN': '"파수꾼은 알리고, 문지기는 막는다."',
    '웹 취약점': '"거미는 입력창의 틈으로 실을 뽑는다."', '세션과 쿠키': '"과자에도 봉인이 필요하다."', '시큐어 코딩과 메모리 취약점': '"넘치는 잔은 성벽을 무너뜨린다."', 'OWASP Top 10': '"열 가지 재앙 중 첫째는 문지기의 태만이라."',
    '보안 3요소': '"비밀, 온전함, 쓰임. 세 기둥이 신전을 받친다."', '암호 알고리즘': '"열쇠 하나의 길과 열쇠 한 쌍의 길."', 'PKI와 전자서명': '"오직 주인만이 가진 인장이 진실을 증명한다."', '접근통제 모델': '"누가, 무엇에, 어디까지."',
    '관리체계와 ISMS-P': '"왕국의 법전은 세 장으로 이루어진다."', '위험관리': '"위험은 받거나, 줄이거나, 피하거나, 넘긴다."', 'BCP / DRP': '"불타도 다시 서는 성을 설계하라."', '개인정보 관련 법규': '"백성의 이름을 잃으면 곧장 알릴지어다."'
  };
  /* [보스의 수수께끼, 마도서 기록] */
  var RAW = {
    1: [['"내 금고의 암호 지문(해시)은 어느 두루마리에 잠들어 있느냐!"', '/etc/shadow. passwd는 누구나 읽으니 해시는 그림자 속에 숨겼다.'], ['"755의 봉인. 이 숫자의 뜻을 말해 보아라!"', '주인 rwx, 동료 r-x, 이방인 r-x.'], ['"umask 022의 저주 아래 태어난 파일, 그 권한은?"', '666 − 022 = 644.'], ['"문을 두드리다 실패한 자들의 이름은 어느 장부에?"', 'btmp. lastb 주문으로 읽는다.'], ['"SetUID 인장이 찍힌 검을 평민이 휘두르면 누구의 힘이 깃드는가?"', '검 주인(파일 소유자)의 힘.'], ['"창문 성의 로컬 계정 지문은 어느 금고에?"', 'SAM 파일.'], ['"선물인 척 성문을 통과하나 스스로 새끼를 치지 않는 것은?"', '트로이 목마.']],
    2: [['"SYN, SYN, SYN… 대답(ACK) 없는 손짓으로 성문을 마비시키는 주문은?"', 'SYN Flood. 연결 대기 큐가 가득 찬다.'], ['"거짓 답장으로 이웃의 주소록(ARP)을 바꿔치기하는 술수는?"', 'ARP Spoofing.'], ['"희생자의 가면을 쓰고 온 마을에 ping을 외치는 저주는?"', 'Smurf. 메아리가 희생자를 덮친다.'], ['"Xmas의 밤, 내 몸에 켜지는 깃발은?"', 'FIN + PSH + URG.'], ['"IPSec의 두 형제 중 말을 암호로 감싸는 자는?"', 'ESP. AH는 인증과 무결성만.'], ['"알려진 악당의 초상화와 대조해 잡는 파수꾼의 방식은?"', '오용(시그니처) 탐지.'], ['"Land의 저주는 어떤 화살을 쏘는가?"', '출발지와 목적지가 같은 패킷.']],
    3: [['"내 주입의 독을 근본부터 막는 방패는 무엇이냐?"', 'Prepared Statement. 쿼리와 값을 분리한다.'], ['"벽에 새긴 글귀가 읽는 자의 눈에서 살아 움직인다. 이 술법은?"', 'XSS.'], ['"잠든 자의 손을 빌려 명령을 내리는 CSRF, 무엇으로 막겠느냐?"', 'CSRF 토큰.'], ['"HttpOnly의 봉인은 무엇을 막느냐?"', '자바스크립트의 쿠키 접근.'], ['"넘치는 잔을 막는 비책이 아닌 것을 골라라!"', '검사 없는 strcpy. 그것은 독이다.'], ['"../ 의 계단을 타고 금지된 서고로 내려가는 술법은?"', '경로 조작(Path Traversal).'], ['"2021년의 열 재앙 중 첫째는 무엇이냐?"', '접근통제 실패.']],
    4: [['"이 중 열쇠 하나의 일족이 아닌 자를 가려내라."', 'RSA는 열쇠 한 쌍(공개키)의 일족.'], ['"AES는 몇 비트씩 삼키는가?"', '128비트 블록.'], ['"왕의 인장(전자서명)은 무엇으로 찍는가?"', '보내는 이의 개인키.'], ['"RSA 봉인의 힘은 어느 난제에서 오는가?"', '소인수분해.'], ['"Bell-LaPadula의 계율을 옳게 읊은 것은?"', '기밀성. 위를 읽지 말고 아래에 쓰지 말라.'], ['"SHA-256이 남기는 지문의 길이는?"', '256비트.'], ['"적 앞에서도 비밀 열쇠를 나눠 갖는 Diffie-Hellman, 그 쓸모는?"', '키 교환. 단, 상대의 정체는 확인하지 못한다.']],
    5: [['"보물의 손실을 보험 상단에 떠넘기는 계책의 이름은?"', '위험 전가.'], ['"현자들의 뜻을 모아 가늠하는 정성의 기법은?"', '델파이법.'], ['"네 성채 중 가장 빨리 되살아나는 곳은?"', '미러 사이트.'], ['"재물 1,000만, 노출 0.5, 해마다 2번. 연간 손실은?"', 'ALE = 500만 × 2 = 1,000만 원.'], ['"ISMS-P 법전에 없는 장(章)을 골라라!"', '개발 감리 장은 없다. 3영역뿐.'], ['"성이 불타기 전, 지켜야 할 업무의 순서를 정하는 의식은?"', 'BIA(업무영향분석).'], ['"백성의 정보가 새어 나갔다! 며칠 안에 알려야 하느냐?"', '72시간 이내(시행령 기준, 최신 조문 확인).']]
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = x; }); });

  var root, B = null, MK = ['⚔', '🔥', '❄', '⚡'];
  function hearts(n) { var h = ''; for (var i = 0; i < 3; i++) h += '<i class="' + (i < n ? '' : 'off') + '">♥</i>'; return h; }
  function cleared() { return Core.local('dg.clear') || {}; }
  function hud() {
    var rk = Core.rank(RANKS);
    return '<header class="hud"><a href="index.html">▲ 보안의 탑</a><span>' + rk.name + ' Lv.' + (rk.idx + 1) + ' · ' + rk.xp + ' EXP</span><nav><a href="study.html?t=notebook">부활의 제단(' + Core.wrong().length + ')</a><a href="study.html?t=rank">능력치</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>';
  }
  function home(r) {
    var c = cleared();
    var floors = [5, 4, 3, 2, 1].map(function (n) {
      var t = Core.stats(n);
      return '<a class="floor' + (c[n] ? ' clear' : '') + '" href="study.html?s=' + n + '"><b>' + n + 'F</b><div><strong>' + FLOORS[n - 1] + '</strong><small>' + SUBJECTS[n - 1].name + ' · ' + BOSS[n - 1] + '</small></div>' +
        sprite(SPR[n - 1], c[n] ? '#4b5563' : BCOL[n - 1]) + '<em>' + (c[n] ? '정복' : (t.tried ? t.right + '/' + t.total : '미탐험')) + '</em></a>';
    }).join('');
    r.innerHTML = hud() + '<main class="tower"><h1>보 안 의 탑</h1><p>꼭대기의 <b>정보보안기사 증표</b>를 얻으려면 다섯 층의 주인을 쓰러뜨려야 한다.</p><div class="roof">◆ 증표 ◆</div>' + floors +
      '<a class="floor basement" href="study.html?t=cellar"><b>B1</b><div><strong>지하 주문 서고</strong><small>실기 · 주문을 직접 영창 (단답·서술)</small></div><em>' + Core.drillStats().right + '/' + Core.drillStats().total + '</em></a>' +
      '<div class="gate">' + sprite(HERO, '#f59e0b') + '<a class="btn" href="study.html?s=1">1층 입장 ▶</a></div></main>';
  }
  function entrance(n) {
    var s = SUBJECTS[n - 1];
    root.innerHTML = hud() + '<main class="hall"><p class="crumb"><a href="index.html">◀ 탑 지도</a></p><h2>' + n + 'F · ' + FLOORS[n - 1] + '</h2><div class="boss-preview">' + sprite(SPR[n - 1], BCOL[n - 1]) + '<p>' + BOSS[n - 1] + '이(가) 안쪽에서 기다린다. 비석을 눌러 읽고 약점을 익혀라.</p></div>' +
      '<div class="stones">' + s.topics.map(function (t) { return '<details class="stone"><summary>▣ ' + t.t + '</summary><p class="rune">' + (RUNE[t.t] || '') + '</p><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></details>'; }).join('') + '</div>' +
      '<button type="button" class="btn" data-fight="' + n + '">⚔ 보스에게 도전</button></main>';
  }
  function startBattle(key) {
    var ss = Core.session(key, QX);
    if (!ss.pool.length) return altar();
    B = { key: key, ss: ss, hp: 3, fx: '' }; battle();
  }
  function battle() {
    var ss = B.ss, P = ss.pool, n = B.key === 'wrong' ? (ss.cur() || P[P.length - 1]).s : +B.key;
    var bossName = B.key === 'wrong' ? '원한의 망령' : BOSS[n - 1], col = B.key === 'wrong' ? '#a78bfa' : BCOL[n - 1];
    var left = P.length - ss.hits, won = ss.done() && B.hp > 0, lost = B.hp <= 0 && ss.picked == null;
    if (won || lost) {
      if (won && B.key !== 'wrong') { var c = cleared(); c[n] = 1; Core.local('dg.clear', c); }
      root.innerHTML = hud() + '<main class="hall end"><h2>' + (won ? '★ 승 리 ★' : '☠ 쓰러졌다…') + '</h2><p>' + (won ? bossName + '을(를) 물리쳤다! 명중 ' + ss.hits + ' / ' + P.length : '하트가 모두 사라졌다. 명중 ' + ss.hits + '회. 비석을 다시 읽고 도전하라.') + '</p>' +
        sprite(won ? HERO : SPR[n - 1], won ? '#f59e0b' : col) + '<div class="row"><button type="button" class="btn" data-fight="' + B.key + '">다시 도전</button>' + (won && +B.key < 5 ? '<a class="btn" href="study.html?s=' + (+B.key + 1) + '">' + (+B.key + 1) + '층으로 ▲</a>' : '<a class="btn" href="index.html">탑 지도</a>') + '</div></main>';
      return;
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    root.innerHTML = hud() + '<main class="battle"><p class="crumb"><a href="study.html?s=' + n + '">◀ 도망치기</a> · 턴 ' + (ss.i + 1) + ' / ' + P.length + '</p>' +
      '<div class="arena ' + B.fx + '"><div class="side boss"><b>' + bossName + '</b><div class="hpbar"><i style="width:' + Math.round(left / P.length * 100) + '%"></i></div>' + sprite(SPR[n - 1], col) + '</div>' +
      '<div class="side hero"><b>나</b><div class="hearts">' + hearts(B.hp) + '</div>' + sprite(HERO, '#f59e0b') + '</div></div>' +
      '<div class="dialog"><small>' + q.topic + '</small><p>' + q.q + '</p></div>' +
      '<div class="cmds">' + q.o.map(function (o, i) { var c = done ? (i === q.a ? ' right' : (i === ss.picked ? ' wrong' : ' faded')) : ''; return '<button type="button" class="cmd' + c + '" data-opt="' + i + '"' + (done ? ' disabled' : '') + '><i>' + MK[i] + '</i>' + o + '</button>'; }).join('') + '</div>' +
      (done ? '<div class="dialog log"><p class="' + (ok ? 'hit' : 'hurt') + '">' + (ok ? '공격 명중! ' + bossName + '의 체력이 깎였다.' : '반격을 맞았다! 하트 -1') + '</p><p>📖 ' + q.e + '</p><button type="button" class="btn" data-next>' + (B.hp <= 0 ? '…' : '다음 턴 ▶') + '</button></div>' : '') + '</main>';
    B.fx = '';
  }
  function altar() {
    var W = Core.wrong();
    root.innerHTML = hud() + '<main class="hall"><p class="crumb"><a href="index.html">◀ 탑 지도</a></p><h2>부활의 제단</h2><p>' + (W.length ? '쓰러뜨리지 못한 수수께끼 ' + W.length + '개의 원혼이 떠돈다.' : '제단이 고요하다. 남은 원혼이 없다.') + '</p>' +
      W.map(function (q0) { var q = Core.view(q0, QX); return '<details class="stone"><summary>☠ ' + q.q + '</summary><p class="rune">정답: ' + q.o[q.a] + '</p><p>📖 ' + q.e + '</p></details>'; }).join('') +
      (W.length ? '<button type="button" class="btn" data-fight="wrong">원혼들과 재대결 ⚔</button>' : '') + '</main>';
  }
  function status() {
    var rk = Core.rank(RANKS), stat = ['근력(시스템)', '민첩(네트워크)', '지혜(애플리케이션)', '마력(암호·일반)', '통솔(관리·법규)'];
    root.innerHTML = hud() + '<main class="hall"><p class="crumb"><a href="index.html">◀ 탑 지도</a></p><h2>능력치</h2><div class="sheet">' + sprite(HERO, '#f59e0b') + '<h3>' + rk.name + '</h3><p>' + rk.xp + ' EXP ' + (rk.next == null ? '(최고 등급)' : '· 다음 「' + rk.nextName + '」까지 ' + (rk.next - rk.xp)) + '</p>' +
      SUBJECTS.map(function (s) { var p = Core.stats(s.id).pct || 0; var b = ''; for (var i = 0; i < 10; i++) b += '<i class="' + (i < Math.round(p / 10) ? 'on' : '') + '"></i>'; return '<div class="stat"><span>' + stat[s.id - 1] + '</span><div>' + b + '</div><em>' + p + '</em></div>'; }).join('') +
      '</div><button type="button" class="btn ghost" data-reset>캐릭터 초기화</button></main>';
  }
  /* ── 지하 주문 서고: 실기형. 정확한 주문(용어)을 타이핑하면 마법이 발동한다 ── */
  var TOME = [
    { n: '녹슨 열쇠의 마도서', ghost: '사서 유령 "루트"', lore: '첫 번째 서고지기는 모든 문의 주인이었다. 그가 사라진 뒤 열쇠 이름만 남았다.' },
    { n: '폭풍의 마도서', ghost: '등대지기 "패킷"', lore: '파도처럼 밀려오는 신호를 읽던 자. 주문을 잊은 날 등대가 꺼졌다.' },
    { n: '거미줄 마도서', ghost: '필경사 "인젝트"', lore: '글자 하나를 검사하지 않아 책 전체를 빼앗긴 필경사.' },
    { n: '봉인의 마도서', ghost: '열쇠장이 "솔트"', lore: '같은 자물쇠를 두 번 만들지 않던 장인.' },
    { n: '왕국 법전의 마도서', ghost: '기록관 "감사"', lore: '성이 불탄 밤에도 순서를 지켜 기록을 옮긴 노인.' }
  ];
  var DR = null;
  function cellar() {
    DR = null;
    root.innerHTML = hud() + '<main class="hall"><p class="crumb"><a href="index.html">◀ 탑 지도</a></p><h2>지하 주문 서고</h2><p>마도서를 고르면 유령이 묻는다. 주문(정확한 용어)이나 설명을 직접 써서 영창하라.</p>' +
      TOME.map(function (t, i) { var n = i + 1, ok = PB.filter(function (p) { return p.s === n && Core.last(p.id) === 'r'; }).length; return '<button type="button" class="floor tome" data-tome="' + n + '"><b>' + (ok === 8 ? '★' : '📕') + '</b><div><strong>' + t.n + '</strong><small>' + t.ghost + ' · ' + SUBJECTS[i].name + '</small></div><em>' + ok + '/8</em></button>'; }).join('') + '</main>';
  }
  function spell() {
    var t = TOME[DR.sid - 1], power = DR.hits;
    var gauge = '<div class="hpbar mana"><i style="width:' + Math.round(power / 8 * 100) + '%"></i></div>';
    if (DR.done()) { root.innerHTML = hud() + '<main class="hall end"><h2>' + (power >= 6 ? '✦ 마도서 해방 ✦' : '주문이 흩어졌다') + '</h2><p>' + t.ghost + ': "' + (power >= 6 ? '드디어 쉴 수 있겠구나. 이 책은 네 것이다.' : '아직 이르다. 다시 읽고 오너라.') + '"<br>영창 성공 ' + power + ' / 8</p><button type="button" class="btn" data-tome="' + DR.sid + '">다시 영창</button> <button type="button" class="btn ghost" data-shelf>서고로</button></main>'; return; }
    var q = DR.cur(), r = DR.res;
    root.innerHTML = hud() + '<main class="hall"><p class="crumb"><button type="button" class="btn ghost small" data-shelf>◀ 서고</button> ' + t.n + ' · ' + (DR.i + 1) + ' / 8</p>' + (DR.i === 0 && !r ? '<p class="rune">' + t.lore + '</p>' : '') + gauge +
      '<div class="dialog"><small>' + t.ghost + ' · ' + (q.type === 'short' ? '한 마디 주문' : '긴 영창') + '</small><p>' + q.q + '</p></div><form class="chant">' +
      (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="주문 입력…" value="' + Core.esc(DR.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="영창문 작성…"' + (r ? ' readonly' : '') + '>' + Core.esc(DR.text) + '</textarea>') +
      (r ? '' : '<button class="btn" type="submit">✦ 영창</button>') + '</form>' +
      (r ? '<div class="dialog log"><p class="' + (r.ok ? 'hit' : 'hurt') + '">' + (r.ok ? '마법 발동! 책장이 빛난다.' : '불발… 연기만 피어오른다.') + '</p><p>📖 ' + (q.type === 'short' ? '참 주문: ' + q.ans[0] + ' — ' : '핵심 룬 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '</p><button type="button" class="btn" data-dnext>다음 장 ▶</button></div>' : '') + '</main>';
    if (!r) root.querySelector('[name=ans]').focus();
  }
  function study(r) {
    root = r;
    r.addEventListener('submit', function (e) { e.preventDefault(); if (DR) DR.check(e.target.elements.ans.value, function () { spell(); }); });
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tome) { DR = Core.drill(+b.dataset.tome); spell(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-shelf')) cellar();
      else if (b.hasAttribute('data-dnext')) { DR.next(); spell(); window.scrollTo(0, 0); }
      else if (b.dataset.fight) { startBattle(b.dataset.fight); window.scrollTo(0, 0); }
      else if (b.dataset.opt != null && B) { var ok = B.ss.answer(+b.dataset.opt); if (ok === false) B.hp--; B.fx = ok ? 'fx-hit' : 'fx-hurt'; battle(); }
      else if (b.hasAttribute('data-next')) { B.ss.next(); battle(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-reset')) { if (confirm('모든 기록을 지울까요?')) { Core.reset(); status(); } }
    });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'cellar') cellar(); else if (t === 'notebook') altar(); else if (t === 'rank') status(); else entrance(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.dungeon = { home: home, study: study };
})();
