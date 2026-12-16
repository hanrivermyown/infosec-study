/* concepts/cooking.js — 요리 경연: 5코스(과목). 문제를 맞혀 접시를 완성, 조리 순서 맞추기(절차), 셰프 면접(실기).
   이 컨셉이 직접 쓴 것: 코스·심사위원, 주문서 문구, 셰프의 비법 노트 */
(function () {
  var RANKS = ['설거지 담당', '재료 손질', '라인 셰프', '수석 셰프', '총괄 셰프'];
  var COURSE = [['전채', '서버실 카르파초'], ['수프', '패킷 콩소메'], ['생선', '웹 훈제 연어'], ['메인', '암호 스테이크'], ['디저트', '감사 밀푀유']];
  var JUDGE = ['심사위원 모과', '심사위원 바질', '심사위원 두부', '심사위원 트러플', '심사위원 설탕'];
  var SECRET = {
    '리눅스 계정과 권한': '칼은 주인만 갈 수 있게. 권한은 최소로.', '로그 관리': '조리 일지를 남겨야 탈이 났을 때 원인을 찾는다.', '윈도우 보안': '양념 금고(SAM)는 잠가 둔다.', '악성코드': '상한 재료는 겉모습이 멀쩡하다.',
    'TCP/IP와 포트스캔': '주문-확인-수락, 세 번 주고받고 조리 시작.', 'DoS / DDoS 공격': '가짜 주문이 몰리면 진짜 손님이 굶는다.', '스푸핑과 스니핑': '배달원 사칭과 엿듣기를 조심.', '보안 장비와 VPN': '입구 검수는 알리기만 할지, 막을지 정해 둔다.',
    '웹 취약점': '손님이 적은 주문 메모를 그대로 요리하지 말 것.', '세션과 쿠키': '번호표는 남이 못 가져가게.', '시큐어 코딩과 메모리 취약점': '그릇 크기보다 많이 붓지 않는다.', 'OWASP Top 10': '자주 나는 주방 사고 열 가지.',
    '보안 3요소': '맛(무결성)·비법(기밀성)·영업시간(가용성).', '암호 알고리즘': '비법은 잠그고, 지문은 남긴다.', 'PKI와 전자서명': '셰프의 서명은 셰프만 할 수 있다.', '접근통제 모델': '누가 어느 냉장고를 여는가.',
    '관리체계와 ISMS-P': '위생 인증처럼 관리체계를 갖춘다.', '위험관리': '실패 확률 × 손해액을 계산하고 주문한다.', 'BCP / DRP': '정전에도 영업할 계획.', '개인정보 관련 법규': '단골 장부가 새면 바로 알린다.'
  };
  var RAW = {
    1: [['주문 1. "해시를 담아 두는 그릇"은 리눅스의 어느 파일인가요?', '/etc/shadow에 담습니다. root 전용 그릇.'], ['주문 2. 755 양념 비율이 뜻하는 권한은?', '주인 rwx, 나머지 r-x.'], ['주문 3. umask 022를 뿌리면 새 파일의 맛(권한)은?', '644.'], ['주문 4. 실패한 주문(로그인) 장부는?', 'btmp.'], ['주문 5. SetUID 소스를 얹은 요리를 손님이 먹으면 누구 권한?', '소유자 권한.'], ['주문 6. 윈도우 주방의 해시 보관함은?', 'SAM.'], ['주문 7. 케이크인 척하지만 번식은 안 하는 불청객은?', '트로이 목마.']],
    2: [['주문 1. 주문만 하고(SYN) 결제(ACK)를 안 하는 손님이 줄을 막습니다. 이 수법은?', 'SYN Flood.'], ['주문 2. 주방 배달 주소(ARP)를 가짜로 알려주는 수법은?', 'ARP Spoofing.'], ['주문 3. 우리 가게 이름으로 동네 전체에 전화 돌리기(ping 증폭)는?', 'Smurf.'], ['주문 4. 크리스마스 장식처럼 켜지는 TCP 플래그는?', 'FIN·PSH·URG.'], ['주문 5. 내용까지 포장해 주는 IPSec 프로토콜은?', 'ESP.'], ['주문 6. 블랙리스트 사진과 대조하는 문지기 방식은?', '오용 탐지.'], ['주문 7. 보낸 곳과 받는 곳이 똑같은 배달의 이름이 Land입니다. 특징은?', '출발지=목적지.']],
    3: [['주문 1. 주문 메모에 SQL을 섞어 넣지 못하게 하는 조리법은?', 'Prepared Statement.'], ['주문 2. 방명록 메모가 다음 손님 화면에서 실행됩니다. 이 탈은?', 'XSS.'], ['주문 3. 손님 몰래 추가 주문이 들어갑니다. CSRF 처방은?', 'CSRF 토큰.'], ['주문 4. 번호표(쿠키)의 HttpOnly 코팅이 막는 것은?', '스크립트의 접근.'], ['주문 5. 넘침 방지책 중 가짜 재료를 골라내세요.', 'strcpy.'], ['주문 6. ../ 로 창고 뒷문을 여는 수법은?', '경로 조작.'], ['주문 7. 2021년 주방 사고 랭킹 1위는?', '접근통제 실패.']],
    4: [['주문 1. 대칭키 계열이 아닌 재료 하나를 빼 주세요.', 'RSA.'], ['주문 2. AES 조각의 크기(블록)는?', '128비트.'], ['주문 3. 셰프 서명에 쓰는 도장(키)은?', '개인키.'], ['주문 4. RSA 비법이 안 풀리는 이유는?', '소인수분해가 어려워서.'], ['주문 5. Bell-LaPadula 주방 규칙을 고르세요.', '기밀성: 위는 읽지 말고 아래에 쓰지 말 것.'], ['주문 6. SHA-256 지문의 길이는?', '256비트.'], ['주문 7. Diffie-Hellman은 무슨 용도의 도구인가요?', '키 교환.']],
    5: [['주문 1. 화재 손실을 보험사에 넘기는 처리는?', '전가.'], ['주문 2. 미식가들의 의견을 모으는 정성 평가법은?', '델파이법.'], ['주문 3. 본점이 멈춰도 곧바로 영업하는 분점 방식은?', '미러 사이트.'], ['주문 4. 설비 1,000만, 노출계수 0.5, 연 2회. ALE는?', '1,000만 원.'], ['주문 5. ISMS-P 코스에 없는 메뉴는?', '개발 감리.'], ['주문 6. 어떤 요리부터 살릴지 정하는 분석은?', 'BIA.'], ['주문 7. 단골 정보 유출! 알려야 하는 기한(원칙)은?', '72시간(최신 조문 확인).']]
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = x; }); });

  var root, ss, key, dr, O = null;
  function stars(n) { var t = Core.stats(n), o = ORDERS.filter(function (x) { return x.s === n && Core.last(x.id) === 'r'; }).length; var p = (t.right + o) / (t.total + 2); return p >= .85 ? 3 : p >= .6 ? 2 : p >= .3 ? 1 : 0; }
  function st(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function head() { return '<header class="awning"><a href="index.html">Chez Sécurité</a><nav><a href="study.html?t=interview">셰프 면접</a><a href="study.html?t=notebook">반려된 접시 ' + Core.wrong().length + '</a><a href="study.html?t=rank">별점</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="card">' + h + '</main>'; }
  function home(r) {
    var rk = Core.rank(RANKS);
    r.innerHTML = head() + '<main class="card menu"><p class="kicker">보안 요리 경연 · 오늘의 코스</p><h1>Menu</h1><ol>' +
      COURSE.map(function (c, i) { return '<li><a href="study.html?s=' + (i + 1) + '"><small>' + c[0] + '</small><span><b>' + c[1] + '</b><em>' + SUBJECTS[i].name + '</em></span><i>' + st(stars(i + 1)) + '</i></a></li>'; }).join('') +
      '</ol><p class="sign">— 참가자: ' + rk.name + ' —</p></main>';
  }
  function course(n) {
    var s = SUBJECTS[n - 1];
    page('<p class="kicker">' + COURSE[n - 1][0] + ' · ' + s.name + '</p><h2>' + COURSE[n - 1][1] + '</h2><p class="judge">' + JUDGE[n - 1] + ': "비법 노트를 읽고 접시를 내주세요. 순서를 틀리면 감점입니다."</p>' +
      '<div class="row"><button type="button" class="b" data-cook="' + n + '">주문 받기 (7접시)</button>' + ORDERS.filter(function (o) { return o.s === n; }).map(function (o) { return '<button type="button" class="b line" data-order="' + o.id + '">조리 순서: ' + o.t + (Core.last(o.id) === 'r' ? ' ✓' : '') + '</button>'; }).join('') + '<button type="button" class="b line" data-int="' + n + '">셰프 면접</button></div>' +
      '<h3>비법 노트</h3>' + s.topics.map(function (t) { return '<details><summary>' + t.t + '</summary><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul><p class="secret">셰프의 비법: ' + (SECRET[t.t] || '') + '</p></details>'; }).join(''));
  }
  function cook() {
    var P = ss.pool;
    if (!P.length) return page('<h2>반려된 접시가 없어요</h2><p><a href="index.html">메뉴로</a></p>');
    if (ss.done()) { var r = ss.hits / P.length; return page('<p class="kicker">심사 결과</p><h2 class="bigstar">' + st(r >= .85 ? 3 : r >= .6 ? 2 : r >= .3 ? 1 : 0) + '</h2><p>' + P.length + '접시 중 ' + ss.hits + '접시 통과.</p><p class="judge">"' + (r >= .85 ? '완벽한 코스였습니다.' : r >= .6 ? '간은 맞지만 몇 접시가 아쉽네요.' : '주방으로 돌아가 비법 노트를 다시 보세요.') + '"</p><div class="row"><button type="button" class="b" data-cook="' + key + '">다시 요리</button><a class="b line" href="index.html">메뉴로</a></div>'); }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    var dots = P.map(function (_, i) { return '<i class="' + (i < ss.i ? 'done' : i === ss.i ? 'now' : '') + '"></i>'; }).join('');
    page('<div class="dishes">' + dots + '</div><p class="kicker">' + q.topic + '</p><p class="ticket">' + q.q + '</p><div class="ing">' +
      q.o.map(function (o, i) { return '<button type="button" class="pick' + (done ? (i === q.a ? ' good' : i === ss.picked ? ' bad' : '') : '') + '" data-opt="' + i + '"' + (done ? ' disabled' : '') + '>' + o + '</button>'; }).join('') + '</div>' +
      (done ? '<p class="judge">' + JUDGE[q.s - 1] + ': ' + (ok ? '"맛있군요!" ' : '"다시 만들어 오세요." ') + q.e + '<br>' + q.base + '</p><button type="button" class="b" data-next>다음 접시</button>' : '<p class="small">재료(답) 하나를 접시에 올리세요</p>'));
  }
  /* 조리 순서: 섞인 카드를 순서대로 누른다 */
  function newOrder(id) { var o = ORDERS.filter(function (x) { return x.id === id; })[0]; O = { o: o, pool: shuffle(o.steps), done: 0, miss: 0, bad: null }; order(); }
  function order() {
    var o = O.o, fin = O.done === o.steps.length;
    page('<p class="kicker">조리 순서 맞추기 · 실수 ' + O.miss + '</p><h2>' + o.t + '</h2><ol class="recipe">' + o.steps.map(function (s, i) { return '<li class="' + (i < O.done ? 'on' : '') + '">' + (i < O.done ? s : '…') + '</li>'; }).join('') + '</ol>' +
      (fin ? '<p class="judge">"' + (O.miss === 0 ? '한 번도 헷갈리지 않았군요. 훌륭합니다!' : '완성! 실수 없이 다시 해 보면 별점이 올라갑니다.') + '"</p><div class="row"><button type="button" class="b" data-order="' + o.id + '">다시</button><button type="button" class="b line" data-back="' + o.s + '">코스로</button></div>'
        : '<p class="small">다음 단계를 누르세요</p><div class="ing">' + O.pool.map(function (s) { return o.steps.indexOf(s) < O.done ? '' : '<button type="button" class="pick' + (O.bad === s ? ' bad' : '') + '" data-step="' + o.steps.indexOf(s) + '">' + s + '</button>'; }).join('') + '</div>'));
  }
  function interview() {
    var n = dr.sid;
    if (dr.done()) return page('<p class="kicker">면접 결과</p><h2>' + dr.hits + ' / ' + dr.pool.length + '</h2><p class="judge">"' + (dr.hits >= 6 ? '채용하겠습니다.' : '기본기를 더 다지고 오세요.') + '"</p><div class="row"><button type="button" class="b" data-int="' + n + '">다시 면접</button><a class="b line" href="index.html">메뉴로</a></div>');
    var q = dr.cur(), r = dr.res;
    page('<p class="kicker">셰프 면접 ' + (dr.i + 1) + ' / ' + dr.pool.length + ' · ' + JUDGE[n - 1] + '</p><p class="ticket">' + q.q + '</p><form>' +
      (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="대답" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="설명해 보세요"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="b" type="submit">대답하기</button>') + '</form>' +
      (r ? '<p class="judge">' + (r.ok ? '"좋아요." ' : '"흠, 아쉽군요." ') + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + ' · ') + q.e + '</p><button type="button" class="b" data-dnext>다음 질문</button>' : ''));
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.cook) { key = d.cook; ss = Core.session(key, QX); cook(); }
      else if (d.opt != null) { ss.answer(+d.opt); cook(); }
      else if (b.hasAttribute('data-next')) { ss.next(); cook(); }
      else if (d.order) newOrder(d.order);
      else if (d.step != null) { if (+d.step === O.done) { O.done++; O.bad = null; if (O.done === O.o.steps.length) Core.record(O.o.id, O.miss === 0); } else { O.miss++; O.bad = O.o.steps[+d.step]; } order(); }
      else if (d.back) course(+d.back);
      else if (d.int) { dr = Core.drill(+d.int); interview(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); interview(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); study.rank(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { interview(); }); });
    study.rank = function () {
      var rk = Core.rank(RANKS);
      page('<p class="kicker">별점 현황</p><h2>' + rk.name + '</h2><p>' + rk.xp + '점' + (rk.next == null ? '' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp) + '점') + '</p><ol class="recipe">' + COURSE.map(function (c, i) { return '<li class="on">' + c[1] + ' <b>' + st(stars(i + 1)) + '</b></li>'; }).join('') + '</ol><button type="button" class="b line" data-reset>기록 초기화</button>');
    };
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'rank') study.rank();
    else if (t === 'notebook') {
      var W = Core.wrong();
      page('<p class="kicker">반려된 접시</p><h2>' + W.length + '접시</h2>' + (W.length ? '<button type="button" class="b" data-cook="wrong">다시 요리하기</button>' : '') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + ' ' + q.base + '</p></details>'; }).join(''));
    } else if (t === 'interview') page('<p class="kicker">셰프 면접 (실기)</p><h2>어느 코스로 볼까요?</h2><div class="row">' + COURSE.map(function (c, i) { return '<button type="button" class="b line" data-int="' + (i + 1) + '">' + c[0] + ' · ' + SUBJECTS[i].name + '</button>'; }).join('') + '</div>');
    else course(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.cooking = { home: home, study: study };
})();
