/* concepts/er.js — 병원 응급실: 진료과 5곳, 환자 차트 = 문제(진단명 고르기). 응급 호출은 단계별 사고 대응, 구두 처방은 실기 입력. */
(function () {
  var RANKS = ['실습생', '인턴', '레지던트', '전문의', '과장'];
  var DEPT = [['시스템내과', 'SYS'], ['네트워크외과', 'NET'], ['웹감염내과', 'WEB'], ['암호진단과', 'CRY'], ['관리예방과', 'ADM']];
  var TEXTBOOK = {
    '리눅스 계정과 권한': '계정·권한은 활력징후다. 먼저 확인한다.', '로그 관리': '로그는 차트다. 빠진 시간이 있는지 본다.', '윈도우 보안': '해시 저장소 훼손 여부를 촉진한다.', '악성코드': '전파 방식으로 감염병을 분류한다.',
    'TCP/IP와 포트스캔': '맥박(핸드셰이크)이 정상인지 본다.', 'DoS / DDoS 공격': '과호흡 양상으로 원인을 감별한다.', '스푸핑과 스니핑': '환자 신원 확인은 두 번.', '보안 장비와 VPN': '모니터는 알리고, 인공호흡기는 개입한다.',
    '웹 취약점': '감염 경로는 대개 입력창이다.', '세션과 쿠키': '팔찌(세션)가 바뀌면 의료사고.', '시큐어 코딩과 메모리 취약점': '예방접종은 코드 단계에서.', 'OWASP Top 10': '유행 질환 순위표.',
    '보안 3요소': '진단은 셋 중 무엇이 손상됐는지부터.', '암호 알고리즘': '검체에 맞는 시약을 고르듯 알고리즘을 고른다.', 'PKI와 전자서명': '처방전 서명은 본인만.', '접근통제 모델': '차트를 누가 열람할 수 있는가.',
    '관리체계와 ISMS-P': '병원 인증평가처럼 체계를 점검.', '위험관리': '발생 확률과 중증도를 함께 본다.', 'BCP / DRP': '정전에도 수술은 계속돼야 한다.', '개인정보 관련 법규': '환자 정보 유출은 즉시 보고.'
  };
  /* [주호소(문제), 처방 소견] */
  var RAW = {
    1: [['환자 서버: "제 비밀번호 해시가 어디 보관돼 있죠?" 해당 파일은?', 'shadow 확인'], ['검사 결과 권한 755. 판독은?', '소유자만 쓰기 가능'], ['umask 022 환자가 새 파일을 출산. 권한은?', '644'], ['로그인 실패 증상. 판독할 기록 파일은?', 'btmp 판독'], ['SetUID 소견. 일반 사용자가 실행하면 권한은?', '소유자 권한 주의'], ['윈도우 환자의 로컬 해시 위치는?', 'SAM 보호'], ['"도움 주는 프로그램"을 설치한 환자. 자기복제는 없음. 진단명은?', '트로이 목마']],
    2: [['SYN만 쏟아지는 빈맥 환자. 진단명은?', 'SYN Flood'], ['ARP 기억이 뒤바뀐 환자. 진단명은?', 'ARP Spoofing'], ['위조 주소 + 브로드캐스트 ping 증폭. 진단명은?', 'Smurf'], ['Xmas 반점이 보인다. 켜진 플래그는?', 'FIN·PSH·URG'], ['대화가 새어 나가는 환자. 암호화까지 해주는 IPSec 처방은?', 'ESP'], ['기존 증례와 대조해 진단하는 IDS 방식은?', '오용 탐지'], ['Land 감염 패킷의 특징은?', '출발지=목적지']],
    3: [['DB 출혈 환자(SQL Injection). 근치 처방은?', 'Prepared Statement'], ['방문자 브라우저에 발진처럼 번지는 스크립트. 진단명은?', 'XSS'], ['CSRF 예방접종은?', 'CSRF 토큰'], ['HttpOnly 처방이 막는 증상은?', '스크립트의 쿠키 접근'], ['버퍼 넘침 처방전에 섞인 잘못된 약은?', 'strcpy는 독'], ['../ 증상이 보이는 환자. 진단명은?', '경로 조작'], ['올해 교과서(2021) 유병률 1위 질환은?', '접근통제 실패']],
    4: [['검체 중 대칭키가 아닌 것은?', 'RSA'], ['AES 검사 단위(블록) 크기는?', '128비트'], ['처방전 전자서명에 쓰는 키는?', '송신자 개인키'], ['RSA 면역력의 근거는?', '소인수분해'], ['Bell-LaPadula 격리 수칙으로 맞는 것은?', '기밀성, NRU·NWD'], ['SHA-256 검사지의 길이는?', '256비트'], ['Diffie-Hellman 처치의 목적은?', '키 교환']],
    5: [['위험을 보험사에 의뢰(전원)하는 처치는?', '위험 전가'], ['전문의 협진 의견을 모으는 정성 평가는?', '델파이법'], ['가장 빨리 가동되는 예비 병동은?', '미러 사이트'], ['손실 1,000만, EF 0.5, ARO 2. 연간 손실(ALE)은?', '1,000만 원'], ['ISMS-P 검진 항목이 아닌 것은?', '개발 감리'], ['어느 병동부터 복구할지 정하는 분석은?', 'BIA'], ['환자 정보 유출! 정보주체 통지는 원칙적으로?', '72시간 이내']]
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = x; }); });

  var root, ss = null, key = null, T = null, dr = null;
  function head() { return '<header class="er"><a href="index.html">✚ 사이버 응급의료센터</a><nav><a href="study.html?t=code">응급 호출</a><a href="study.html?t=verbal">구두 처방</a><a href="study.html?t=notebook">재진 환자 ' + Core.wrong().length + '</a><a href="study.html?t=rank">근무 평가</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="ward">' + h + '</main>'; }
  function waiting(n) { return QB.filter(function (q) { return q.s === n && Core.last(q.id) !== 'r'; }).length; }
  function home(r) {
    r.innerHTML = head() + '<main class="ward"><svg class="ecg" viewBox="0 0 600 60" preserveAspectRatio="none"><polyline points="0,30 120,30 140,30 150,8 165,52 178,30 300,30 320,30 330,8 345,52 358,30 480,30 500,30 510,8 525,52 538,30 600,30"/></svg><h1>대기 환자 ' + [1, 2, 3, 4, 5].reduce(function (a, n) { return a + waiting(n); }, 0) + '명</h1><div class="board">' +
      DEPT.map(function (d, i) { var w = waiting(i + 1), c = w >= 5 ? 'red' : w >= 1 ? 'yellow' : 'green'; return '<a class="row ' + c + '" href="study.html?s=' + (i + 1) + '"><i>' + d[1] + '</i><span><b>' + d[0] + '</b><small>' + SUBJECTS[i].name + '</small></span><em>' + (w ? '대기 ' + w + '명' : '전원 퇴원') + '</em></a>'; }).join('') + '</div></main>';
  }
  function dept(n) {
    var s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← 전광판</a></p><h2>' + DEPT[n - 1][0] + ' <small>' + s.name + '</small></h2><div class="acts"><button type="button" class="b" data-round="' + n + '">회진 시작 (환자 7명)</button></div><h3>진료 지침서</h3>' +
      s.topics.map(function (t) { return '<details><summary>' + t.t + '</summary><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul><p class="tb">임상 포인트: ' + (TEXTBOOK[t.t] || '') + '</p></details>'; }).join(''));
  }
  function round() {
    var P = ss.pool;
    if (!P.length) return page('<h2>재진 환자가 없습니다</h2><p><a href="index.html">전광판으로</a></p>');
    if (ss.done()) return page('<h2>회진 종료</h2><p class="big">' + ss.hits + ' / ' + P.length + ' 정확한 진단</p><p>' + (ss.hits / P.length >= .8 ? '과장님: "오늘 당직 훌륭했어."' : ss.hits / P.length >= .6 ? '과장님: "기본은 됐어. 재진 환자를 꼭 다시 봐."' : '과장님: "지침서부터 다시 보고 오게."') + '</p><div class="acts"><button type="button" class="b" data-round="' + key + '">다시 회진</button><a class="b line" href="index.html">전광판</a></div>');
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    page('<div class="chart"><div class="tag"><span>차트 #' + String(ss.i + 1).padStart(3, '0') + '</span><span>' + DEPT[q.s - 1][0] + '</span><span>' + q.topic + '</span></div><label>주호소</label><p class="cc">' + q.q + '</p><label>진단 선택</label>' +
      q.o.map(function (o, i) { return '<button type="button" class="dx' + (done ? (i === q.a ? ' good' : i === ss.picked ? ' bad' : '') : '') + '" data-opt="' + i + '"' + (done ? ' disabled' : '') + '><i></i>' + o + '</button>'; }).join('') +
      (done ? '<div class="rx ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '환자 안정' : '오진 — 재진 등록') + '</b><br>처방: ' + q.e + '<br>' + q.base + '</div><button type="button" class="b" data-next>다음 환자 →</button>' : '') + '</div>');
  }
  function codeMenu() { page('<p><a href="index.html">← 전광판</a></p><h2 class="alert">🚨 응급 호출</h2><p>한 환자를 세 단계로 처치합니다. 순서마다 옳은 조치를 고르세요.</p>' + TRIAGE.map(function (c) { return '<button type="button" class="case" data-case="' + c.id + '"><b>' + c.title + '</b><small>' + DEPT[c.s - 1][0] + (Core.last(c.id) === 'r' ? ' · 소생 성공' : '') + '</small></button>'; }).join('')); }
  function emergency() {
    var c = T.c;
    if (T.i >= c.steps.length) return page('<h2>' + (T.miss === 0 ? '환자 소생 성공!' : '처치 완료 (실수 ' + T.miss + '회)') + '</h2><p>' + c.title + '</p><div class="acts"><button type="button" class="b" data-case="' + c.id + '">다시</button><button type="button" class="b line" data-codes>호출 목록</button></div>');
    var s = c.steps[T.i], done = T.pick != null;
    page('<p><button type="button" class="b line" data-codes>← 목록</button></p><h2 class="alert">' + c.title + '</h2><div class="steps">' + c.steps.map(function (_, i) { return '<i class="' + (i < T.i ? 'done' : i === T.i ? 'now' : '') + '">' + (i + 1) + '차 처치</i>'; }).join('') + '</div><p class="cc">' + s.q + '</p>' +
      s.o.map(function (o, i) { return '<button type="button" class="dx' + (done ? (i === s.a ? ' good' : i === T.pick ? ' bad' : '') : '') + '" data-act="' + i + '"' + (done ? ' disabled' : '') + '><i></i>' + o + '</button>'; }).join('') +
      (done ? '<div class="rx ' + (T.pick === s.a ? 'ok' : 'no') + '">' + s.e + '</div><button type="button" class="b" data-tnext>계속</button>' : ''));
  }
  function verbalMenu() { page('<p><a href="index.html">← 전광판</a></p><h2>구두 처방</h2><p>보기 없이 직접 말해(입력해) 주세요.</p><div class="acts">' + DEPT.map(function (d, i) { return '<button type="button" class="b" data-verbal="' + (i + 1) + '">' + d[0] + '</button>'; }).join('') + '</div>'); }
  function verbal() {
    if (dr.done()) return page('<h2>처방 종료</h2><p class="big">' + dr.hits + ' / ' + dr.pool.length + '</p><div class="acts"><button type="button" class="b" data-verbal="' + dr.sid + '">다시</button><a class="b line" href="index.html">전광판</a></div>');
    var q = dr.cur(), r = dr.res;
    page('<div class="chart"><div class="tag"><span>' + DEPT[dr.sid - 1][0] + '</span><span>' + (dr.i + 1) + ' / ' + dr.pool.length + '</span></div><label>간호사의 질문</label><p class="cc">' + q.q + '</p><form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="처방명" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="소견서 작성"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="b" type="submit">처방</button>') + '</form>' +
      (r ? '<div class="rx ' + (r.ok ? 'ok' : 'no') + '"><b>' + (r.ok ? '처방 확인' : '재확인 요청') + '</b><br>' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '</div><button type="button" class="b" data-dnext>다음</button>' : '') + '</div>');
  }
  function revisit() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 전광판</a></p><h2>재진 환자</h2>' + (W.length ? '<div class="acts"><button type="button" class="b" data-round="wrong">재진 시작 (' + W.length + '명)</button></div>' : '<p>재진 환자가 없습니다.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p class="tb">' + q.e + '</p><p>' + q.base + '</p></details>'; }).join(''));
  }
  function review() {
    var rk = Core.rank(RANKS);
    page('<p><a href="index.html">← 전광판</a></p><h2>근무 평가</h2><p class="big">' + rk.name + '</p><p>' + rk.xp + '점' + (rk.next == null ? '' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp)) + '</p>' + DEPT.map(function (d, i) { var t = Core.stats(i + 1); return '<div class="vital"><span>' + d[0] + '</span><div><i style="width:' + (t.pct || 0) + '%"></i></div><em>' + (t.pct == null ? '-' : t.pct + '%') + '</em></div>'; }).join('') + '<div class="acts"><button type="button" class="b line" data-reset>기록 초기화</button></div>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.round) { key = d.round; ss = Core.session(key, QX); round(); }
      else if (d.opt != null) { ss.answer(+d.opt); round(); }
      else if (b.hasAttribute('data-next')) { ss.next(); round(); window.scrollTo(0, 0); }
      else if (d.case) { T = { c: TRIAGE.filter(function (x) { return x.id === d.case; })[0], i: 0, miss: 0, pick: null }; emergency(); }
      else if (b.hasAttribute('data-codes')) codeMenu();
      else if (d.act != null) { T.pick = +d.act; if (T.pick !== T.c.steps[T.i].a) T.miss++; emergency(); }
      else if (b.hasAttribute('data-tnext')) { T.i++; T.pick = null; if (T.i === T.c.steps.length) Core.record(T.c.id, T.miss === 0); emergency(); }
      else if (d.verbal) { dr = Core.drill(+d.verbal); verbal(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); verbal(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); review(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { verbal(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'code') codeMenu(); else if (t === 'verbal') verbalMenu(); else if (t === 'notebook') revisit(); else if (t === 'rank') review(); else dept(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.er = { home: home, study: study };
})();
