/* concepts/heist.js — 금고털이 케이퍼: 은행 5곳이 의뢰한 모의침투. 작전 설계도의 관문 7개를 뚫는다.
   출발 전에 팀원을 배치하면 능력이 달라진다. 사후 보고(실기 직접 입력)가 있다. */
(function () {
  var RANKS = ['망보기', '배선공', '금고 기술자', '설계자', '전설의 레드팀'];
  var JOB = ['항구신탁 · 전산실', '중앙저축 · 통신 맨홀', '달빛은행 · 인터넷 창구', '철문금고 · 암호 보관소', '시민은행 · 준법감시실'];
  var CREW = [
    { id: 'hack', icon: '💻', name: '해커 나루', d: '오답 보기 2개를 지운다 · 2회' },
    { id: 'scout', icon: '🔭', name: '정찰 소희', d: '이 관문의 개념 자료를 훔쳐본다 · 3회' },
    { id: 'solo', icon: '🧤', name: '단독 진행', d: '도움 없음. 성공하면 기록에 [무지원]이 찍힌다' }
  ];
  var USES = { hack: 2, scout: 3, solo: 0 };
  var RAW = {
    1: ['관문 1. 전산실 리눅스 서버. 우리가 노릴 패스워드 해시는 어느 파일에 있나?', '관문 2. 경비 스크립트 권한이 755. 설계도에 뭐라고 적을까?', '관문 3. 흔적용 메모 파일을 만든다. umask 022면 권한은?', '관문 4. 우리가 비밀번호를 틀리면 어느 파일에 흔적이 남나?', '관문 5. SetUID 점검 도구를 발견. 일반 계정으로 돌리면 누구 권한인가?', '관문 6. 지점장 PC는 윈도우. 로컬 계정 해시가 있는 파일은?', '관문 7. 정문 통과용 "청소 일정 앱". 위장만 하고 복제는 안 한다. 분류는?'],
    2: ['관문 1. 부하 시험. SYN만 쏟아부어 대기 큐를 채우는 기법의 이름은?', '관문 2. 맨홀 속 스위치. 가짜 ARP 응답으로 창구 트래픽을 끌어오는 기법은?', '관문 3. 위조 출발지 + 브로드캐스트 ping. 보고서에 적을 공격명은?', '관문 4. 경보 로그에 Xmas 스캔. 우리 패킷에 켜 둔 플래그는?', '관문 5. 지점 간 VPN. 내용까지 암호화하는 IPSec 프로토콜은?', '관문 6. 은행 IDS는 알려진 패턴만 본다. 이 탐지 방식의 이름은?', '관문 7. 구형 라우터에 Land Attack 시험. 이 공격의 특징은?'],
    3: ['관문 1. 창구 로그인이 SQL에 취약했다. 권고안에 적을 근본 대책은?', '관문 2. 상담 게시판에 심은 시험 스크립트가 직원 브라우저에서 돌았다. 취약점명은?', '관문 3. 이체 버튼을 외부 페이지에서 눌리게 만들었다. CSRF 권고 대책은?', '관문 4. 세션 쿠키를 못 훔쳤다. HttpOnly 때문이다. 이 속성이 하는 일은?', '관문 5. ATM 프로그램 버퍼 오버플로우. 권고 대책 목록에서 빼야 할 것은?', '관문 6. 명세서 다운로드에 ../ 가 먹혔다. 기법 이름은?', '관문 7. 이사회 발표 자료. OWASP Top 10(2021) 1위는?'],
    4: ['관문 1. 금고 관리 장비의 알고리즘 목록. 대칭키가 아닌 것은?', '관문 2. 금고 로그는 AES로 잠겨 있다. 블록 크기는?', '관문 3. 출고 명령서를 위조하려면 무엇이 필요한가? 서명 생성에 쓰는 키는?', '관문 4. 금고 인증서는 RSA. 우리가 못 깨는 수학적 이유는?', '관문 5. 문서고는 Bell-LaPadula로 돌아간다. 옳은 설명은?', '관문 6. 감시 영상 무결성은 SHA-256. 해시 길이는?', '관문 7. 두 금고가 공개 회선에서 키를 만든다. Diffie-Hellman의 용도는?'],
    5: ['관문 1. 은행은 털렸을 때를 대비해 보험에 들었다. 위험 처리 방식은?', '관문 2. 준법팀은 전문가 의견으로 위험을 매긴다. 이 정성 기법의 이름은?', '관문 3. 본점이 마비되면 즉시 이어받는, 가장 빠른 복구 사이트는?', '관문 4. 금고 시스템 1,000만 원, 노출계수 0.5, ARO 2. 견적서의 ALE는?', '관문 5. 벽에 걸린 ISMS-P 구성도. 누가 끼워 넣은 가짜 항목은?', '관문 6. 지점 40개 중 무엇부터 복구할지 정하는 절차는?', '관문 7. 시험 중 진짜 유출 흔적을 발견했다. 은행은 원칙적으로 언제까지 통지해야 하나?']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, G = null, dr = null;
  function btn(attr, t, c) { return '<button type="button" class="hb' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function head() { var rk = Core.rank(RANKS); return '<header class="top"><a href="index.html">▣ THE BLUEPRINT</a><span>' + rk.name + '</span><nav><a href="study.html?t=debrief">사후 보고</a><a href="study.html?t=notebook">실패한 관문 ' + Core.wrong().length + '</a><a href="study.html?t=rank">팀 전적</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="plan">' + h + '</main>'; }
  function home(r) {
    var done = Core.local('heist.done') || {};
    r.innerHTML = head() + '<main class="plan"><p class="stampline">의뢰 계약 체결 · 모의침투</p><h1>털리기 전에, 우리가 먼저 턴다</h1><p class="sub">은행 다섯 곳이 자기 보안을 시험해 달라고 의뢰했다. 작업을 고르자.</p><div class="jobs">' +
      JOB.map(function (j, i) { var k = i + 1, t = Core.stats(k); return '<a class="job" href="study.html?s=' + k + '"><small>JOB 0' + k + (done[k] ? ' · ' + (done[k] === 'solo' ? '무지원 완수' : '완수') : '') + '</small><b>' + j + '</b><span>' + SUBJECTS[i].name + '</span><i>' + t.right + ' / ' + t.total + '</i></a>'; }).join('') + '</div></main>';
  }
  function brief(n) {
    var s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← 작업 목록</a></p><h2>' + JOB[n - 1] + '</h2><p class="sub">누구를 데려갈까? 한 명만 배치할 수 있다.</p><div class="crew">' +
      CREW.map(function (c) { return btn('data-start="' + n + '" data-crew="' + c.id + '"', '<i>' + c.icon + '</i><b>' + c.name + '</b><small>' + c.d + '</small>', 'member'); }).join('') + '</div><h3>사전 조사 파일</h3>' +
      s.topics.map(function (t) { return '<details><summary>' + t.t + '</summary><ul>' + t.pts.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></details>'; }).join(''));
  }
  function start(key, crew) { G = { key: key, ss: Core.session(key, QX), crew: crew, left: USES[crew], cut: [], peek: false, log: [] }; job(); }
  function job() {
    var ss = G.ss, P = ss.pool;
    if (!P.length) return page('<h2>실패한 관문이 없다</h2><p><a href="index.html">작업 목록으로</a></p>');
    if (ss.done()) {
      var full = ss.hits === P.length;
      if (full && G.key !== 'wrong') { var d = Core.local('heist.done') || {}; if (d[G.key] !== 'solo') d[G.key] = G.crew; Core.local('heist.done', d); }
      return page('<div class="end"><p class="stampline">' + (full ? 'ALL CLEAR' : 'PARTIAL') + '</p><h2>' + (full ? '금고까지 도달했다' + (G.crew === 'solo' ? ' · 무지원' : '') : '중간에 경보가 울렸다') + '</h2><p>돌파 ' + ss.hits + ' / ' + P.length + '</p><div class="acts">' + btn('data-start="' + G.key + '" data-crew="' + G.crew + '"', '같은 편성으로 재시도', 'go') + ' <a class="hb" href="index.html">작업 목록</a></div></div>');
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a, path = '';
    for (var k = 0; k < P.length; k++) path += (k ? '<u></u>' : '') + '<i class="' + (k < G.log.length ? (G.log[k] ? 'ok' : 'no') : k === ss.i ? 'now' : '') + '">' + (k + 1) + '</i>';
    var help = '';
    if (!done && G.crew === 'hack') help = btn('data-help' + (G.left && !G.cut.length ? '' : ' disabled'), '💻 보기 2개 지우기 (' + G.left + ')');
    if (!done && G.crew === 'scout') help = btn('data-help' + (G.left && !G.peek ? '' : ' disabled'), '🔭 개념 훔쳐보기 (' + G.left + ')');
    var topic = SUBJECTS[q.s - 1].topics.filter(function (t) { return t.t === q.topic; })[0];
    page('<div class="path">' + path + '<u></u><i class="vault">🏦</i></div><div class="sheet"><small>' + JOB[q.s - 1] + ' · ' + q.topic + '</small><h3>' + q.q + '</h3><div class="opts">' +
      q.o.map(function (o, i) { var cut = !done && G.cut.indexOf(i) >= 0; return btn('data-opt="' + i + '"' + (done || cut ? ' disabled' : ''), o + (done && i === q.a ? '  ✓ 정답' : done && i === ss.picked ? '  ✕ 내 선택' : ''), done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : cut ? 'cut' : ''); }).join('') + '</div>' +
      (G.peek && !done && topic ? '<ul class="peek">' + topic.pts.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') +
      (done ? '<div class="memo ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '관문 돌파.' : '경보 발생.') + '</b> ' + q.e + '</div>' : '') +
      '<div class="acts">' + help + (done ? btn('data-next', ss.i + 1 >= P.length ? '작전 종료' : '다음 관문 →', 'go') : '') + '</div></div>');
  }
  function useHelp() {
    var q = G.ss.cur(); if (!G.left || G.ss.picked != null) return;
    if (G.crew === 'hack') { if (G.cut.length) return; G.cut = Core.shuffled([0, 1, 2, 3].filter(function (i) { return i !== q.a; })).slice(0, 2); }
    else if (G.crew === 'scout') { if (G.peek) return; G.peek = true; }
    else return;
    G.left--; job();
  }
  function debriefMenu() { page('<p><a href="index.html">← 작업 목록</a></p><h2>사후 보고</h2><p class="sub">의뢰인이 질문한다. 보기 없이 직접 써서 답한다 (실기 대비)</p><div class="opts">' + JOB.map(function (j, i) { return btn('data-deb="' + (i + 1) + '"', j + ' — ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function debrief() {
    if (dr.done()) return page('<div class="end"><p class="stampline">REPORT FILED</p><h2>보고 완료</h2><p>' + dr.hits + ' / ' + dr.pool.length + '</p><div class="acts">' + btn('data-deb="' + dr.sid + '"', '다시 보고', 'go') + ' <a class="hb" href="index.html">작업 목록</a></div></div>');
    var q = dr.cur(), r = dr.res;
    page('<div class="sheet"><small>' + JOB[dr.sid - 1] + ' · 질의 ' + (dr.i + 1) + ' / ' + dr.pool.length + '</small><h3>' + q.q + '</h3><form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="보고 내용" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="5" placeholder="보고서 문장으로 작성"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<div class="acts"><button class="hb go" type="submit">제출</button></div>') + '</form>' +
      (r ? '<div class="memo ' + (r.ok ? 'ok' : 'no') + '"><b>' + (r.ok ? '의뢰인 승인.' : r.partial ? '보완 요청.' : '반려.') + '</b> ' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '모범 보고: ') + q.e + '</div><div class="acts">' + btn('data-dnext', '다음 질의 →', 'go') + '</div>' : '') + '</div>');
  }
  function notebook() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 작업 목록</a></p><h2>실패한 관문</h2>' + (W.length ? '<div class="acts">' + btn('data-start="wrong" data-crew="solo"', W.length + '곳 재돌파', 'go') + '</div>' : '<p>실패한 관문이 없다.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function record() {
    var rk = Core.rank(RANKS), d = Core.local('heist.done') || {};
    page('<p><a href="index.html">← 작업 목록</a></p><h2>팀 전적</h2><div class="sheet"><h3>' + rk.name + ' · ' + rk.xp + '점</h3><p>' + (rk.next == null ? '더 오를 곳이 없다.' : rk.nextName + '까지 ' + (rk.next - rk.xp)) + '</p>' +
      JOB.map(function (j, i) { var t = Core.stats(i + 1); return '<p class="row"><span>' + j + '</span><span>' + (d[i + 1] ? (d[i + 1] === 'solo' ? '무지원 완수' : '완수') : '미완') + ' · 진도 ' + t.tried + '/' + t.total + ' · 정답률 ' + (t.pct == null ? '-' : t.pct + '%') + '</span></p>'; }).join('') + '</div><div class="acts">' + btn('data-reset', '기록 초기화') + '</div>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
      if (d.start) start(d.start, d.crew);
      else if (d.opt != null) { var ok = G.ss.answer(+d.opt); if (ok !== null) G.log.push(ok); job(); }
      else if (b.hasAttribute('data-help')) useHelp();
      else if (b.hasAttribute('data-next')) { G.ss.next(); G.cut = []; G.peek = false; job(); window.scrollTo(0, 0); }
      else if (d.deb) { dr = Core.drill(+d.deb); debrief(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); debrief(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); record(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { debrief(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'debrief') debriefMenu(); else if (t === 'notebook') notebook(); else if (t === 'rank') record(); else brief(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.heist = { home: home, study: study };
})();
