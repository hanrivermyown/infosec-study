/* concepts/hackerrpg.js — 해커 길드 RPG: NPC 5명 = 과목. 의뢰를 수락하고, 대화창에서 답하고, 보상 골드를 받는다.
   감정소(실기 직접 입력)가 있다. */
(function () {
  var RANKS = ['견습 길드원', '동급 길드원', '은급 길드원', '금급 길드원', '길드 마스터'];
  var NPC = [
    { face: '🧔', name: '대장장이 브론', quest: '녹슨 서버의 저주', hi: '내 대장간 서버에 누가 손을 댔어. 흔적을 읽을 줄 아는 녀석이 필요하다.' },
    { face: '🧝', name: '전령 시에라', quest: '끊어진 전령망', hi: '왕도로 가는 전령들이 길에서 사라져요. 패킷 속에 답이 있을 거예요.' },
    { face: '👩‍🌾', name: '상인 모모', quest: '털린 온라인 좌판', hi: '좌판 홈페이지를 열었더니 손님 장부가 새고 있어요. 구멍 좀 막아 줘요!' },
    { face: '🧙', name: '현자 오르도', quest: '봉인된 암호 석판', hi: '석판의 봉인은 힘으로 열리지 않네. 원리를 아는 자만 열 수 있지.' },
    { face: '👨‍⚖️', name: '집정관 레온', quest: '의회 감사 준비', hi: '다음 보름에 의회 감사가 있다. 규정과 숫자를 틀리면 길드 면허가 날아간다.' }
  ];
  var RAW = {
    1: ['내 금고 서버의 비밀번호 해시 말이야. 리눅스는 그걸 어느 파일에 두지?', '견습생이 망치 스크립트 권한을 755로 해 놨더군. 이게 무슨 뜻인가?', '새 주문 장부를 만들 참이야. umask 022면 파일 권한이 몇으로 나오나?', '누가 밤새 문을 따려 했어. 로그인 실패는 어느 파일에 남지?', 'SetUID가 새겨진 망치를 견습생이 휘둘렀다. 누구의 권한으로 내려친 건가?', '손님이 윈도우 마도기를 맡겼어. 로컬 계정 해시는 어느 파일에 있나?', '"공짜 숫돌 프로그램"인 척하는데 스스로 번식은 안 해. 이 마물의 이름은?'],
    2: ['전령소에 "안녕?"만 수만 번 오고 대화는 이어지지 않아요. 무슨 공격일까요?', '누가 자기가 성문이라고 거짓 ARP 응답을 뿌려요. 이 수법은요?', '우리 주소를 사칭해 온 마을에 ping을 외쳤어요. 답장이 우리에게 쏟아져요. 이름은?', '척후병이 Xmas 스캔을 당했대요. 그 패킷에 켜진 플래그 조합은요?', '전령 편지의 내용까지 감추고 싶어요. IPSec의 어느 쪽을 써야 하죠?', '경비대가 수배 전단과 대조해서 침입자를 잡아요. 이 탐지 방식은요?', '보낸 곳과 받는 곳이 똑같은 편지가 왔어요. Land Attack의 특징은요?'],
    3: ['좌판 검색창에 누가 SQL 주문을 써 넣어요. 근본적으로 막으려면요?', '손님 후기를 열면 손님 브라우저에서 저주 스크립트가 돌아요. 이 취약점은요?', '제가 로그인해 둔 사이에 제 이름으로 발주가 나갔어요. CSRF는 뭘로 막죠?', '대장장이 아저씨가 쿠키에 HttpOnly를 붙이래요. 그러면 뭐가 되나요?', '창고 버퍼가 넘쳤어요. 다음 중 대책이 "아닌" 건 뭐예요?', '누가 ../ 를 붙여서 뒷창고 장부를 읽었어요. 이 수법 이름은요?', '상인조합 게시판에 OWASP Top 10(2021)이 붙었어요. 1위가 뭐예요?'],
    4: ['첫째 봉인일세. 다음 주문 가운데 대칭키가 아닌 것은?', '둘째 봉인. AES라는 룬은 한 번에 몇 비트를 묶는가?', '셋째 봉인. 전자서명을 새길 때 쓰는 열쇠는 누구의 무엇인가?', '넷째 봉인. RSA 룬이 깨지지 않는 것은 어떤 문제가 어렵기 때문인가?', '다섯째 봉인. Bell-LaPadula 율법을 옳게 말한 것은?', '여섯째 봉인. SHA-256의 지문은 몇 비트인가?', '마지막 봉인. Diffie-Hellman 의식은 주로 무엇을 위한 것인가?'],
    5: ['길드 창고 손실을 보험 상단에 넘기기로 했다. 의회에 뭐라고 보고하지?', '노련한 길드원들 의견으로 위험을 평가했다. 이런 정성적 기법의 이름은?', '길드 회관이 불탔을 때 가장 빨리 이어받는 예비 거점은?', '수정구 1,000만 골드, 노출계수 0.5, 연 2회 파손. ALE를 계산해라.', '의회 규정 ISMS-P 사본이다. 원본에 없는 조항을 찾아라.', '재해 계획에서 무엇부터 살릴지 정하는 분석은?', '길드원 명부가 새 나갔다. 당사자에게 원칙적으로 언제까지 알려야 하나?']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, G = null, dr = null;
  function btn(attr, t, c) { return '<button type="button" class="rb' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function gold() { var g = Core.local('rpg.best') || {}, t = 0; Object.keys(g).forEach(function (k) { t += g[k] * 100; }); return t; }
  function head() { var rk = Core.rank(RANKS); return '<header class="hud"><a href="index.html">⚔ 해커 길드</a><span>' + rk.name + ' · 💰 ' + gold() + 'G</span><nav><a href="study.html?t=appraise">감정소</a><a href="study.html?t=notebook">실패한 의뢰 ' + Core.wrong().length + '</a><a href="study.html?t=rank">길드 카드</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="hall">' + h + '</main>'; }
  function talk(face, name, html) { return '<div class="talk"><div class="face">' + face + '</div><div class="say"><b>' + name + '</b><div>' + html + '</div></div></div>'; }
  function home(r) {
    var best = Core.local('rpg.best') || {};
    r.innerHTML = head() + '<main class="hall"><h1>의뢰 게시판</h1><p class="sub">의뢰인을 골라 말을 걸어 보세요. 맞힌 만큼 보상이 나옵니다.</p><div class="board">' +
      NPC.map(function (p, i) { var k = i + 1, b = best[k]; return '<a class="paper' + (b === 7 ? ' clear' : '') + '" href="study.html?s=' + k + '"><i>' + p.face + '</i><b>' + p.quest + '</b><small>' + p.name + ' · ' + SUBJECTS[i].name + '</small><em>' + (b == null ? '미수락 · 최대 700G' : b === 7 ? '완수 · 700G' : '최고 ' + b + '/7 · ' + b * 100 + 'G') + '</em></a>'; }).join('') + '</div></main>';
  }
  function offer(n) {
    var p = NPC[n - 1], s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← 게시판</a></p><h2>' + p.quest + '</h2>' + talk(p.face, p.name, p.hi + '<br>조건은 질문 7개. 하나 맞힐 때마다 100G를 주지.') +
      '<div class="acts">' + btn('data-accept="' + n + '"', '의뢰를 수락한다', 'go') + ' <a class="rb" href="index.html">다음에 오겠다</a></div><h3>출발 전에 읽는 길드 자료</h3>' +
      s.topics.map(function (t) { return '<details><summary>📜 ' + t.t + '</summary><ul>' + t.pts.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></details>'; }).join(''));
  }
  function quest() {
    var ss = G.ss, P = ss.pool;
    if (!P.length) return page('<h2>실패한 의뢰가 없습니다</h2><p><a href="index.html">게시판으로</a></p>');
    if (ss.done()) {
      var full = ss.hits === P.length;
      if (G.key !== 'wrong') { var b = Core.local('rpg.best') || {}; b[G.key] = Math.max(b[G.key] || 0, ss.hits); Core.local('rpg.best', b); }
      return page('<div class="reward"><div class="chest">' + (full ? '💎' : ss.hits ? '💰' : '🪨') + '</div><h2>' + (full ? '의뢰 완수' : '의뢰 종료') + '</h2><p>' + ss.hits + ' / ' + P.length + ' 해결' + (G.key === 'wrong' ? ' · 재도전은 골드 대신 명예를 받습니다' : ' · 보상 ' + ss.hits * 100 + 'G') + '</p><div class="acts">' + btn('data-accept="' + G.key + '"', '다시 받는다', 'go') + ' <a class="rb" href="index.html">게시판으로</a></div></div>');
    }
    var q = ss.cur(), p = NPC[q.s - 1], done = ss.picked != null, ok = done && ss.picked === q.a, dots = '';
    for (var k = 0; k < P.length; k++) dots += '<i class="' + (k < G.log.length ? (G.log[k] ? 'ok' : 'no') : k === ss.i ? 'now' : '') + '"></i>';
    page('<div class="dots">' + dots + '</div>' + talk(p.face, p.name, q.q) + '<div class="choices">' +
      q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), '▶ ' + o + (done && i === q.a ? '  ✓ 정답' : done && i === ss.picked ? '  ✕ 내 답' : ''), done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>' +
      (done ? talk(p.face, p.name, (ok ? '<b class="ok">바로 그거야.</b> ' : '<b class="no">그게 아니야.</b> ') + q.e) + '<div class="acts">' + btn('data-next', ss.i + 1 >= P.length ? '보상을 받는다' : '대화를 잇는다', 'go') + '</div>' : ''));
  }
  function appraiseMenu() { page('<p><a href="index.html">← 게시판</a></p><h2>감정소</h2><p class="sub">보기 없이 직접 써서 답하는 곳 (실기 대비)</p><div class="choices">' + NPC.map(function (p, i) { return btn('data-ap="' + (i + 1) + '"', p.face + ' ' + p.name + '의 감정품 · ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function appraise() {
    if (dr.done()) return page('<div class="reward"><div class="chest">🔎</div><h2>감정 완료</h2><p>' + dr.hits + ' / ' + dr.pool.length + ' 진품 판정</p><div class="acts">' + btn('data-ap="' + dr.sid + '"', '다시 감정', 'go') + ' <a class="rb" href="index.html">게시판으로</a></div></div>');
    var q = dr.cur(), r = dr.res, p = NPC[dr.sid - 1];
    page(talk(p.face, p.name + ' · ' + (dr.i + 1) + ' / ' + dr.pool.length, q.q) + '<form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="감정 결과를 입력" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="감정서를 작성" value=""' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<div class="acts"><button class="rb go" type="submit">감정서 제출</button></div>') + '</form>' +
      (r ? talk(p.face, p.name, (r.ok ? '<b class="ok">진품이군.</b> ' : r.partial ? '<b class="no">반쯤 맞았어.</b> ' : '<b class="no">가품이야.</b> ') + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '') + q.e) + '<div class="acts">' + btn('data-dnext', '다음 감정품', 'go') + '</div>' : ''));
  }
  function notebook() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 게시판</a></p><h2>실패한 의뢰</h2>' + (W.length ? '<div class="acts">' + btn('data-accept="wrong"', W.length + '건 재도전', 'go') + '</div>' : '<p>실패한 의뢰가 없습니다.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function card() {
    var rk = Core.rank(RANKS);
    page('<p><a href="index.html">← 게시판</a></p><div class="idcard"><h2>길드 카드</h2><p class="big">' + rk.name + '</p><p>경험치 ' + rk.xp + (rk.next == null ? ' · 최고 등급' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp)) + '</p><div class="xp"><i style="width:' + rk.pct + '%"></i></div>' +
      NPC.map(function (p, i) { var t = Core.stats(i + 1); return '<p class="row"><span>' + p.face + ' ' + SUBJECTS[i].name + '</span><span>진도 ' + t.tried + '/' + t.total + ' · 정답률 ' + (t.pct == null ? '-' : t.pct + '%') + '</span></p>'; }).join('') + '</div><div class="acts">' + btn('data-reset', '기록 초기화') + '</div>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.accept) { G = { key: d.accept, ss: Core.session(d.accept, QX), log: [] }; quest(); }
      else if (d.opt != null) { var ok = G.ss.answer(+d.opt); if (ok !== null) G.log.push(ok); quest(); }
      else if (b.hasAttribute('data-next')) { G.ss.next(); quest(); window.scrollTo(0, 0); }
      else if (d.ap) { dr = Core.drill(+d.ap); appraise(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); appraise(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); card(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { appraise(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'appraise') appraiseMenu(); else if (t === 'notebook') notebook(); else if (t === 'rank') card(); else offer(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.hackerrpg = { home: home, study: study };
})();
