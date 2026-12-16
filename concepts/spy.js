/* concepts/spy.js — 스파이 첩보기관: 난수방송 주파수 5개 = 과목. 전문(문제)을 해독하면 검게 지워진 해설이 복원된다.
   계산 해독실(CALC)과 요원 심사(실기 입력)가 있다. */
(function () {
  var RANKS = ['연락원', '현장요원', '특수요원', '지부장', '국장'];
  var OP = [['작전 흑단', '4625'], ['작전 백야', '6840'], ['작전 거미집', '7335'], ['작전 자수정', '9251'], ['작전 등대', '11175']];
  var MARGIN = {
    '리눅스 계정과 권한': '침투 후 첫 90초에 확인할 것.', '로그 관리': '흔적을 지우는 자는 흔적을 아는 자다.', '윈도우 보안': '대사관 단말은 대부분 이 체계.', '악성코드': '선물로 온 USB는 열지 말 것.',
    'TCP/IP와 포트스캔': '문을 두드리는 소리로 상대를 안다.', 'DoS / DDoS 공격': '양동 작전의 고전.', '스푸핑과 스니핑': '위장과 도청. 우리의 본업.', '보안 장비와 VPN': '국경 초소의 종류를 외워 둘 것.',
    '웹 취약점': '정면 현관이 가장 허술하다.', '세션과 쿠키': '통행증을 훔치면 사람을 훔칠 필요가 없다.', '시큐어 코딩과 메모리 취약점': '금고의 용접 불량.', 'OWASP Top 10': '열 개의 고전 수법.',
    '보안 3요소': '모든 작전 평가는 이 세 줄.', '암호 알고리즘': '요원의 모국어.', 'PKI와 전자서명': '지령의 진위는 서명으로.', '접근통제 모델': '알 필요가 있는 자에게만.',
    '관리체계와 ISMS-P': '감찰부가 오는 날 읽을 것.', '위험관리': '작전 승인 전 계산서.', 'BCP / DRP': '안전가옥 운용 계획.', '개인정보 관련 법규': '명단 유출 시 첫 페이지.'
  };
  var RAW = {
    1: ['전문 01 // 표적 서버 침입. 패스워드 해시 보관 위치를 보고하라.', '전문 02 // 탈취한 목록에 권한 755. 의미를 해독하라.', '전문 03 // 현지 umask 022. 우리가 만든 파일은 어떤 권한이 되는가.', '전문 04 // 실패한 침투 시도는 어느 장부에 남는가 (lastb).', '전문 05 // SetUID 자산 확보. 실행 시 누구의 권한을 얻는가.', '전문 06 // 대사관 윈도우 단말. 로컬 해시 저장소를 지목하라.', '전문 07 // 복제하지 않는 위장 요원형 악성코드. 분류명을 보고하라.'],
    2: ['전문 01 // 적 서버에 SYN만 쌓인다. 진행 중인 작전명(공격)은?', '전문 02 // 접선 장소의 ARP 응답이 위조됨. 수법은?', '전문 03 // 표적을 사칭한 브로드캐스트 ping. 수법은?', '전문 04 // 성탄절 암호: 동시에 켜지는 플래그 3개는?', '전문 05 // 본부 회선은 내용까지 가려야 한다. IPSec 선택지는?', '전문 06 // 수배 명부와 대조하는 적의 탐지 방식은?', '전문 07 // 암호명 Land. 패킷의 특징을 보고하라.'],
    3: ['전문 01 // 적 포털에 SQL 주입 가능. 우리 포털은 무엇으로 막는가.', '전문 02 // 게시판에 심은 스크립트가 적 브라우저에서 작동. 분류는?', '전문 03 // 요원의 세션으로 위조 요청 발생. 방어 수단은?', '전문 04 // 통행증(쿠키)의 HttpOnly. 차단하는 행위는?', '전문 05 // 용접 불량(버퍼 오버플로우) 대책 목록에 역정보 1건. 색출하라.', '전문 06 // 흔적: ../../. 수법명을 보고하라.', '전문 07 // OWASP 2021 수배 1순위를 보고하라.'],
    4: ['전문 01 // 압수한 암호 4종 중 대칭키가 아닌 것을 가려내라.', '전문 02 // AES 블록 규격을 보고하라.', '전문 03 // 지령에 서명할 때 쓰는 키는?', '전문 04 // 적의 RSA가 버티는 수학적 근거는?', '전문 05 // 문서 등급 체계 Bell-LaPadula. 옳은 수칙은?', '전문 06 // SHA-256 지문의 길이는?', '전문 07 // 도청 중인 회선에서 키를 만든다. Diffie-Hellman의 용도는?'],
    5: ['전문 01 // 작전 손실을 보험으로 처리. 위험 처리 유형은?', '전문 02 // 노장 요원들의 의견을 모으는 정성 기법은?', '전문 03 // 본부 함락 시 즉시 인계받는 안전가옥 유형은?', '전문 04 // 자산 1,000만, EF 0.5, ARO 2. ALE를 송신하라.', '전문 05 // 감찰 문서 ISMS-P. 구성에 없는 항목을 지목하라.', '전문 06 // 복구 우선순위를 정하는 사전 분석의 명칭은?', '전문 07 // 명단 유출. 정보주체 통지 기한(원칙)을 보고하라.']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, ss = null, key = null, dr = null, C = null;
  function btn(attr, t, c) { return '<button type="button" class="tk' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function head() { var rk = Core.rank(RANKS); return '<header class="hq"><a href="index.html">[ 제7정보국 ]</a><span>' + rk.name + '</span><nav><a href="study.html?t=calc">계산 해독실</a><a href="study.html?t=vet">요원 심사</a><a href="study.html?t=notebook">미해독 ' + Core.wrong().length + '</a><a href="study.html?t=rank">인사기록</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="file"><div class="stampt">TOP SECRET</div>' + h + '</main>'; }
  function home(r) {
    r.innerHTML = head() + '<main class="radio"><p class="live"><i></i> 수신 중</p><h1>난수방송</h1><p class="sub">주파수를 맞추면 지령이 내려옵니다.</p><div class="dial">' +
      OP.map(function (o, i) { var t = Core.stats(i + 1); return '<a class="freq" href="study.html?s=' + (i + 1) + '"><em>' + o[1] + '<small>kHz</small></em><span><b>' + o[0] + '</b><small>' + SUBJECTS[i].name + '</small></span><i>' + t.right + '/' + t.total + '</i></a>'; }).join('') + '</div></main>';
  }
  function op(n) {
    var s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← 주파수 목록</a></p><h2>' + OP[n - 1][0] + '</h2><p>소관: ' + s.name + ' · 주파수 ' + OP[n - 1][1] + ' kHz</p>' + btn('data-op="' + n + '"', '전문 7통 수신 개시', 'go') + '<h3>배경 자료</h3>' +
      s.topics.map(function (t, i) { return '<details><summary>첨부 ' + String.fromCharCode(65 + i) + '. ' + t.t + '</summary><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul><p class="margin">여백 메모: ' + (MARGIN[t.t] || '') + '</p></details>'; }).join(''));
  }
  function msg() {
    var P = ss.pool;
    if (!P.length) return page('<h2>미해독 전문 없음</h2><p><a href="index.html">주파수 목록으로</a></p>');
    if (ss.done()) return page('<h2>수신 종료</h2><p class="bigline">해독률 ' + Math.round(ss.hits / P.length * 100) + '%</p><p>' + (ss.hits / P.length >= .8 ? '국장 친필: 훌륭하다. 다음 작전도 맡기겠다.' : ss.hits / P.length >= .6 ? '국장 친필: 작전 수행은 가능. 미해독 전문을 정리하라.' : '국장 친필: 현장 투입 보류. 배경 자료를 재독하라.') + '</p>' + btn('data-op="' + key + '"', '재수신', 'go'));
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    page('<p class="meta">전문 ' + (ss.i + 1) + '/' + P.length + ' · 분류 ' + q.topic + '</p><p class="cable">' + q.q + '</p><div class="opts">' +
      q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), String.fromCharCode(65 + i) + ') ' + o, done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>' +
      '<div class="intel' + (done ? ' open' : '') + '"><b>' + (done ? (ok ? '해독 성공. 원문 복원:' : '해독 실패. 본부가 원문을 공개함:') : '해설 — 해독 전까지 열람 불가') + '</b><p><span>' + q.e + '</span></p></div>' + (done ? btn('data-next', '다음 전문 →', 'go') : ''));
  }
  function calcMenu() { page('<p><a href="index.html">← 주파수 목록</a></p><h2>계산 해독실</h2><p>숫자는 매번 새로 내려옵니다. 손으로 풀어 답만 송신하세요.</p><div class="opts">' + CALC.kinds.map(function (k, i) { return btn('data-calc="' + i + '"', '난수표 ' + (i + 1) + ' · ' + k); }).join('') + '</div>'); }
  function calc() {
    var it = C.item, d = C.done;
    page('<p><a href="study.html?t=calc">← 난수표 목록</a></p><p class="meta">' + CALC.kinds[C.k] + ' · 정답 ' + C.hits + ' / 시도 ' + C.n + '</p><p class="cable">' + it.q + '</p><form data-f="calc"><input name="ans" autocomplete="off" inputmode="numeric" placeholder="답" value="' + Core.esc(C.text) + '"' + (d ? ' readonly' : '') + '>' + (d ? '' : '<button class="tk go" type="submit">송신</button>') + '</form>' +
      '<div class="intel' + (d ? ' open' : '') + '"><b>' + (d ? (C.ok ? '일치.' : '불일치. 정답 ' + it.ans) : '풀이 — 송신 전까지 열람 불가') + '</b><p><span>' + it.e + '</span></p></div>' + (d ? btn('data-calc="' + C.k + '"', '다음 난수 →', 'go') : ''));
    if (!d) root.querySelector('[name=ans]').focus();
  }
  function vetMenu() { page('<p><a href="index.html">← 주파수 목록</a></p><h2>요원 심사</h2><p>보기는 없다. 심사관 앞에서 직접 답하라.</p><div class="opts">' + OP.map(function (o, i) { return btn('data-vet="' + (i + 1) + '"', o[0] + ' · ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function vet() {
    if (dr.done()) return page('<h2>심사 종료</h2><p class="bigline">' + dr.hits + ' / ' + dr.pool.length + '</p><p>' + (dr.hits >= 6 ? '판정: 현장 투입 가능.' : '판정: 재교육.') + '</p>' + btn('data-vet="' + dr.sid + '"', '재심사', 'go'));
    var q = dr.cur(), r = dr.res;
    page('<p class="meta">심사 문항 ' + (dr.i + 1) + ' / ' + dr.pool.length + '</p><p class="cable">' + q.q + '</p><form data-f="vet">' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="답변" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="진술"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="tk go" type="submit">답변 제출</button>') + '</form>' +
      (r ? '<div class="intel open"><b>' + (r.ok ? '통과.' : '보류.') + ' ' + (q.type === 'short' ? '정답: ' + q.ans[0] : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (누락: ' + r.miss.join(', ') + ')' : '')) + '</b><p><span>' + q.e + '</span></p></div>' + btn('data-dnext', '다음 문항 →', 'go') : ''));
  }
  function notebook() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 주파수 목록</a></p><h2>미해독 전문철</h2>' + (W.length ? btn('data-op="wrong"', W.length + '통 재수신', 'go') : '<p>모든 전문이 정리되었습니다.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function record() {
    var rk = Core.rank(RANKS);
    page('<p><a href="index.html">← 주파수 목록</a></p><h2>인사기록 카드</h2><p class="bigline">' + rk.name + '</p><p>공적 ' + rk.xp + '점' + (rk.next == null ? '' : ' · ' + rk.nextName + ' 승진까지 ' + (rk.next - rk.xp)) + '</p><table>' + OP.map(function (o, i) { var t = Core.stats(i + 1); return '<tr><td>' + o[0] + '</td><td>' + SUBJECTS[i].name + '</td><td>' + (t.pct == null ? '미투입' : t.pct + '%') + '</td></tr>'; }).join('') + '</table>' + btn('data-reset', '기록 소각'));
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.op) { key = d.op; ss = Core.session(key, QX); msg(); }
      else if (d.opt != null) { ss.answer(+d.opt); msg(); }
      else if (b.hasAttribute('data-next')) { ss.next(); msg(); }
      else if (d.calc != null) { var k = +d.calc, same = C && C.k === k; C = { k: k, item: CALC.make(k), done: false, ok: false, text: '', hits: same ? C.hits : 0, n: same ? C.n : 0 }; calc(); }
      else if (d.vet) { dr = Core.drill(+d.vet); vet(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); vet(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); record(); } }
    });
    r.addEventListener('submit', function (e) {
      e.preventDefault(); var v = e.target.elements.ans.value;
      if (e.target.dataset.f === 'calc') { if (C.done || !v.trim()) return; C.done = true; C.text = v; C.ok = CALC.check(C.item, v); C.n++; if (C.ok) C.hits++; calc(); }
      else if (dr) dr.check(v, function () { vet(); });
    });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'calc') calcMenu(); else if (t === 'vet') vetMenu(); else if (t === 'notebook') notebook(); else if (t === 'rank') record(); else op(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.spy = { home: home, study: study };
})();
