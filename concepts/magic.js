/* concepts/magic.js — 마법학교 주문서: 주문서 5권 = 과목. 두 쪽짜리 책을 넘기며 읽고 푼다.
   왼쪽 장 = 질문, 오른쪽 장 = 답. 두루마리 시험(실기 직접 입력)이 있다. */
(function () {
  var RANKS = ['신입생', '견습 마도사', '정마도사', '수석 마도사', '대현자'];
  var TOME = [
    { t: '집요정 운영술', by: '지하 기관실 · 무쇠 교수', c: '#7c2d12' },
    { t: '전령 비행술', by: '종탑 · 바람 교수', c: '#1e3a8a' },
    { t: '환영 방어술', by: '거울관 · 안개 교수', c: '#365314' },
    { t: '봉인 주문학', by: '별관측소 · 은빛 교수', c: '#581c87' },
    { t: '마법 규율과 법전', by: '대강당 · 저울 교수', c: '#713f12' }
  ];
  var RAW = {
    1: ['집요정은 비밀 암구호의 해시를 어느 리눅스 파일 속에 감춰 두는가?', '빗자루 창고에 755 결계가 걸려 있다. 이 결계의 뜻은?', 'umask 022의 가호 아래 새 양피지(파일)를 만들었다. 태어나는 권한은?', '누군가 기숙사 문에 틀린 암구호를 외쳤다. 실패를 기록하는 파일은?', 'SetUID 인장이 찍힌 지팡이를 신입생이 휘두르면 누구의 힘으로 발동하는가?', '윈도우 수정구에서 로컬 계정의 해시가 잠든 파일은?', '친절한 도우미 요정인 척하지만 스스로 증식하지는 않는 저주는?'],
    2: ['종탑에 인사(SYN)만 하고 사라지는 유령이 수만. 대기실이 꽉 찼다. 무슨 저주인가?', '"내가 정문이다"라고 거짓 ARP를 속삭이는 그림자. 이 저주의 이름은?', '피해자의 목소리로 온 학교에 ping을 외쳐 메아리를 몰아주는 저주는?', 'Xmas 탐지 주문을 펼치면 동시에 빛나는 TCP 플래그는?', '부엉이 편지의 내용까지 감춰 주는 IPSec 주문은 어느 쪽인가?', '금서 목록의 문양과 대조해 침입을 알아채는 감지 방식은?', '자기 자신에게서 온 편지로 위장하는 Land 저주의 특징은?'],
    3: ['도서관 검색 수정구에 SQL 주문을 섞는 학생이 있다. 근본 방어 마법은?', '게시 양피지를 읽은 학생들의 브라우저에서 환영이 발동했다. 이 취약점은?', '잠든 학생의 이름으로 신청서가 날아갔다. CSRF를 막는 부적은?', '쿠키에 HttpOnly 봉인을 걸면 무엇이 금지되는가?', '물약 솥(버퍼)이 넘친다. 다음 중 방어 마법이 아닌 것은?', '../ 를 읊어 금서고까지 거슬러 올라간 저주의 이름은?', '환영 방어술 교과서. OWASP Top 10(2021)의 첫 번째 장은?'],
    4: ['네 개의 봉인 주문 중 대칭키 계열이 아닌 것은?', 'AES 마법진은 한 번에 몇 비트의 글자를 감싸는가?', '졸업장에 전자서명을 새긴다. 어떤 열쇠로 새기는가?', 'RSA 봉인의 힘은 어떤 수학 문제의 어려움에서 나오는가?', '금서고의 Bell-LaPadula 율법을 옳게 설명한 것은?', 'SHA-256으로 물약 지문을 떴다. 지문의 길이는?', '처음 만난 두 마법사가 공개된 복도에서 의식을 치른다. Diffie-Hellman의 용도는?'],
    5: ['실험실 폭발 손해를 보험 길드에 넘겼다. 위험을 어떻게 처리한 것인가?', '원로 교수들의 의견을 거듭 모아 위험을 가늠한다. 이 정성적 기법은?', '학교 성이 무너져도 그 즉시 수업을 이어 갈 수 있는 예비 성은?', '수정구 1,000만 냥, 노출계수 0.5, 연 2회 사고. ALE는?', 'ISMS-P 법전 필사본에 가짜 장이 섞였다. 어느 것인가?', '재해 계획에서 어느 수업부터 되살릴지 정하는 분석은?', '학적부가 유출됐다. 당사자 통지는 원칙적으로 언제까지인가?']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, G = null, dr = null, N = null;
  function btn(attr, t, c) { return '<button type="button" class="mb' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function head() { var rk = Core.rank(RANKS); return '<header class="top"><a href="index.html">✦ 은하수 마법학교</a><span>' + rk.name + '</span><nav><a href="study.html?t=scroll">두루마리 시험</a><a href="study.html?t=notebook">불발 주문 ' + Core.wrong().length + '</a><a href="study.html?t=rank">성적표</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="hall">' + h + '</main>'; }
  function book(left, right, foot) { page('<div class="book"><div class="pg l">' + left + '</div><div class="pg r">' + right + '</div></div><div class="turn">' + foot + '</div>'); }
  function home(r) {
    r.innerHTML = head() + '<main class="hall"><h1>도서관</h1><p class="sub">책장에서 주문서 한 권을 뽑으세요.</p><div class="shelf">' +
      TOME.map(function (b, i) { var t = Core.stats(i + 1); return '<a class="spine" style="--c:' + b.c + '" href="study.html?s=' + (i + 1) + '"><b>' + b.t + '</b><small>' + SUBJECTS[i].name + '</small><em>' + t.right + ' / ' + t.total + '</em></a>'; }).join('') + '</div></main>';
  }
  function read() {
    var s = SUBJECTS[N.s - 1], b = TOME[N.s - 1], t = s.topics[N.i], last = N.i === s.topics.length - 1;
    book('<small>' + b.t + ' · 제' + (N.i + 1) + '장</small><h2>' + t.t + '</h2><p class="by">' + b.by + '</p><div class="seal">✦</div>',
      '<ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>',
      (N.i ? btn('data-page="-1"', '◀ 앞 장') : '<a class="mb" href="index.html">◀ 책장으로</a>') + '<span>' + (N.i + 1) + ' / ' + s.topics.length + '</span>' + (last ? '' : btn('data-page="1"', '뒷 장 ▶')) + btn('data-cast="' + N.s + '"', '주문 시전 (문제 풀기)', 'go'));
  }
  function cast() {
    var ss = G.ss, P = ss.pool;
    if (!P.length) return page('<h2>불발된 주문이 없습니다</h2><p><a href="index.html">도서관으로</a></p>');
    if (ss.done()) {
      var pct = Math.round(ss.hits / P.length * 100);
      return book('<small>마지막 장</small><h2>' + (pct === 100 ? '완전 시전' : pct >= 60 ? '시전 성공' : '마력 부족') + '</h2><div class="seal">' + (pct === 100 ? '🌟' : pct >= 60 ? '✨' : '💨') + '</div>', '<p class="big">' + ss.hits + ' / ' + P.length + '</p><p>' + (pct === 100 ? '한 글자도 틀리지 않았습니다.' : '불발된 주문은 오답노트에 끼워 두었습니다.') + '</p>',
        '<a class="mb" href="index.html">책장으로</a>' + btn('data-cast="' + G.key + '"', '다시 시전', 'go'));
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    book('<small>' + TOME[q.s - 1].t + ' · ' + q.topic + '</small><h3>' + q.q + '</h3>' + (done ? '<div class="note ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '✨ 시전 성공' : '💨 불발') + '</b><br>' + q.e + '</div>' : '<div class="seal">?</div>'),
      '<div class="runes">' + q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), o + (done && i === q.a ? '  ✓ 정답' : done && i === ss.picked ? '  ✕ 내 답' : ''), done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>',
      '<a class="mb" href="index.html">책 덮기</a><span>' + (ss.i + 1) + ' / ' + P.length + '</span>' + (done ? btn('data-next', ss.i + 1 >= P.length ? '마지막 장 ▶' : '책장 넘기기 ▶', 'go') : ''));
  }
  function scrollMenu() { page('<p><a href="index.html">← 도서관</a></p><h2>두루마리 시험</h2><p class="sub">보기 없이 깃펜으로 직접 씁니다 (실기 대비)</p><div class="runes wide">' + TOME.map(function (b, i) { return btn('data-scroll="' + (i + 1) + '"', '📜 ' + b.t + ' · ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function scroll() {
    if (dr.done()) return page('<div class="scroll center"><h2>두루마리를 말았습니다</h2><p class="big">' + dr.hits + ' / ' + dr.pool.length + '</p>' + btn('data-scroll="' + dr.sid + '"', '새 두루마리', 'go') + ' <a class="mb" href="index.html">도서관으로</a></div>');
    var q = dr.cur(), r = dr.res;
    page('<div class="scroll"><small>' + TOME[dr.sid - 1].t + ' 시험 · ' + (dr.i + 1) + ' / ' + dr.pool.length + '</small><h3>' + q.q + '</h3><form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="깃펜으로 쓰기" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="5" placeholder="깃펜으로 서술하기"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="mb go" type="submit">제출</button>') + '</form>' +
      (r ? '<div class="note ' + (r.ok ? 'ok' : 'no') + '"><b>' + (r.ok ? '✨ 글자가 빛난다' : r.partial ? '🕯 절반만 빛난다' : '💨 잉크가 번진다') + '</b><br>' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '모범답안: ') + q.e + '</div>' + btn('data-dnext', '다음 문항 ▶', 'go') : '') + '</div>');
  }
  function notebook() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 도서관</a></p><h2>불발 주문</h2>' + (W.length ? btn('data-cast="wrong"', W.length + '개 다시 시전', 'go') : '<p>불발된 주문이 없습니다.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function report() {
    var rk = Core.rank(RANKS);
    page('<p><a href="index.html">← 도서관</a></p><div class="scroll"><h2>성적표</h2><p class="big">' + rk.name + '</p><p>마력 ' + rk.xp + (rk.next == null ? ' · 최고 학위' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp)) + '</p>' +
      TOME.map(function (b, i) { var t = Core.stats(i + 1); return '<p class="row"><span>' + b.t + '</span><span>진도 ' + t.tried + '/' + t.total + ' · 정답률 ' + (t.pct == null ? '-' : t.pct + '%') + '</span></p>'; }).join('') + btn('data-reset', '기록 초기화') + '</div>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.page) { N.i += +d.page; read(); }
      else if (d.cast) { G = { key: d.cast, ss: Core.session(d.cast, QX) }; cast(); }
      else if (d.opt != null) { G.ss.answer(+d.opt); cast(); }
      else if (b.hasAttribute('data-next')) { G.ss.next(); cast(); window.scrollTo(0, 0); }
      else if (d.scroll) { dr = Core.drill(+d.scroll); scroll(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); scroll(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); report(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { scroll(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'scroll') scrollMenu(); else if (t === 'notebook') notebook(); else if (t === 'rank') report(); else { N = { s: s >= 1 && s <= 5 ? s : 1, i: 0 }; read(); }
  }
  Concepts.magic = { home: home, study: study };
})();
