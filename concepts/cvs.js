/* concepts/cvs.js — 편의점 야간 알바: POS 화면 + 영수증. 손님 질문에 답하면 영수증에 한 줄씩 찍힌다.
   마감 정산(전 과목 모의고사, 과락 판정)과 본사 전화(실기 입력)가 있다. */
(function () {
  var RANKS = ['수습 알바', '야간 알바', '매니저', '부점장', '점장'];
  var SHIFT = [['22:00', '창고 PC 손님'], ['00:00', '와이파이 손님'], ['02:00', '키오스크 손님'], ['04:00', '금고 손님'], ['06:00', '본사 점검']];
  var WHO = ['후드 쓴 손님', '노트북 든 손님', '배달 기사님', '양복 손님', '본사 담당자'];
  var POSTIT = {
    '리눅스 계정과 권한': '점장 메모: 창고 PC 관리자 비번 아무나 알려주지 말기!', '로그 관리': '점장 메모: 누가 언제 금고 열었는지 = 로그', '윈도우 보안': '점장 메모: POS도 윈도우야. 업데이트 끄지 마', '악성코드': '점장 메모: 손님이 준 USB 절대 꽂지 말기',
    'TCP/IP와 포트스캔': '점장 메모: 문 손잡이 다 돌려 보는 사람 = 포트스캔', 'DoS / DDoS 공격': '점장 메모: 장난 주문 100개 들어오면 진짜 손님 못 받음', '스푸핑과 스니핑': '점장 메모: "본사인데요" 전화 믿지 말기', '보안 장비와 VPN': '점장 메모: CCTV는 찍기만, 셔터는 막기',
    '웹 취약점': '점장 메모: 키오스크 요청사항 칸에 이상한 글 주의', '세션과 쿠키': '점장 메모: 퇴근할 때 POS 로그아웃!!', '시큐어 코딩과 메모리 취약점': '점장 메모: 봉투에 너무 많이 담으면 터짐. 버퍼도 똑같음', 'OWASP Top 10': '점장 메모: 자주 털리는 매장 유형 10가지',
    '보안 3요소': '점장 메모: 장부 비밀, 장부 정확, 가게 24시간', '암호 알고리즘': '점장 메모: 카드 정보는 무조건 암호화', 'PKI와 전자서명': '점장 메모: 발주 확인 서명은 본인이', '접근통제 모델': '점장 메모: 환불 권한은 매니저부터',
    '관리체계와 ISMS-P': '점장 메모: 본사 점검표 3묶음', '위험관리': '점장 메모: 냉장고 고장 1년에 몇 번? 한 번에 얼마?', 'BCP / DRP': '점장 메모: 정전 나면 수기 판매부터', '개인정보 관련 법규': '점장 메모: 회원 명단 새면 바로 보고'
  };
  var RAW = {
    1: ['"저기요, 리눅스는 비밀번호 해시를 어느 파일에 둬요? 컵라면 익는 동안 궁금해서."', '"755라고 써 있는 건 무슨 뜻이에요?"', '"umask 022면 새 파일 권한이 몇이에요? 삼각김밥 하나 주시고요."', '"로그인 실패한 기록은 어느 파일에 남아요?"', '"SetUID 걸린 걸 제가 실행하면 누구 권한이에요?"', '"윈도우는 로컬 계정 해시 어디에 저장해요?"', '"무료 쿠폰 앱인 척하는데 퍼지지는 않는 악성코드, 이름이 뭐였죠?"'],
    2: ['"와이파이 공유기에 SYN만 엄청 들어온대요. 이게 무슨 공격이에요?"', '"여기 와이파이 ARP가 바뀌어 있는데요? 무슨 상황이에요?"', '"주소 속여서 브로드캐스트로 ping 보내는 공격 이름 아세요?"', '"Xmas 스캔은 플래그 뭐뭐 켜는 거예요?"', '"IPSec에서 암호화까지 해주는 게 뭐였죠? 커피 리필 되나요?"', '"아는 패턴이랑 비교해서 잡는 IDS 방식은요?"', '"Land 공격은 패킷이 어떻게 생겼어요?"'],
    3: ['"키오스크에 SQL Injection 된대요. 제대로 막으려면 뭘 써야 돼요?"', '"요청사항 칸에 쓴 스크립트가 다른 화면에서 실행되면 무슨 취약점이에요?"', '"제 계정으로 몰래 주문되는 거, CSRF 어떻게 막아요?"', '"쿠키에 HttpOnly는 뭘 막아 줘요? 진짜 쿠키 말고요."', '"버퍼 오버플로우 대책 아닌 거 하나 골라 봐요."', '"주소에 ../ 넣어서 다른 파일 보는 거 이름이 뭐예요?"', '"OWASP 2021 1위가 뭐예요?"'],
    4: ['"이 중에 대칭키 아닌 거 뭐예요?"', '"AES는 블록이 몇 비트예요? 2+1 행사 되나요?"', '"전자서명 만들 때는 무슨 키 써요?"', '"RSA는 왜 안전한 거예요?"', '"Bell-LaPadula 설명 맞는 거 골라 줄 수 있어요?"', '"SHA-256은 결과가 몇 비트예요?"', '"Diffie-Hellman은 어디에 쓰는 거예요?"'],
    5: ['"점검입니다. 화재 손실을 보험으로 처리하면 어떤 위험 처리죠?"', '"전문가 의견을 모으는 정성적 분석 기법은?"', '"본점 전산이 멈췄을 때 가장 빨리 이어받는 복구 사이트는?"', '"설비 1,000만 원, 노출계수 0.5, 연 2회. ALE 계산해 보세요."', '"ISMS-P 인증기준 구성에 없는 건?"', '"복구 우선순위를 정하는 단계 이름은?"', '"회원 정보 유출 시 정보주체 통지 기한은 원칙적으로?"']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, ss = null, key = null, lines = [], dr = null, E = null;
  function btn(attr, t, c) { return '<button type="button" class="key' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function head() { return '<header class="store"><a href="index.html">24 <b>세큐마트</b></a><nav><a href="study.html?t=close">마감 정산</a><a href="study.html?t=call">본사 전화</a><a href="study.html?t=notebook">외상 장부 ' + Core.wrong().length + '</a><a href="study.html?t=rank">근무 평가</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="shop">' + h + '</main>'; }
  function home(r) {
    var rk = Core.rank(RANKS);
    r.innerHTML = head() + '<main class="shop"><div class="pos"><div class="lcd"><small>' + rk.name + ' · 근무 ' + Core.streak() + '일째</small><b>어서오세요</b><span>근무 시간대를 선택하세요</span></div><div class="keys">' +
      SHIFT.map(function (x, i) { var t = Core.stats(i + 1); return '<a class="shift" href="study.html?s=' + (i + 1) + '"><em>' + x[0] + '</em><b>' + x[1] + '</b><small>' + SUBJECTS[i].name + '</small><i>' + t.right + '/' + t.total + '</i></a>'; }).join('') + '</div></div></main>';
  }
  function shift(n) {
    var s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← POS</a></p><h2>' + SHIFT[n - 1][0] + ' ' + SHIFT[n - 1][1] + '</h2><p>' + s.name + ' · 손님 7명이 뭔가를 물어볼 거예요.</p>' + btn('data-shift="' + n + '"', '손님 받기', 'go') + '<h3>계산대 옆 포스트잇</h3><div class="posts">' +
      s.topics.map(function (t) { return '<details><summary>' + t.t + '</summary><p class="memo">' + (POSTIT[t.t] || '') + '</p><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></details>'; }).join('') + '</div>');
  }
  function serve() {
    var P = ss.pool;
    if (!P.length) return page('<h2>외상 장부가 비어 있어요</h2><p><a href="index.html">POS로</a></p>');
    var paper = '<div class="receipt"><b>세큐마트 야간점</b><hr>' + lines.map(function (l) { return '<p class="' + (l[1] ? 'ok' : 'no') + '"><span>' + l[0] + '</span><span>' + (l[1] ? '결제' : '취소') + '</span></p>'; }).join('') + '<hr><p><span>정답</span><span>' + ss.hits + ' / ' + lines.length + '</span></p></div>';
    if (ss.done()) return page('<div class="counter"><div><h2>근무 교대</h2><p>' + (ss.hits / P.length >= .8 ? '점장: "오늘 시재 딱 맞네. 잘했어!"' : ss.hits / P.length >= .6 ? '점장: "나쁘지 않아. 외상 장부만 정리해."' : '점장: "포스트잇 한 번 더 읽고 와…"') + '</p>' + btn('data-shift="' + key + '"', '다시 근무', 'go') + '</div>' + paper + '</div>');
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    page('<div class="counter"><div><div class="guest"><i>' + WHO[q.s - 1].charAt(0) + '</i><div><small>' + WHO[q.s - 1] + ' · ' + (ss.i + 1) + '번째</small><p>' + q.q + '</p></div></div><div class="goods">' +
      q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), '<span class="bar"></span>' + o, done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>' +
      (done ? '<div class="say"><b>' + (ok ? '삑! 감사합니다.' : '삐빅— 다시 확인해 주세요.') + '</b><br>' + q.e + '</div>' + btn('data-next', '다음 손님', 'go') : '') + '</div>' + paper + '</div>');
  }
  /* 마감 정산: 35문항 모의고사. 풀이 중에는 정답을 보여 주지 않는다 */
  function closeMenu() { page('<p><a href="index.html">← POS</a></p><h2>마감 정산 (모의고사)</h2><p>다섯 과목 ' + QB.length + '문항을 섞어서 풉니다. 끝날 때까지 정답은 나오지 않아요. 과목별 40점 미만이 하나라도 있거나 평균이 60점 미만이면 불합격입니다.</p>' + btn('data-exam', '정산 시작', 'go')); }
  function newExam() { E = { pool: shuffle(QB), i: 0, picks: [] }; exam(); }
  function exam() {
    if (E.i >= E.pool.length) return report();
    var q = Core.view(E.pool[E.i], QX);
    page('<div class="examtop"><span>' + (E.i + 1) + ' / ' + E.pool.length + '</span><div><i style="width:' + E.i / E.pool.length * 100 + '%"></i></div></div><div class="guest"><i>?</i><div><small>' + SUBJECTS[q.s - 1].name + '</small><p>' + q.q + '</p></div></div><div class="goods">' +
      q.o.map(function (o, i) { return btn('data-pick="' + i + '"', '<span class="bar"></span>' + o); }).join('') + '</div>');
  }
  function report() {
    var per = [1, 2, 3, 4, 5].map(function (n) { var t = 0, k = 0; E.pool.forEach(function (q, i) { if (q.s === n) { t++; if (E.picks[i] === q.a) k++; } }); return Math.round(k / t * 100); });
    var avg = Math.round(per.reduce(function (a, b) { return a + b; }, 0) / 5), fail = per.some(function (p) { return p < 40; }), pass = !fail && avg >= 60;
    page('<div class="receipt wide"><b>마감 정산서</b><hr>' + per.map(function (p, i) { return '<p class="' + (p < 40 ? 'no' : 'ok') + '"><span>' + SUBJECTS[i].name + '</span><span>' + p + '점' + (p < 40 ? ' 과락' : '') + '</span></p>'; }).join('') + '<hr><p><span>평균</span><span>' + avg + '점</span></p><div class="verdict ' + (pass ? 'pass' : 'fail') + '">' + (pass ? '합 격' : '불합격') + '</div><small>연습용 판정입니다. 실제 시험과 문항 수·난이도가 달라요.</small></div><h3>틀린 문항</h3>' +
      E.pool.map(function (q0, i) { if (E.picks[i] === q0.a) return ''; var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p>내 답: ' + q.o[E.picks[i]] + '<br><b>정답: ' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join('') + '<p>' + btn('data-exam', '다시 정산', 'go') + '</p>');
    window.scrollTo(0, 0);
  }
  function callMenu() { page('<p><a href="index.html">← POS</a></p><h2>본사 전화</h2><p>수화기 너머로 묻습니다. 보기 없이 직접 답하세요.</p><div class="goods">' + SHIFT.map(function (x, i) { return btn('data-call="' + (i + 1) + '"', '내선 ' + (i + 1) + ' · ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function call() {
    if (dr.done()) return page('<h2>통화 종료</h2><p>' + dr.hits + ' / ' + dr.pool.length + ' · ' + (dr.hits >= 6 ? '"본사에 칭찬 올려 둘게요."' : '"매뉴얼 보고 다시 전화 주세요."') + '</p>' + btn('data-call="' + dr.sid + '"', '다시 통화', 'go'));
    var q = dr.cur(), r = dr.res;
    page('<div class="guest"><i>☎</i><div><small>본사 내선 ' + dr.sid + ' · ' + (dr.i + 1) + ' / ' + dr.pool.length + '</small><p>"' + q.q + '"</p></div></div><form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="대답" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="설명"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="key go" type="submit">말하기</button>') + '</form>' +
      (r ? '<div class="say"><b>' + (r.ok ? '"네, 맞습니다."' : '"음, 다시 확인해 보세요."') + '</b><br>' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '</div>' + btn('data-dnext', '다음 질문', 'go') : ''));
  }
  function ledger() {
    var W = Core.wrong();
    page('<p><a href="index.html">← POS</a></p><h2>외상 장부</h2>' + (W.length ? btn('data-shift="wrong"', W.length + '건 정리하기', 'go') : '<p>외상 없음!</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function review() {
    var rk = Core.rank(RANKS);
    page('<p><a href="index.html">← POS</a></p><div class="receipt wide"><b>근무 평가표</b><hr>' + [1, 2, 3, 4, 5].map(function (n) { var t = Core.stats(n); return '<p><span>' + SUBJECTS[n - 1].name + '</span><span>' + (t.pct == null ? '-' : t.pct + '%') + '</span></p>'; }).join('') + '<hr><p><span>직급</span><span>' + rk.name + '</span></p><p><span>점수</span><span>' + rk.xp + '</span></p></div><p>' + btn('data-reset', '기록 초기화') + '</p>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.shift) { key = d.shift; ss = Core.session(key, QX); lines = []; serve(); }
      else if (d.opt != null) { var q = ss.cur(), ok = ss.answer(+d.opt); lines.push([q.topic, ok]); serve(); }
      else if (b.hasAttribute('data-next')) { ss.next(); serve(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-exam')) newExam();
      else if (d.pick != null) { var x = E.pool[E.i]; E.picks[E.i] = +d.pick; Core.record(x.id, +d.pick === x.a); E.i++; exam(); }
      else if (d.call) { dr = Core.drill(+d.call); call(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); call(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); review(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { call(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'close') closeMenu(); else if (t === 'call') callMenu(); else if (t === 'notebook') ledger(); else if (t === 'rank') review(); else shift(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.cvs = { home: home, study: study };
})();
