/* concepts/escape.js — 방탈출 카페: 방 5개. 자물쇠(문제) 7개를 풀면 비밀번호 숫자가 하나씩 드러나고 문이 열린다.
   CCTV(OX 판별)와 마지막 금고(실기 입력)가 있다. */
(function () {
  var RANKS = ['첫 방문', '힌트 손님', '단골', '탈출 고수', '전설의 탈출가'];
  var ROOM = [['잠긴 서버실', '4096137'], ['끊어진 통신실', '2203850'], ['거미줄 서재', '8014472'], ['암호학자의 금고방', '6120958'], ['감사 전날의 사무실', '7232291']];
  var CLUE = {
    '리눅스 계정과 권한': '벽의 낙서: "4-2-1, 읽고 쓰고 실행하고"', '로그 관리': '책상 밑 메모: "u 지금, w 과거, b 실패"', '윈도우 보안': '창틀의 글씨: "S.A.M."', '악성코드': '액자 뒤: "선물 상자를 조심해"',
    'TCP/IP와 포트스캔': '전화기 옆: "세 번 울려야 연결"', 'DoS / DDoS 공격': '달력의 표시: 홍수, 증폭, 조각', '스푸핑과 스니핑': '거울 글씨: "보이는 게 진짜일까"', '보안 장비와 VPN': '문틈 쪽지: "알리는 자와 막는 자"',
    '웹 취약점': "책갈피: \" ' 하나가 문을 연다\"", '세션과 쿠키': '과자통: "뚜껑 세 개"', '시큐어 코딩과 메모리 취약점': '넘친 컵 자국', 'OWASP Top 10': '벽보: 열 가지 경고',
    '보안 3요소': '세 개의 촛대', '암호 알고리즘': '열쇠 한 개와 열쇠 두 개', 'PKI와 전자서명': '봉랍 도장', '접근통제 모델': '출입 등급표',
    '관리체계와 ISMS-P': '서류철 세 권', '위험관리': '저울', 'BCP / DRP': '비상구 지도', '개인정보 관련 법규': '빨간 전화기와 시계'
  };
  var RAW = {
    1: [['자물쇠에 새겨진 질문: "비밀번호의 지문은 어느 파일에 숨었나?" (리눅스)', '/etc/shadow'], ['권한판에 755가 적혀 있다. 올바른 해석은?', '소유자 rwx, 그룹·기타 r-x'], ['umask 022라는 쪽지. 새 파일 권한을 맞춰라.', '644'], ['실패한 손님의 기록(lastb)은 어느 장부에?', 'btmp'], ['SetUID 열쇠를 돌리면 누구의 힘이 나오나?', '파일 소유자'], ['윈도우 서랍의 해시 보관함은?', 'SAM'], ['선물 상자 속 정체. 복제는 하지 않는다.', '트로이 목마']],
    2: [['전화가 SYN만 울리고 끊긴다. 무슨 공격인가?', 'SYN Flood'], ['주소록(ARP)이 바꿔치기됐다. 수법은?', 'ARP Spoofing'], ['방송으로 ping을 퍼뜨려 되돌려 받는 함정의 이름은?', 'Smurf'], ['크리스마스 전구 스위치. 켜야 할 플래그 셋은?', 'FIN·PSH·URG'], ['통신 상자를 암호로 감싸는 프로토콜은?', 'ESP'], ['수배 전단과 대조하는 탐지법은?', '오용 탐지'], ['Land라는 이름표. 이 패킷의 특징은?', '출발지=목적지']],
    3: [['서재 컴퓨터의 로그인 창을 지키는 근본 방법은?', 'Prepared Statement'], ['방명록 글씨가 살아 움직인다. 취약점은?', 'XSS'], ['잠든 손님의 손으로 버튼이 눌린다. 막을 방법은?', 'CSRF 토큰'], ['과자통의 HttpOnly 뚜껑이 막는 것은?', '스크립트의 쿠키 접근'], ['"넘침 방지" 상자 중 가짜 열쇠를 골라라.', 'strcpy는 원인'], ['../ 발자국이 금지된 서랍으로 이어진다. 이름은?', '경로 조작'], ['벽보 1번 자리(2021)에 들어갈 항목은?', '접근통제 실패']],
    4: [['열쇠 꾸러미에서 대칭키가 아닌 것은?', 'RSA'], ['AES 상자의 한 칸(블록) 크기는?', '128비트'], ['봉투에 서명하려면 어떤 도장이 필요한가?', '송신자 개인키'], ['RSA 금고가 버티는 이유는?', '소인수분해의 어려움'], ['출입 규칙판: Bell-LaPadula를 옳게 읽은 것은?', '기밀성, NRU·NWD'], ['SHA-256 지문 판의 칸 수(비트)는?', '256'], ['두 사람이 열쇠를 함께 만드는 도구, 용도는?', '키 교환']],
    5: [['서랍 속 보험증서. 어떤 위험 처리인가?', '전가'], ['회의실 칠판: 전문가 합의로 평가하는 기법은?', '델파이법'], ['가장 빨리 문을 여는 예비 사무실은?', '미러 사이트'], ['계산기: 1,000만 × 0.5 × 2 = ALE?', '1,000만 원'], ['책장에 없어야 하는 ISMS-P 책은?', '개발 감리'], ['비상계획의 첫 지도, 업무 영향을 보는 단계는?', 'BIA'], ['빨간 전화기. 유출 통지는 원칙적으로 언제까지?', '72시간']]
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x[0], '정답 암호: ' + x[1]]; }); });

  var root, room = 1, sel = null, ss = null, cc = { i: 0, pick: null, s: 1 }, dr = null;
  function qs(n) { return QB.filter(function (q) { return q.s === n; }); }
  function solved(n) { return qs(n).filter(function (q) { return Core.last(q.id) === 'r'; }).length; }
  function head() { return '<header class="sign"><a href="index.html">🔒 ESCAPE ROOM 404</a><nav><a href="study.html?t=cctv">CCTV 판별</a><a href="study.html?t=final">마지막 금고</a><a href="study.html?t=notebook">막힌 자물쇠 ' + Core.wrong().length + '</a><a href="study.html?t=rank">탈출 기록</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="roomw">' + h + '</main>'; }
  function home(r) {
    r.innerHTML = head() + '<main class="hallway"><h1>문은 다섯 개.</h1><p>자물쇠를 모두 풀면 문이 열립니다.</p><div class="doors">' +
      ROOM.map(function (x, i) { var n = i + 1, k = solved(n); return '<a class="door' + (k === 7 ? ' open' : '') + '" href="study.html?s=' + n + '"><span class="num">' + n + '</span><b>' + x[0] + '</b><small>' + SUBJECTS[i].name + '</small><em>' + (k === 7 ? '탈출 성공' : '🔒 ' + k + ' / 7') + '</em></a>'; }).join('') + '</div></main>';
  }
  function view() {
    var k = solved(room), code = ROOM[room - 1][1], P = qs(room), s = SUBJECTS[room - 1];
    var locks = P.map(function (q, i) { var o = Core.last(q.id) === 'r'; return '<button type="button" class="lock' + (o ? ' open' : '') + (sel === i ? ' sel' : '') + '" data-lock="' + i + '"><span>' + (o ? code[i] : '?') + '</span><small>' + (CLUE[q.topic] || q.topic) + '</small></button>'; }).join('');
    var panel = '';
    if (sel != null) {
      var v = ss.cur(), done = ss.picked != null, ok = done && ss.picked === v.a;
      panel = '<div class="panel"><p class="q">' + v.q + '</p><div class="keys">' + v.o.map(function (o, i) { return '<button type="button" class="key' + (done ? (ok && i === v.a ? ' good' : i === ss.picked && !ok ? ' bad' : '') : '') + '" data-opt="' + i + '"' + (done ? ' disabled' : '') + '>' + o + '</button>'; }).join('') + '</div>' +
        (done ? (ok ? '<p class="click">철컥! 숫자 <b>' + code[sel] + '</b> 획득.</p><p>' + v.base + '</p>' : '<p class="buzz">삐— 열리지 않는다. 단서 노트를 보고 다시 시도하자.</p><button type="button" class="btn" data-lock="' + sel + '">다시 시도</button>') : '') + '</div>';
    }
    page('<p class="crumb"><a href="index.html">← 복도로</a></p><h2>ROOM ' + room + ' · ' + ROOM[room - 1][0] + '</h2><div class="pad"><span>문 비밀번호</span><b>' + P.map(function (q, i) { return Core.last(q.id) === 'r' ? code[i] : '·'; }).join(' ') + '</b></div>' +
      (k === 7 ? '<div class="escaped">문이 열렸다! ' + ROOM[room - 1][0] + ' 탈출 성공.' + (room < 5 ? ' <a href="study.html?s=' + (room + 1) + '">다음 방으로 →</a>' : '') + '</div>' : '') +
      '<div class="locks">' + locks + '</div>' + panel +
      '<details class="memo"><summary>방에서 발견한 단서 노트 (' + s.name + ')</summary>' + s.topics.map(function (t) { return '<h4>' + t.t + '</h4><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'; }).join('') + '</details>');
  }
  function cctv() {
    var P = OX.filter(function (x) { return x.s === cc.s; }), x = P[cc.i];
    var tabs = [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="tab' + (n === cc.s ? ' on' : '') + '" data-cam="' + n + '">CAM ' + n + '</button>'; }).join('');
    if (!x) { var hit = P.filter(function (p) { return Core.last(p.id) === 'r'; }).length; return page('<h2>녹화 종료</h2><div class="tabs">' + tabs + '</div><p class="click">' + hit + ' / ' + P.length + ' 정확히 판별</p><button type="button" class="btn" data-cam="' + cc.s + '">다시 돌려 보기</button>'); }
    var done = cc.pick != null;
    page('<p class="crumb"><a href="index.html">← 복도로</a></p><h2>CCTV 판별실</h2><p>화면 속 주장이 참인지 거짓인지 고르세요.</p><div class="tabs">' + tabs + '</div><div class="crt"><i>● REC CAM ' + cc.s + ' · ' + (cc.i + 1) + '/' + P.length + '</i><p>' + x.q + '</p></div><div class="ox">' +
      [1, 0].map(function (v) { return '<button type="button" class="key' + (done ? (v === x.a ? ' good' : v === cc.pick ? ' bad' : '') : '') + '" data-ox="' + v + '"' + (done ? ' disabled' : '') + '>' + (v ? 'O 참' : 'X 거짓') + '</button>'; }).join('') + '</div>' +
      (done ? '<p class="' + (cc.pick === x.a ? 'click' : 'buzz') + '">' + (cc.pick === x.a ? '정확하다.' : '속았다!') + ' ' + x.e + '</p><button type="button" class="btn" data-oxnext>다음 화면</button>' : ''));
  }
  function finalMenu() { page('<p class="crumb"><a href="index.html">← 복도로</a></p><h2>마지막 금고</h2><p>여기는 객관식 자물쇠가 없습니다. 암호를 직접 입력하세요.</p><div class="tabs">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="tab" data-vault="' + n + '">금고 ' + n + ' · ' + SUBJECTS[n - 1].name + '</button>'; }).join('') + '</div>'); }
  function vault() {
    if (dr.done()) return page('<h2>' + (dr.hits >= 6 ? '금고가 열렸다!' : '금고는 굳게 닫혀 있다') + '</h2><p class="click">' + dr.hits + ' / ' + dr.pool.length + '</p><button type="button" class="btn" data-vault="' + dr.sid + '">다시 돌리기</button> <a class="btn" href="index.html">복도로</a>');
    var q = dr.cur(), r = dr.res;
    page('<p class="crumb"><a href="study.html?t=final">← 금고 목록</a></p><h2>금고 ' + dr.sid + ' · 다이얼 ' + (dr.i + 1) + ' / ' + dr.pool.length + '</h2><p class="q">' + q.q + '</p><form>' +
      (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="암호 입력" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="설명형 암호"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="btn" type="submit">입력</button>') + '</form>' +
      (r ? '<p class="' + (r.ok ? 'click' : 'buzz') + '">' + (r.ok ? '다이얼이 맞물렸다.' : '틀렸다.') + '</p><p>' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '</p><button type="button" class="btn" data-dnext>다음 다이얼</button>' : ''));
  }
  function notebook() {
    var W = Core.wrong();
    page('<p class="crumb"><a href="index.html">← 복도로</a></p><h2>막힌 자물쇠</h2><p>' + (W.length ? '각 방에서 다시 풀면 사라집니다.' : '막힌 자물쇠가 없습니다.') + '</p>' + W.map(function (q0) { var q = Core.view(q0, QX); return '<details class="memo"><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.base + '</p><a href="study.html?s=' + q.s + '">ROOM ' + q.s + '로 가기</a></details>'; }).join(''));
  }
  function record() {
    var rk = Core.rank(RANKS);
    page('<p class="crumb"><a href="index.html">← 복도로</a></p><h2>탈출 기록</h2><p class="click">' + rk.name + ' · ' + rk.xp + '점</p><table>' + ROOM.map(function (x, i) { return '<tr><td>' + x[0] + '</td><td>자물쇠 ' + solved(i + 1) + '/7</td><td>' + (solved(i + 1) === 7 ? '탈출' : '갇힘') + '</td></tr>'; }).join('') + '</table><button type="button" class="btn" data-reset>기록 초기화</button>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.lock != null) { sel = +d.lock; ss = Core.session(room, QX, { ordered: true }); ss.i = sel; view(); var p = root.querySelector('.panel'); if (p) p.scrollIntoView({ block: 'nearest' }); }
      else if (d.opt != null) { ss.answer(+d.opt); view(); }
      else if (d.cam) { cc.s = +d.cam; cc.i = 0; cc.pick = null; cctv(); }
      else if (d.ox != null) { var x = OX.filter(function (p) { return p.s === cc.s; })[cc.i]; cc.pick = +d.ox; Core.record(x.id, cc.pick === x.a); cctv(); }
      else if (b.hasAttribute('data-oxnext')) { cc.i++; cc.pick = null; cctv(); }
      else if (d.vault) { dr = Core.drill(+d.vault); vault(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); vault(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); record(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { vault(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    room = s >= 1 && s <= 5 ? s : 1;
    if (t === 'notebook') notebook(); else if (t === 'rank') record(); else if (t === 'cctv') cctv(); else if (t === 'final') finalMenu(); else view();
  }
  Concepts.escape = { home: home, study: study };
})();
