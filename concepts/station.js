/* concepts/station.js — 우주정거장 보안관제: 콘솔 + 모듈 궤도도. 경보(문제) 대응, 센서 로그 분석, 지구 교신(실기).
   이 컨셉이 직접 쓴 것: 모듈 세계관, 경보 문구, 관제 매뉴얼 비고, 승무원 보고 */
(function () {
  var RANKS = ['훈련생', '관제 요원', '선임 관제사', '보안 장교', '사령관'];
  var MOD = ['거주 모듈', '통신 안테나', '화물 도킹 포트', '암호 금고 모듈', '지휘 함교'];
  var CREW = ['정비사 노아', '통신사 루미', '화물장 볼트', '과학장 이온', '부함장 카이'];
  var MEMO = {
    '리눅스 계정과 권한': '거주 모듈 문 열쇠와 같다. 마스터키(SetUID)는 점검 대상.', '로그 관리': '블랙박스를 읽지 못하면 사고를 설명할 수 없다.', '윈도우 보안': '승무원 단말의 자격증명 저장소를 보호하라.', '악성코드': '화물에 섞여 들어오는 것부터 검역한다.',
    'TCP/IP와 포트스캔': '누가 해치를 두드리는지 패킷이 말해 준다.', 'DoS / DDoS 공격': '교신 채널이 가득 차면 구조 신호도 못 보낸다.', '스푸핑과 스니핑': '지구를 사칭하는 신호를 조심하라.', '보안 장비와 VPN': '에어록은 이중문. IDS는 감시창, IPS는 잠금장치.',
    '웹 취약점': '승무원 포털의 입력창도 해치다.', '세션과 쿠키': '출입 토큰은 빼앗기지 않게 봉인한다.', '시큐어 코딩과 메모리 취약점': '생명유지 코드에 경계 검사는 필수.', 'OWASP Top 10': '가장 자주 뚫리는 열 곳의 점검표.',
    '보안 3요소': '산소, 전력, 통신처럼 셋 중 하나만 없어도 위험.', '암호 알고리즘': '지구와의 통신은 반드시 암호화.', 'PKI와 전자서명': '명령에는 서명이 있어야 실행한다.', '접근통제 모델': '함교 출입 등급표를 떠올려라.',
    '관리체계와 ISMS-P': '정거장 운영 규정집.', '위험관리': '운석 충돌처럼 확률과 피해를 곱해 본다.', 'BCP / DRP': '비상 탈출선과 예비 모듈의 계획.', '개인정보 관련 법규': '승무원 신상정보는 지구 법을 따른다.'
  };
  var RAW = {
    1: [['[경보] 거주 모듈 서버에서 계정 파일 접근 감지. 리눅스의 패스워드 해시는 어디에 저장되어 있는가?', '/etc/shadow. 해시는 root만 읽는 구역에 있다.'], ['[점검] 실행 파일 권한 755. 이 값이 허용하는 것은?', '소유자 rwx, 그룹·기타 r-x.'], ['[설정] 생명유지 로그 서버의 umask가 022다. 새 파일 권한은?', '644. 666에서 022를 뺀다.'], ['[조회] 로그인 실패 이력을 lastb로 확인한다. 참조하는 파일은?', 'btmp.'], ['[경보] SetUID 실행 파일 발견. 승무원이 실행하면 어떤 권한이 되는가?', '파일 소유자의 권한.'], ['[점검] 윈도우 단말의 로컬 계정 해시 저장소는?', 'SAM.'], ['[검역] 정비 도구로 위장했지만 스스로 복제하지 않는 코드의 분류는?', '트로이 목마.']],
    2: [['[경보] 안테나 서버에 SYN만 밀려들고 ACK가 없다. 공격 유형은?', 'SYN Flood.'], ['[이상] 모듈 내부망의 ARP 캐시가 위조됐다. 공격 이름은?', 'ARP Spoofing.'], ['[경보] 정거장 주소를 사칭한 브로드캐스트 ping 증폭. 유형은?', 'Smurf.'], ['[탐지] Xmas 스캔 신호. 켜져 있는 TCP 플래그는?', 'FIN, PSH, URG.'], ['[설계] 지구 링크를 암호화해야 한다. IPSec의 어느 프로토콜인가?', 'ESP. AH는 암호화를 하지 않는다.'], ['[센서] 알려진 패턴과 대조해 침입을 찾는 방식의 이름은?', '오용(시그니처) 탐지.'], ['[훈련] Land Attack 신호의 특징은?', '출발지와 목적지 주소·포트가 같다.']],
    3: [['[패치] 화물 조회 창에서 SQL 주입 시도. 근본 방어책은?', 'Prepared Statement.'], ['[경보] 게시판 스크립트가 승무원 브라우저에서 실행됐다. 취약점은?', 'XSS.'], ['[패치] 승무원이 모르는 사이 도킹 해제 요청이 전송됐다. CSRF 방어책은?', 'CSRF 토큰.'], ['[설정] 세션 쿠키의 HttpOnly가 막는 것은?', '자바스크립트의 쿠키 읽기.'], ['[검토] 버퍼 오버플로우 대책 목록에 잘못 섞인 것은?', 'strcpy 사용. 원인이지 대책이 아니다.'], ['[경보] ../ 요청이 화물 명세 서버를 훑는다. 공격 이름은?', '경로 조작(Path Traversal).'], ['[브리핑] OWASP Top 10(2021)의 1위 항목은?', '접근통제 실패.']],
    4: [['[분류] 다음 중 대칭키 방식이 아닌 것을 골라라.', 'RSA는 공개키 방식.'], ['[규격] 통신 암호 AES의 블록 크기는?', '128비트.'], ['[명령] 사령부 지시에 전자서명한다. 어떤 키를 쓰는가?', '송신자의 개인키.'], ['[분석] RSA의 안전성이 기대는 수학 문제는?', '소인수분해.'], ['[등급] 함교 문서에 Bell-LaPadula 적용. 옳은 설명은?', '기밀성 모델, No Read Up · No Write Down.'], ['[검증] SHA-256 지문의 길이는?', '256비트.'], ['[교신] Diffie-Hellman을 쓰는 목적은?', '키 교환. 상대 인증은 별도로 필요.']],
    5: [['[결재] 모듈 손상에 대비해 보험에 가입한다. 위험 처리 방식은?', '전가.'], ['[평가] 승무원 전문가 의견을 모으는 정성적 분석 기법은?', '델파이법.'], ['[계획] 본선이 파괴돼도 가장 빨리 이어받는 복구 사이트는?', '미러 사이트.'], ['[산출] 장비 1,000만, 노출계수 0.5, ARO 2. ALE는?', '1,000만 원.'], ['[감사] ISMS-P 인증기준의 구성이 아닌 것은?', '개발 감리.'], ['[계획] 핵심 임무와 복구 우선순위를 정하는 활동은?', 'BIA.'], ['[긴급] 승무원 개인정보 유출. 정보주체 통지 기한(원칙)은?', '72시간 이내(최신 조문 확인).']]
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = x; }); });

  var root, ss, key, dr, lg = { i: 0, pick: null };
  function btn(attr, label, cls) { return '<button type="button" class="cb' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + label + '</button>'; }
  function hull(n) { var t = Core.stats(n), L = LOGS.filter(function (l) { return l.s === n && Core.last(l.id) === 'r'; }).length; return Math.round((t.right + L) / (t.total + 2) * 100); }
  function bar() {
    var rk = Core.rank(RANKS);
    return '<header class="top"><a href="index.html">◎ SENTINEL-9 관제</a><span>' + rk.name + ' · 근무 ' + Core.streak() + '일차</span><nav><a href="study.html?t=log">센서 로그</a><a href="study.html?t=comm">지구 교신</a><a href="study.html?t=notebook">미해결 경보 ' + Core.wrong().length + '</a><a href="study.html?t=rank">근무 평정</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>';
  }
  function home(r) {
    var total = Math.round([1, 2, 3, 4, 5].reduce(function (a, n) { return a + hull(n); }, 0) / 5);
    r.innerHTML = bar() + '<main class="orbit"><div class="ring"></div><div class="core"><small>정거장 방호율</small><b>' + total + '%</b><span>5개 모듈 점검 대기</span></div>' +
      [1, 2, 3, 4, 5].map(function (n) { var p = hull(n); return '<a class="mod m' + n + (p >= 80 ? ' safe' : p >= 40 ? ' warn' : '') + '" href="study.html?s=' + n + '"><i></i><b>' + MOD[n - 1] + '</b><small>' + SUBJECTS[n - 1].name + ' · ' + p + '%</small></a>'; }).join('') +
      '</main><p class="hint">모듈을 선택해 경보에 대응하세요. 방호율 100%가 목표입니다.</p>';
  }
  function panel(title, sub, body) { root.innerHTML = bar() + '<main class="console"><div class="ptitle"><h2>' + title + '</h2><small>' + sub + '</small></div>' + body + '</main>'; }
  function module(n) {
    var s = SUBJECTS[n - 1];
    panel(MOD[n - 1], s.name + ' · 담당 ' + CREW[n - 1], '<p class="say">"' + CREW[n - 1] + ': 매뉴얼부터 보시겠어요, 아니면 바로 경보 대응 하시겠어요?"</p>' +
      '<div class="row">' + btn('data-alert="' + n + '"', '▶ 경보 대응 7건', 'red') + btn('data-logs="' + n + '"', '센서 로그 분석') + btn('data-comm="' + n + '"', '지구 교신 (실기)') + '</div>' +
      s.topics.map(function (t, i) { return '<details class="manual"><summary>MANUAL ' + n + '-' + (i + 1) + ' · ' + t.t + '</summary><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul><p class="note">▷ 관제 비고: ' + (MEMO[t.t] || '') + '</p></details>'; }).join(''));
  }
  function alerts() {
    var P = ss.pool;
    if (!P.length) return panel('미해결 경보', '', '<p>해결할 경보가 없습니다.</p>');
    if (ss.done()) return panel('대응 종료', ss.hits + ' / ' + P.length + ' 해결', '<p class="say">"' + (ss.hits / P.length >= .8 ? '모듈 안정화 확인. 훌륭합니다.' : ss.hits / P.length >= .6 ? '기본 방호는 유지됩니다. 남은 경보를 확인하세요.' : '모듈이 불안정합니다. 매뉴얼 재숙지 바랍니다.') + '"</p><div class="row">' + btn('data-alert="' + key + '"', '다시 대응') + '<a class="cb" href="index.html">궤도 화면</a></div>');
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    panel('ALERT ' + String(ss.i + 1).padStart(2, '0') + ' / ' + String(P.length).padStart(2, '0'), MOD[q.s - 1] + ' · ' + q.topic,
      '<div class="alarm' + (done ? (ok ? ' off' : ' bad') : '') + '"><p>' + q.q + '</p></div><div class="switches">' +
      q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), '<em>SW' + (i + 1) + '</em>' + o, done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>' +
      (done ? '<div class="report">' + (ok ? '✔ 경보 해제.' : '✖ 오조작. 미해결 경보에 등록.') + ' ' + q.e + '<br>' + btn('data-next', '다음 ▶') + '</div>' : ''));
  }
  function logs(i, sid) {
    var P = sid ? LOGS.filter(function (l) { return l.s === sid; }) : LOGS;
    lg.sid = sid; if (i >= P.length) i = 0; lg.i = i;
    var l = P[i], done = lg.pick != null;
    panel('센서 로그 분석', (i + 1) + ' / ' + P.length + ' · ' + SUBJECTS[l.s - 1].name,
      '<div class="scope"><div class="fname">' + l.t + '</div><pre>' + l.lines.map(Core.esc).join('\n') + '</pre></div><p><b>' + l.q + '</b></p><div class="switches">' +
      l.o.map(function (o, k) { return btn('data-log="' + k + '"' + (done ? ' disabled' : ''), o, done ? (k === l.a ? 'good' : k === lg.pick ? 'bad' : '') : ''); }).join('') + '</div>' +
      (done ? '<div class="report">' + (lg.pick === l.a ? '✔ 판독 정확. ' : '✖ 오판. ') + l.e + '<br>' + btn('data-lognext', '다음 로그 ▶') + '</div>' : ''));
  }
  function commMenu() { panel('지구 교신', '관제소의 질문에 직접 입력해 답합니다', '<div class="row">' + [1, 2, 3, 4, 5].map(function (n) { return btn('data-comm="' + n + '"', 'CH-' + n + ' ' + SUBJECTS[n - 1].name); }).join('') + '</div>'); }
  function comm() {
    var n = dr.sid;
    if (dr.done()) return panel('교신 종료', dr.hits + ' / ' + dr.pool.length, '<p class="say">"여기는 지구. ' + (dr.hits >= 6 ? '완벽한 보고다, 수고했다.' : '일부 내용이 불명확하다. 재교신 바란다.') + '"</p><div class="row">' + btn('data-comm="' + n + '"', '재교신') + '<a class="cb" href="index.html">궤도 화면</a></div>');
    var q = dr.cur(), r = dr.res;
    panel('CH-' + n + ' 교신 ' + (dr.i + 1) + ' / ' + dr.pool.length, '왕복 지연 2.4초', '<p class="say">지구: ' + q.q + '</p><form class="tx">' +
      (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="송신 내용" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="상세 보고"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="cb" type="submit">송신</button>') + '</form>' +
      (r ? '<div class="report">' + (r.ok ? '✔ 수신 확인. ' : '✖ 재확인 요망. ') + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (누락: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '<br>' + btn('data-dnext', '다음 ▶') + '</div>' : ''));
  }
  function notebook() {
    var W = Core.wrong();
    panel('미해결 경보', W.length + '건', (W.length ? '<div class="row">' + btn('data-alert="wrong"', '일괄 재대응', 'red') + '</div>' : '<p>미해결 경보가 없습니다.</p>') +
      W.map(function (q0) { var q = Core.view(q0, QX); return '<details class="manual"><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function rating() {
    var rk = Core.rank(RANKS);
    panel('근무 평정', rk.name + ' · ' + rk.xp + ' pt', '<p>' + (rk.next == null ? '최고 직책입니다.' : rk.nextName + ' 승급까지 ' + (rk.next - rk.xp) + ' pt') + '</p>' +
      [1, 2, 3, 4, 5].map(function (n) { var p = hull(n); return '<div class="gauge"><span>' + MOD[n - 1] + '</span><div><i style="width:' + p + '%"></i></div><em>' + p + '%</em></div>'; }).join('') + '<div class="row">' + btn('data-reset', '기록 초기화') + '</div>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.alert) { key = d.alert; ss = Core.session(key, QX); alerts(); }
      else if (d.opt != null) { ss.answer(+d.opt); alerts(); }
      else if (b.hasAttribute('data-next')) { ss.next(); alerts(); }
      else if (d.logs) { lg.pick = null; logs(0, +d.logs); }
      else if (d.log != null) { var P = lg.sid ? LOGS.filter(function (l) { return l.s === lg.sid; }) : LOGS; lg.pick = +d.log; Core.record(P[lg.i].id, lg.pick === P[lg.i].a); logs(lg.i, lg.sid); }
      else if (b.hasAttribute('data-lognext')) { lg.pick = null; logs(lg.i + 1, lg.sid); }
      else if (d.comm) { dr = Core.drill(+d.comm); comm(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); comm(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); rating(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { comm(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'notebook') notebook(); else if (t === 'rank') rating(); else if (t === 'log') { lg.pick = null; logs(0, 0); } else if (t === 'comm') commMenu(); else module(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.station = { home: home, study: study };
})();
