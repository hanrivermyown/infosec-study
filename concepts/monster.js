/* concepts/monster.js — 몬스터 도감: 문제 1개 = 몬스터 1마리. 맞히면 포획해 도감에 등록.
   "쌍둥이 구별"(헷갈리는 개념)과 "전설 몬스터"(실기 입력)가 있다. 몬스터는 코드로 그리는 오리지널 디자인. */
(function () {
  var RANKS = ['새내기 채집가', '수풀 탐사원', '도감 연구원', '지역 박사', '도감 마스터'];
  var HABITAT = ['서버 동굴', '패킷 초원', '웹 늪지', '암호 설산', '서류 사막'];
  var HUE = [210, 165, 285, 45, 12];
  var NAME = {
    1: ['섀도우캣', '칠오오', '마스크군', '비티냥', '셋유령', '쌤두더지', '목마말'],
    2: ['신홍수', '아프여우', '스머프박쥐', '엑스마스벌', '이에스피곰', '시그니올빼미', '랜드달팽이'],
    3: ['바인딩거미', '스크립쥐', '토큰너구리', '쿠키햄스터', '넘침문어', '점점뱀', '톱텐사자'],
    4: ['알에스에이용', '블록거북', '서명매', '소수여우', '라파늑대', '해시고슴도치', '디피수달'],
    5: ['전가펭귄', '델파이부엉', '미러카멜레온', '알레낙타', '감리도깨비', '비아딱정', '칠이시계']
  };
  var HINT = {
    '리눅스 계정과 권한': '그늘 속 파일과 권한 숫자를 좋아한다.', '로그 관리': '발자국을 모두 기록하는 습성.', '윈도우 보안': '창문 근처 금고에 산다.', '악성코드': '가짜 얼굴로 다가온다.',
    'TCP/IP와 포트스캔': '악수를 세 번 한다.', 'DoS / DDoS 공격': '떼로 몰려와 길을 막는다.', '스푸핑과 스니핑': '흉내와 엿듣기가 특기.', '보안 장비와 VPN': '문을 지키는 단단한 껍질.',
    '웹 취약점': '입력창 틈에 둥지를 튼다.', '세션과 쿠키': '과자 부스러기를 모은다.', '시큐어 코딩과 메모리 취약점': '그릇을 넘치게 만든다.', 'OWASP Top 10': '순위표를 외우고 다닌다.',
    '보안 3요소': '세 개의 뿔.', '암호 알고리즘': '열쇠를 물고 다닌다.', 'PKI와 전자서명': '발도장이 위조 불가.', '접근통제 모델': '등급이 다른 무리에는 안 섞인다.',
    '관리체계와 ISMS-P': '서류 더미에서 잔다.', '위험관리': '저울질을 좋아한다.', 'BCP / DRP': '집을 여러 채 짓는다.', '개인정보 관련 법규': '비밀이 새면 크게 운다.'
  };
  var RAW = {
    1: ['섀도우캣이 묻는다: "내가 지키는 해시 파일의 이름은?"', '칠오오가 숫자를 내민다: "755, 무슨 권한이게?"', '마스크군: "umask 022를 쓰면 새 파일 권한은?"', '비티냥: "로그인 실패를 내가 어디에 적게?"', '셋유령: "SetUID로 나를 부르면 누구의 권한이 될까?"', '쌤두더지: "윈도우 해시를 묻어 둔 곳은?"', '목마말: "착한 척하지만 번식은 안 해. 내 종족은?"'],
    2: ['신홍수: "SYN만 쏟고 ACK는 안 주는 내 기술은?"', '아프여우: "ARP를 속이는 내 둔갑술의 이름은?"', '스머프박쥐: "위조 주소로 브로드캐스트 ping, 무슨 기술?"', '엑스마스벌: "내가 반짝일 때 켜지는 플래그는?"', '이에스피곰: "IPSec에서 암호화까지 해주는 건 나야. 나는?"', '시그니올빼미: "아는 얼굴만 잡는 내 사냥법은?"', '랜드달팽이: "내 패킷의 이상한 점은?"'],
    3: ['바인딩거미: "SQL 주입을 근본부터 묶는 방법은?"', '스크립쥐: "남의 브라우저에서 내 스크립트가 뛰놀면?"', '토큰너구리: "CSRF를 쫓는 내 부적은?"', '쿠키햄스터: "HttpOnly 주머니는 무엇을 막지?"', '넘침문어: "버퍼 넘침을 못 막는 가짜 대책은?"', '점점뱀: "../ 로 기어오르는 내 기술은?"', '톱텐사자: "2021년 순위 1위는 누구냐?"'],
    4: ['알에스에이용: "대칭키 무리에 끼지 않는 자는?"', '블록거북: "AES가 한 번에 씹는 크기는?"', '서명매: "서명할 때 쓰는 키는?"', '소수여우: "RSA를 지키는 수학 문제는?"', '라파늑대: "Bell-LaPadula 무리의 규칙은?"', '해시고슴도치: "SHA-256 가시의 길이(비트)는?"', '디피수달: "Diffie-Hellman으로 나는 무엇을 하지?"'],
    5: ['전가펭귄: "보험에 떠넘기는 내 습성의 이름은?"', '델파이부엉: "전문가 의견을 모으는 정성 기법은?"', '미러카멜레온: "가장 빨리 되살아나는 사이트는?"', '알레낙타: "자산 1,000만, EF 0.5, ARO 2의 ALE는?"', '감리도깨비: "ISMS-P 구성에 없는 가짜 항목은?"', '비아딱정: "업무 우선순위를 정하는 단계는?"', '칠이시계: "유출 통지 기한(원칙)은?"']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, NAME[s][i] + ' 도감 기록']; }); });

  var root, hab = 1, ss = null, cur = null, V = null, dr = null;
  function no(q) { return (q.s - 1) * 7 + +q.id.slice(-1); }
  function art(q, on) {
    var n = no(q), h = (HUE[q.s - 1] + n * 7) % 360, body = on ? 'hsl(' + h + ',70%,55%)' : '#3f4a44', dark = on ? 'hsl(' + h + ',70%,32%)' : '#2b332f';
    var ears = ['<path d="M25 38 L20 8 L45 28Z M95 38 L100 8 L75 28Z"/>', '<circle cx="28" cy="28" r="15"/><circle cx="92" cy="28" r="15"/>', '<path d="M55 30 L60 4 L65 30Z"/>', '<path d="M30 34 Q10 10 40 18Z M90 34 Q110 10 80 18Z"/>'][n % 4];
    var shape = ['<ellipse cx="60" cy="66" rx="42" ry="38"/>', '<rect x="20" y="28" width="80" height="76" rx="30"/>', '<path d="M60 24 C105 30 108 100 60 104 C12 100 15 30 60 24Z"/>'][n % 3];
    var eyes = on ? (n % 5 === 0 ? '<circle cx="60" cy="58" r="13" fill="#fff"/><circle cx="62" cy="60" r="6" fill="#111"/>' : '<circle cx="45" cy="58" r="8" fill="#fff"/><circle cx="75" cy="58" r="8" fill="#fff"/><circle cx="46" cy="60" r="4" fill="#111"/><circle cx="74" cy="60" r="4" fill="#111"/>') + '<path d="M48 80 Q60 ' + (n % 2 ? 92 : 74) + ' 72 80" stroke="#111" stroke-width="3" fill="none"/>' : '<text x="60" y="78" text-anchor="middle" font-size="34" fill="#9ca3af">?</text>';
    return '<svg class="mon" viewBox="0 0 120 112"><g fill="' + dark + '">' + ears + '</g><g fill="' + body + '">' + shape + '</g>' + eyes + '</svg>';
  }
  function caught(n) { return QB.filter(function (q) { return (!n || q.s === n) && Core.last(q.id) === 'r'; }).length; }
  function head() { return '<header class="band"><a href="index.html">◓ 보안 몬스터 도감</a><nav><a href="study.html?t=twin">쌍둥이 구별</a><a href="study.html?t=legend">전설 몬스터</a><a href="study.html?t=notebook">놓친 몬스터 ' + Core.wrong().length + '</a><a href="study.html?t=rank">채집 수첩</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="dex">' + h + '</main>'; }
  function home(r) {
    var c = caught();
    r.innerHTML = head() + '<main class="dex center"><h1>도감 ' + c + ' / ' + QB.length + '</h1><div class="meter"><i style="width:' + Math.round(c / QB.length * 100) + '%"></i></div><p>어느 서식지로 탐험을 갈까요?</p><div class="habs">' +
      HABITAT.map(function (x, i) { var n = i + 1; return '<a class="hab" style="--h:' + HUE[i] + '" href="study.html?s=' + n + '">' + art(QB.filter(function (q) { return q.s === n; })[c % 7], true) + '<b>' + x + '</b><small>' + SUBJECTS[i].name + '</small><em>' + caught(n) + ' / 7</em></a>'; }).join('') + '</div></main>';
  }
  function list() {
    var s = SUBJECTS[hab - 1];
    page('<p class="crumb"><a href="index.html">← 지도</a></p><h2>' + HABITAT[hab - 1] + '</h2><p>' + s.name + ' · 몬스터를 눌러 만나 보세요.</p><div class="grid">' +
      QB.filter(function (q) { return q.s === hab; }).map(function (q, i) { var on = Core.last(q.id) === 'r'; return '<button type="button" class="card' + (on ? ' on' : '') + '" data-meet="' + i + '"><small>No.' + String(no(q)).padStart(2, '0') + '</small>' + art(q, on) + '<b>' + (on ? NAME[hab][i] : '???') + '</b><span>' + q.topic + '</span></button>'; }).join('') + '</div>' +
      '<h3>서식지 조사 노트</h3>' + s.topics.map(function (t) { return '<details class="note"><summary>' + t.t + '</summary><p class="hint">' + (HINT[t.t] || '') + '</p><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></details>'; }).join(''));
  }
  function encounter() {
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a, i = ss.i;
    page('<p class="crumb"><button type="button" class="b line" data-list>← 도망치기</button></p><div class="stage' + (done ? (ok ? ' got' : ' fled') : '') + '">' + art(q, true) + '<h3>야생의 ' + NAME[q.s][i] + (done ? (ok ? ' — 포획 성공!' : ' 이(가) 달아났다…') : ' 출현!') + '</h3></div><p class="say">' + q.q + '</p><div class="moves">' +
      q.o.map(function (o, k) { return '<button type="button" class="move' + (done ? (ok && k === q.a ? ' good' : !ok && k === ss.picked ? ' bad' : '') : '') + '" data-opt="' + k + '"' + (done ? ' disabled' : '') + '>' + o + '</button>'; }).join('') + '</div>' +
      (done ? '<div class="entry">' + (ok ? '<b>도감 등록</b> ' + q.base : '아직 포획하지 못했어요. 서식지 조사 노트를 보고 다시 도전하세요.') + '<div>' + (ok ? '' : '<button type="button" class="b line" data-meet="' + i + '">다시 만나기</button> ') + (i < 6 ? '<button type="button" class="b" data-meet="' + (i + 1) + '">다음 몬스터 →</button>' : '<button type="button" class="b" data-list>도감 보기</button>') + '</div></div>' : ''));
  }
  function twinMenu() { page('<p class="crumb"><a href="index.html">← 지도</a></p><h2>쌍둥이 구별</h2><p>닮은 두 몬스터 중 어느 쪽의 특징일까요?</p><div class="grid twins">' + VERSUS.map(function (v) { return '<button type="button" class="card' + (Core.last(v.id) === 'r' ? ' on' : '') + '" data-twin="' + v.id + '"><small>' + HABITAT[v.s - 1] + '</small><b>' + v.names[0] + '</b><i>vs</i><b>' + v.names[1] + '</b></button>'; }).join('') + '</div>'); }
  function twin() {
    var v = V.v, done = V.i >= v.items.length;
    if (done) return page('<div class="stage got"><h2>' + (V.miss === 0 ? '완벽 구별!' : '구별 완료') + '</h2><p>실수 ' + V.miss + '회</p></div><div class="row"><button type="button" class="b" data-twin="' + v.id + '">다시</button><button type="button" class="b line" data-twins>목록</button></div>');
    var it = v.items[V.order[V.i]], ans = V.pick != null;
    page('<p class="crumb"><button type="button" class="b line" data-twins>← 목록</button></p><p>' + (V.i + 1) + ' / ' + v.items.length + '</p><p class="say">"' + it[0] + '"</p><div class="moves two">' +
      v.names.map(function (n, k) { return '<button type="button" class="move' + (ans ? (k === it[1] ? ' good' : k === V.pick ? ' bad' : '') : '') + '" data-side="' + k + '"' + (ans ? ' disabled' : '') + '>' + n + '</button>'; }).join('') + '</div>' +
      (ans ? '<div class="entry">' + (V.pick === it[1] ? '정답!' : '아니에요. ' + v.names[it[1]] + '의 특징이에요.') + '<div><button type="button" class="b" data-vnext>계속</button></div></div>' : ''));
  }
  function legendMenu() { page('<p class="crumb"><a href="index.html">← 지도</a></p><h2>전설 몬스터</h2><p>전설은 보기를 주지 않습니다. 이름을 직접 불러야 모습을 드러냅니다.</p><div class="row">' + HABITAT.map(function (x, i) { return '<button type="button" class="b" data-legend="' + (i + 1) + '">' + x + '</button>'; }).join('') + '</div>'); }
  function legend() {
    if (dr.done()) return page('<div class="stage got"><h2>' + dr.hits + ' / ' + dr.pool.length + '</h2><p>' + (dr.hits >= 6 ? '전설 몬스터가 고개를 끄덕였다.' : '전설은 아직 모습을 보이지 않는다.') + '</p></div><div class="row"><button type="button" class="b" data-legend="' + dr.sid + '">다시 부르기</button><a class="b line" href="index.html">지도</a></div>');
    var q = dr.cur(), r = dr.res;
    page('<p class="crumb">' + HABITAT[dr.sid - 1] + '의 전설 · ' + (dr.i + 1) + ' / ' + dr.pool.length + '</p><p class="say">' + q.q + '</p><form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="이름을 부르세요" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="4" placeholder="전설의 이야기를 들려주세요"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<button class="b" type="submit">부른다</button>') + '</form>' +
      (r ? '<div class="entry"><b>' + (r.ok ? '울음소리가 답한다!' : '고요하다…') + '</b><br>' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>') + q.e + '<div><button type="button" class="b" data-dnext>계속</button></div></div>' : ''));
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.meet != null) { ss = Core.session(hab, QX, { ordered: true }); ss.i = +d.meet; encounter(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-list')) { list(); window.scrollTo(0, 0); }
      else if (d.opt != null) { ss.answer(+d.opt); encounter(); }
      else if (d.twin) { var v = VERSUS.filter(function (x) { return x.id === d.twin; })[0]; V = { v: v, i: 0, miss: 0, pick: null, order: shuffle([0, 1, 2, 3]) }; twin(); }
      else if (b.hasAttribute('data-twins')) twinMenu();
      else if (d.side != null) { V.pick = +d.side; if (V.pick !== V.v.items[V.order[V.i]][1]) V.miss++; twin(); }
      else if (b.hasAttribute('data-vnext')) { V.i++; V.pick = null; if (V.i === V.v.items.length) Core.record(V.v.id, V.miss === 0); twin(); }
      else if (d.legend) { dr = Core.drill(+d.legend); legend(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); legend(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('도감 기록을 모두 지울까요?')) { Core.reset(); note(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { legend(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    hab = s >= 1 && s <= 5 ? s : 1;
    if (t === 'twin') twinMenu(); else if (t === 'legend') legendMenu(); else if (t === 'notebook') missed(); else if (t === 'rank') note(); else list();
  }
  function missed() {
    var W = Core.wrong();
    page('<p class="crumb"><a href="index.html">← 지도</a></p><h2>놓친 몬스터</h2><p>' + (W.length ? '서식지에서 다시 만나 포획하세요.' : '놓친 몬스터가 없어요.') + '</p>' + W.map(function (q0) { var q = Core.view(q0, QX); return '<details class="note"><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.base + '</p><a href="study.html?s=' + q.s + '">' + HABITAT[q.s - 1] + '로 가기</a></details>'; }).join(''));
  }
  function note() {
    var rk = Core.rank(RANKS);
    page('<p class="crumb"><a href="index.html">← 지도</a></p><h2>채집 수첩</h2><p><b>' + rk.name + '</b> · ' + rk.xp + '점' + (rk.next == null ? '' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp)) + '</p>' + HABITAT.map(function (x, i) { return '<p>' + x + ' ' + caught(i + 1) + ' / 7</p><div class="meter"><i style="width:' + caught(i + 1) / 7 * 100 + '%"></i></div>'; }).join('') + '<button type="button" class="b line" data-reset>도감 초기화</button>');
  }
  Concepts.monster = { home: home, study: study };
})();
