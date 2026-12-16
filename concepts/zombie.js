/* concepts/zombie.js — 좀비 아포칼립스: 밤 5개 = 과목. 맞히면 판자가 쌓이고, 세 번 틀리면 방벽이 뚫린다.
   발전기 단말(명령어·설정 빈칸)과 무전(실기 입력)이 있다. */
(function () {
  var RANKS = ['피난민', '파수꾼', '수색대원', '거점 대장', '최후의 관리자'];
  var NIGHT = [['첫째 밤', '지하 서버실'], ['둘째 밤', '송신탑'], ['셋째 밤', '시립 도서관'], ['넷째 밤', '은행 금고'], ['다섯째 밤', '시청']];
  var SCRAP = {
    '리눅스 계정과 권한': '벽에 분필로: 문 열 권한은 꼭 필요한 사람만.', '로그 관리': '생존 일지 3일째: 누가 문을 두드렸는지 적어 둘 것.', '윈도우 보안': '깨진 모니터에 붙은 쪽지: 금고 이름은 SAM.', '악성코드': '물린 걸 숨기는 사람이 제일 위험하다.',
    'TCP/IP와 포트스캔': '놈들은 들어오기 전에 문마다 두드려 본다.', 'DoS / DDoS 공격': '한 마리는 약하다. 떼가 문제다.', '스푸핑과 스니핑': '아는 목소리라고 문 열지 마.', '보안 장비와 VPN': '경보 깡통줄과 바리케이드는 다르다.',
    '웹 취약점': '배급 신청서에 이상한 글을 적는 자가 있다.', '세션과 쿠키': '출입 팔찌를 도둑맞지 말 것.', '시큐어 코딩과 메모리 취약점': '물탱크는 용량까지만 채운다.', 'OWASP Top 10': '거점이 무너지는 열 가지 이유.',
    '보안 3요소': '비밀, 온전함, 그리고 불이 켜져 있을 것.', '암호 알고리즘': '무전은 암호로. 약탈자도 듣는다.', 'PKI와 전자서명': '대장 명령서는 서명을 확인.', '접근통제 모델': '무기고 열쇠는 등급대로.',
    '관리체계와 ISMS-P': '규칙 없는 거점은 사흘을 못 간다.', '위험관리': '얼마나 자주, 얼마나 크게. 둘 다 계산.', 'BCP / DRP': '여기가 무너지면 어디로 갈지 오늘 정한다.', '개인정보 관련 법규': '생존자 명부가 새면 곧바로 알린다.'
  };
  var RAW = {
    1: ['서버실 문에 낙서. "해시는 ____에 있다." 리눅스의 어느 파일?', '발전기 스크립트 권한이 755다. 무슨 뜻이지?', '새 배급 장부를 만든다. umask 022면 권한은?', '누군가 밤새 로그인을 시도했다. 실패 기록 파일은?', 'SetUID 프로그램을 신입이 실행했다. 누구 권한으로 돌았나?', '노트북이 윈도우다. 로컬 계정 해시는 어디에?', '"구호 프로그램"을 깔았더니 뒷문이 열렸다. 복제는 안 했다. 정체는?'],
    2: ['송신탑에 SYN만 밀려든다. ACK는 없다. 무슨 공격?', '무전 PC들의 ARP 표가 바뀌었다. 누군가 무슨 짓을?', '우리 주소를 사칭한 브로드캐스트 ping. 이름은?', '약탈자가 Xmas 스캔을 돌렸다. 켜진 플래그는?', '다른 거점과 회선을 잇는다. 내용까지 감추려면 IPSec의 무엇?', '수배 벽보와 대조해 침입을 잡는 방식은?', '보낸 곳이 우리 자신인 패킷이 온다. Land의 특징은?'],
    3: ['배급 검색창에 SQL을 넣는 자가 있다. 근본 대책은?', '게시판 공지를 열면 스크립트가 돈다. 이 취약점은?', '내 로그인으로 누군가 배급을 신청했다. CSRF 방어책은?', '출입 쿠키에 HttpOnly를 건다. 막는 것은?', '물탱크(버퍼) 넘침 대책 목록. 가짜 대책은?', '누군가 ../ 로 무기 목록을 읽었다. 수법 이름은?', '벽보: 2021년 가장 위험한 1위 항목은?'],
    4: ['약탈품 속 암호 도구 넷. 대칭키가 아닌 것은?', '무전 암호화에 AES를 쓴다. 블록 크기는?', '대장 명령서에 서명한다. 어떤 키로?', '금고 문의 RSA. 왜 못 푸는 거지?', '무기고 문서 규칙 Bell-LaPadula. 맞는 설명은?', '보급 파일 검증에 SHA-256. 출력 길이는?', '처음 만난 거점과 키를 만든다. Diffie-Hellman의 용도는?'],
    5: ['창고 손실을 보험조합에 넘긴다. 무슨 처리?', '노인들의 경험을 모아 위험을 가늠한다. 정성 기법은?', '시청이 무너지면 즉시 옮겨 갈 예비 거점 유형은?', '발전기 1,000만, 노출계수 0.5, 연 2회 고장. ALE는?', '재건 규정집 ISMS-P. 없는 항목은?', '무엇부터 살릴지 정하는 분석의 이름은?', '생존자 명부가 유출됐다. 통지는 원칙적으로 언제까지?']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, G = null, dr = null, M = null;
  function held() { return Core.local('zb.held') || {}; }
  function btn(attr, t, c) { return '<button type="button" class="zb' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function head() { var rk = Core.rank(RANKS); return '<header class="top"><a href="index.html">☣ 마지막 거점</a><span>' + rk.name + '</span><nav><a href="study.html?t=cmd">발전기 단말</a><a href="study.html?t=radio">무전</a><a href="study.html?t=notebook">뚫린 곳 ' + Core.wrong().length + '</a><a href="study.html?t=rank">생존 기록</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="camp">' + h + '</main>'; }
  function home(r) {
    var h = held(), n = Object.keys(h).length;
    r.innerHTML = head() + '<main class="camp home"><p class="day">DAY</p><h1>' + (n + 1 > 5 ? '새벽' : n + 1) + '</h1><p>' + (n === 5 ? '다섯 밤을 모두 버텼다.' : '다섯 밤을 버티면 구조 헬기가 온다.') + '</p><div class="nights">' +
      NIGHT.map(function (x, i) { var k = i + 1; return '<a class="night' + (h[k] ? ' held' : '') + '" href="study.html?s=' + k + '"><i>' + (h[k] ? '✓' : k) + '</i><b>' + x[0] + ' · ' + x[1] + '</b><small>' + SUBJECTS[i].name + '</small></a>'; }).join('') + '</div></main>';
  }
  function prep(n) {
    var s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← 거점 지도</a></p><h2>' + NIGHT[n - 1][0] + ': ' + NIGHT[n - 1][1] + '</h2><p>' + s.name + ' · 해가 지기 전에 쪽지를 읽어 두자. 세 번 틀리면 방벽이 뚫린다.</p>' + btn('data-night="' + n + '"', '밤을 맞이한다', 'go') + '<h3>주운 쪽지</h3>' +
      s.topics.map(function (t) { return '<details><summary>' + t.t + '</summary><p class="scrap">' + (SCRAP[t.t] || '') + '</p><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></details>'; }).join(''));
  }
  function night() {
    var ss = G.ss, P = ss.pool;
    if (!P.length) return page('<h2>뚫린 곳이 없다</h2><p><a href="index.html">거점 지도로</a></p>');
    var lost = G.miss >= 3 && ss.picked == null;
    if (ss.done() || lost) {
      var won = G.miss < 3;
      if (won && G.key !== 'wrong') { var h = held(); h[G.key] = 1; Core.local('zb.held', h); }
      return page('<h2 class="' + (won ? 'dawn' : 'dead') + '">' + (won ? '동이 튼다. 버텨 냈다.' : '방벽이 뚫렸다.') + '</h2><p>세운 판자 ' + ss.hits + '장 · 피해 ' + G.miss + '회</p><p>' + btn('data-night="' + G.key + '"', won ? '한 번 더 버틴다' : '다시 막는다', 'go') + ' <a class="zb" href="index.html">거점 지도</a></p>');
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    var planks = ''; for (var k = 0; k < 7; k++) planks += '<i class="' + (k < ss.hits ? 'on' : '') + '"></i>';
    page('<div class="scene d' + G.miss + '"><div class="horde"><span>🧟</span><span>🧟</span><span>🧟</span></div><div class="wall">' + planks + '</div><div class="me">🏠</div></div><div class="hud"><span>방벽 ' + '■'.repeat(3 - G.miss) + '□'.repeat(G.miss) + '</span><span>' + (ss.i + 1) + ' / ' + P.length + '</span></div><p class="q">' + q.q + '</p><div class="opts">' +
      q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), o, done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>' +
      (done ? '<div class="log"><b>' + (ok ? '판자 한 장을 박았다.' : '놈들이 다가온다.') + '</b><br>' + q.e + '</div>' + btn('data-next', '계속', 'go') : ''));
  }
  function newMachine() { M = { pool: shuffle(CMDS), i: 0, hits: 0, res: null, text: '' }; machine(); }
  function machine() {
    if (M.i >= M.pool.length) return page('<h2 class="dawn">발전기 재가동</h2><p>복구한 명령 ' + M.hits + ' / ' + M.pool.length + '</p>' + btn('data-cmd', '처음부터', 'go'));
    var q = M.pool[M.i], r = M.res;
    page('<p><a href="index.html">← 거점 지도</a></p><h2>발전기 단말</h2><p>화면 일부가 타 버렸다. 빈칸에 들어갈 말만 입력해라. (' + (M.i + 1) + ' / ' + M.pool.length + ')</p><div class="term"><i># ' + q.q + '</i><code>$ ' + Core.esc(q.code) + '</code></div><form data-f="cmd"><input name="ans" autocomplete="off" spellcheck="false" placeholder="빈칸" value="' + Core.esc(M.text) + '"' + (r ? ' readonly' : '') + '>' + (r ? '' : '<button class="zb go" type="submit">ENTER</button>') + '</form>' +
      (r ? '<div class="log"><b>' + (r.ok ? '[ OK ]' : '[ FAIL ] 정답: ' + q.ans[0]) + '</b><br>' + q.e + '</div>' + btn('data-mnext', '다음 명령', 'go') : ''));
    if (!r) root.querySelector('[name=ans]').focus();
  }
  function radioMenu() { page('<p><a href="index.html">← 거점 지도</a></p><h2>무전</h2><p>다른 생존자들이 묻는다. 직접 답해 줘야 한다.</p><div class="opts">' + NIGHT.map(function (x, i) { return btn('data-radio="' + (i + 1) + '"', x[1] + ' 생존자 · ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function radio() {
    if (dr.done()) return page('<h2 class="dawn">교신 종료</h2><p>' + dr.hits + ' / ' + dr.pool.length + (dr.hits >= 6 ? ' · "고맙다. 우리도 오늘 밤 버틸 수 있겠어."' : ' · "잡음이 심해. 다시 불러 줘."') + '</p>' + btn('data-radio="' + dr.sid + '"', '다시 교신', 'go'));
    var q = dr.cur(), r = dr.res;
    page('<p>' + NIGHT[dr.sid - 1][1] + ' 주파수 · ' + (dr.i + 1) + ' / ' + dr.pool.length + '</p><p class="q">"치직… ' + q.q + ' 오버."</p><form data-f="radio">' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="답신" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="자세히 답신"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="zb go" type="submit">송신</button>') + '</form>' +
      (r ? '<div class="log"><b>' + (r.ok ? '"알아들었다."' : '"그게 맞아?"') + '</b><br>' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '</div>' + btn('data-dnext', '다음 교신', 'go') : ''));
  }
  function notebook() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 거점 지도</a></p><h2>뚫린 곳</h2>' + (W.length ? btn('data-night="wrong"', W.length + '곳 보수하러 간다', 'go') : '<p>모든 곳이 막혀 있다.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function record() {
    var rk = Core.rank(RANKS), h = held();
    page('<p><a href="index.html">← 거점 지도</a></p><h2>생존 기록</h2><p><b>' + rk.name + '</b> · ' + rk.xp + '점' + (rk.next == null ? '' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp)) + '</p><ul class="rec">' + NIGHT.map(function (x, i) { var t = Core.stats(i + 1); return '<li>' + x[0] + ' ' + x[1] + ' — ' + (h[i + 1] ? '버팀' : '미확보') + ' · 정답률 ' + (t.pct == null ? '-' : t.pct + '%') + '</li>'; }).join('') + '</ul>' + btn('data-reset', '기록 초기화'));
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.night) { G = { key: d.night, ss: Core.session(d.night, QX), miss: 0 }; night(); }
      else if (d.opt != null) { if (G.ss.answer(+d.opt) === false) G.miss++; night(); }
      else if (b.hasAttribute('data-next')) { G.ss.next(); night(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-cmd')) newMachine();
      else if (b.hasAttribute('data-mnext')) { M.i++; M.res = null; M.text = ''; machine(); }
      else if (d.radio) { dr = Core.drill(+d.radio); radio(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); radio(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); record(); } }
    });
    r.addEventListener('submit', function (e) {
      e.preventDefault(); var v = e.target.elements.ans.value;
      if (e.target.dataset.f === 'cmd') { if (M.res || !v.trim()) return; var q = M.pool[M.i]; M.text = v; Core.judge(q, v, function (res) { if (M.res || M.pool[M.i] !== q) return; M.res = res; Core.record(q.id, res.ok); if (res.ok) M.hits++; machine(); }); }
      else if (dr) dr.check(v, function () { radio(); });
    });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'cmd') newMachine(); else if (t === 'radio') radioMenu(); else if (t === 'notebook') notebook(); else if (t === 'rank') record(); else prep(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.zombie = { home: home, study: study };
})();
