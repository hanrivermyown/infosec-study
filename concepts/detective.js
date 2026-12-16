/* concepts/detective.js — 탐정사무소 추리: 문제를 풀어 단서를 열고(순서 자유), 단서 5개 이상이면 범인을 지목한다.
   이 컨셉이 직접 쓴 것: 5개의 추리 사건(단서·용의자·결말), 증언형 문제, 추리 노트 */
(function () {
  var RANKS = ['조수', '견습 탐정', '탐정', '수석 탐정', '명탐정'];
  var NEED = 5;
  var CASES = [
    { title: '사라진 관리자 계정', intro: '새벽 사이에 서버의 관리자 계정이 삭제됐다. 사장은 내부인을 의심한다.',
      sus: [['한 대리', '지난주 퇴사한 서버 담당자'], ['야간 청소업체 직원', '서버실 출입 카드를 가졌다'], ['신입 인턴', '어제 처음 서버에 접속했다']], who: 0,
      clues: ['shadow 파일이 새벽 1시에 복사됐다.', '배포 폴더는 소유자만 쓸 수 있었다. 소유자는 퇴사자의 계정.', '범행 때 생긴 파일은 모두 기본 권한 644. 서버 설정을 그대로 쓴 흔적.', 'btmp에 실패 기록이 없다. 범인은 비밀번호를 정확히 알고 있었다.', '숨겨 둔 SetUID 파일의 소유자는 root. 만든 날짜는 한 대리의 마지막 근무일.', '윈도우 관리 PC에서 SAM을 건드린 흔적은 없다. 인턴의 PC는 깨끗하다.', '청소 직원 카드는 복도까지만 열린다. 접속은 원격에서 이뤄졌다.'],
      end: '한 대리는 퇴사 전날 SetUID 뒷문을 심어 두었다. 퇴사자 계정과 권한을 즉시 회수해야 한다는 교훈.' },
    { title: '새벽 3시의 접속 폭주', intro: '매일 새벽 3시, 쇼핑몰이 먹통이 된다. 원인은 어디에 있을까?',
      sus: [['경쟁사 사장', '어제 험담을 하고 갔다'], ['외주 네트워크 기사 곽 씨', '휴게실에 "점검용" 노트북을 두었다'], ['본사 백업 서버', '새벽에 작업이 돈다']], who: 1,
      clues: ['SYN은 수만 개, ACK는 0개. 정상 작업의 모습이 아니다.', '게이트웨이 MAC 주소가 휴게실 노트북의 것으로 바뀌어 있었다.', '브로드캐스트 ping이 사내망 안쪽에서 시작됐다.', '공격 전 Xmas 스캔의 출발지는 사내 IP였다.', 'VPN 접속 기록은 없다. 외부에서 들어온 것이 아니다.', '백업 서버의 트래픽은 정상 패턴. IDS 시그니처에 걸리지 않았다.', '노트북 예약 작업 시각이 정확히 새벽 3:00. 주인은 곽 씨.'],
      end: '곽 씨의 노트북이 사내망에 붙은 채 ARP Spoofing과 Flood를 일으켰다. 무단 장비 접속을 막아야 한다.' },
    { title: '새어 나간 고객 명단', intro: '고객 명단이 광고 업자 손에 넘어갔다. 누가 빼냈을까?',
      sus: [['마케팅 대행사', '명단을 자주 요청했다'], ['203.0.113.45의 외부 침입자', '웹 로그에 낯선 주소'], ['개발자 문 씨', '코드를 혼자 관리한다']], who: 1,
      clues: ["로그인 창에 ' OR '1'='1 이 입력됐다.", '게시판의 스크립트는 외부 주소로 값을 보낸다.', '관리자 모르게 송금성 요청은 없었다. 내부 계정 도용 흔적 없음.', '관리자 쿠키에 HttpOnly가 없어 값이 읽혔다.', '문 씨의 커밋에 뒷문은 없다. 다만 검증 없는 코드가 많다.', '../ 요청이 침입자 IP에서 연속으로 들어왔다.', '대행사는 정식 결재로만 명단을 받았다. 유출 파일은 형식이 다르다.'],
      end: '외부 침입자가 SQL Injection과 쿠키 탈취로 DB를 빼냈다. 범인은 밖에 있었지만, 문은 코드가 열어 줬다.' },
    { title: '봉인된 USB', intro: '연구 자료가 담긴 USB가 암호화된 채 발견됐다. 누가 유출을 준비했나?',
      sus: [['서 박사', '이직 제안을 받았다'], ['경리 담당 오 씨', 'USB를 처음 발견했다'], ['경비 반장', '밤마다 연구실을 순찰한다']], who: 0,
      clues: ['USB 암호화에는 AES가, 키 전달에는 공개키 방식이 쓰였다.', '암호화 도구 설정은 AES 128비트 블록. 연구실 표준 도구다.', '동봉된 파일의 전자서명은 서 박사의 개인키로만 만들 수 있다.', '수신처의 RSA 공개키는 경쟁 연구소의 것이다.', '연구 자료는 1급. 서 박사만 읽기 권한이 있었다.', '파일 해시(SHA-256)가 서버 원본과 일치한다. 진품이다.', '키 교환 기록의 상대편은 경쟁 연구소 서버였다. 시각은 서 박사의 야근 시간.'],
      end: '서명은 거짓말을 하지 않는다. 서 박사가 자료를 암호화해 경쟁 연구소로 넘기려 했다.' },
    { title: '감사 전날의 삭제 사건', intro: '감사 전날, 개인정보 접속기록이 통째로 사라졌다.',
      sus: [['정보보호 팀장', '감사 책임자'], ['유지보수 업체 담당자', '계약 만료를 앞뒀다'], ['보험 설계사', '사이버보험을 팔고 갔다']], who: 1,
      clues: ['회사는 사이버보험에 가입했다. 설계사는 서버 권한이 없다.', '팀 회의록: 팀장은 위험을 먼저 보고하자고 주장했다.', '백업은 미러 사이트에 실시간 복제돼, 삭제 명령까지 그대로 남았다.', '유출 규모 추정 문서를 업체 담당자가 미리 내려받았다.', '업체 계정은 점검 항목에 없었다. 관리체계의 빈틈.', '업무영향분석 문서에서 업체만 아는 복구 순서가 악용됐다.', '삭제 1시간 뒤 업체 담당자 계정에서 "통지 기한" 검색 기록이 나왔다.'],
      end: '업체 담당자가 자신의 유출 실수를 덮으려 기록을 지웠다. 유출은 숨길 게 아니라 72시간 안에 알려야 한다.' }
  ];
  /* [의뢰인·목격자 질문, 탐정의 해설] */
  var RAW = {
    1: [['증언: "해시는 어디선가 복사됐대요." 리눅스에서 패스워드 해시가 있는 파일은?', '/etc/shadow. 누구나 읽는 passwd가 아니다.'], ['배포 폴더 권한은 755였다. 이 권한이 말해 주는 사실은?', '쓰기는 소유자만. 나머지는 읽기·실행뿐.'], ['서버 umask는 022. 범행 때 생긴 파일의 기본 권한은?', '666−022=644.'], ['"비밀번호를 여러 번 틀렸을까요?" 실패 기록이 남는 파일은?', 'btmp (lastb).'], ['수상한 SetUID 파일 발견. 실행하면 누구의 권한이 되는가?', '파일 소유자의 권한.'], ['윈도우 PC도 확인해야 한다. 로컬 계정 해시의 위치는?', 'SAM.'], ['인턴 PC의 "무료 도구"는 위장만 하고 퍼지진 않았다. 분류는?', '트로이 목마.']],
    2: [['관제 직원: "SYN만 오고 ACK가 없어요." 이 공격은?', 'SYN Flood.'], ['게이트웨이 MAC이 바뀌어 있었다. 수법은?', 'ARP Spoofing.'], ['위조한 출발지 + 브로드캐스트 ping. 이 공격은?', 'Smurf.'], ['공격 전 Xmas 스캔이 있었다. 켜진 플래그는?', 'FIN+PSH+URG.'], ['VPN 로그를 보려 한다. 암호화까지 하는 IPSec 프로토콜은?', 'ESP.'], ['IDS 담당: "시그니처에 안 걸렸어요." 시그니처 방식의 이름은?', '오용 탐지.'], ['비교를 위해: Land Attack의 특징은?', '출발지와 목적지가 같은 패킷.']],
    3: [['로그에 이상한 입력이 있었다. 이 공격을 근본적으로 막았을 방법은?', 'Prepared Statement.'], ['게시판 스크립트가 방문자 브라우저에서 실행됐다. 취약점은?', 'XSS.'], ['내부 계정 도용을 따지려면: CSRF의 대표 방어책은?', 'CSRF 토큰.'], ['"쿠키를 왜 읽혔죠?" HttpOnly가 했어야 할 일은?', '스크립트의 쿠키 접근 차단.'], ['개발자 코드를 점검한다. 버퍼 오버플로우 대책이 아닌 것은?', '검사 없는 strcpy.'], ['../ 요청의 정체는?', '경로 조작.'], ['보고서에 인용할 OWASP 2021 1위는?', '접근통제 실패.']],
    4: [['감정사: "이 도구의 알고리즘 중 대칭키가 아닌 게 있어요." 무엇인가?', 'RSA(공개키).'], ['AES의 블록 크기는?', '128비트.'], ['서명의 주인을 가려야 한다. 서명 생성에 쓰는 키는?', '송신자의 개인키. 부인할 수 없다.'], ['수신처 키는 RSA였다. 안전성의 근거는?', '소인수분해의 어려움.'], ['연구실은 Bell-LaPadula를 적용한다. 옳은 설명은?', '기밀성 · No Read Up, No Write Down.'], ['원본 대조에 SHA-256을 썼다. 출력 길이는?', '256비트.'], ['통신 기록에 Diffie-Hellman이 보인다. 용도는?', '키 교환.']],
    5: [['회사가 보험에 가입한 것은 어떤 위험 처리인가?', '위험 전가.'], ['회의록: "전문가 의견을 모아 평가했다." 이 정성적 기법은?', '델파이법.'], ['백업 위치를 확인한다. 복구가 가장 빠른 사이트는?', '미러 사이트.'], ['유출 규모 문서: 자산 1,000만 원, 노출계수 0.5, ARO 2. ALE는?', '1,000만 원.'], ['감사 항목 확인. ISMS-P 인증기준에 없는 것은?', '개발 감리.'], ['복구 순서가 적힌 문서는 어느 단계의 산출물인가?', 'BIA(업무영향분석).'], ['검색 기록의 "통지 기한". 원칙적인 정답은?', '72시간 이내(시행령 기준, 최신 조문 확인).']]
  };
  var NOTE = {
    '리눅스 계정과 권한': '권한은 범인의 알리바이다. 쓸 수 없었다면 바꿀 수도 없었다.', '로그 관리': '로그는 가장 성실한 목격자.', '윈도우 보안': 'SAM을 건드렸는지부터 본다.', '악성코드': '어떻게 퍼졌는지가 정체를 말해 준다.',
    'TCP/IP와 포트스캔': '스캔은 범행 전 답사다.', 'DoS / DDoS 공격': '수법마다 지문이 다르다.', '스푸핑과 스니핑': '보이는 주소를 믿지 말 것.', '보안 장비와 VPN': '무엇이 기록을 남기고 무엇이 막는가.',
    '웹 취약점': '입력창은 늘 용의선상에 있다.', '세션과 쿠키': '빼앗긴 쿠키는 빼앗긴 신분증.', '시큐어 코딩과 메모리 취약점': '검사를 빼먹은 자리에 사건이 난다.', 'OWASP Top 10': '흔한 수법부터 의심하라.',
    '보안 3요소': '무엇이 깨졌는지 셋 중에 고른다.', '암호 알고리즘': '열쇠의 개수를 세라.', 'PKI와 전자서명': '개인키를 가진 자만이 서명할 수 있다.', '접근통제 모델': '읽을 수 있었던 자가 누구인가.',
    '관리체계와 ISMS-P': '빈틈은 점검 목록 밖에 있다.', '위험관리': '숫자는 동기를 드러낸다.', 'BCP / DRP': '백업에는 삭제의 흔적도 남는다.', '개인정보 관련 법규': '숨기는 순간 죄가 커진다.'
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = x; }); });

  var root, sel = 1, open = null, ss = null, verdict = null, MK = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ'];
  function found() { return Core.local('det.found') || {}; }
  function solved() { return Core.local('det.solved') || {}; }
  function qs(n) { return QB.filter(function (q) { return q.s === n; }); }
  function nfound(n) { var f = found(); return qs(n).filter(function (q) { return f[q.id]; }).length; }
  function top() { return '<header class="door"><a href="index.html"><b>안개골목 탐정사무소</b><small>보안 사건 전문 · 정보보안기사 수련</small></a><nav><a href="study.html?t=notebook">미제 단서 ' + Core.wrong().length + '</a><a href="study.html?t=rank">명함</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }

  function home(r) {
    var s = solved();
    r.innerHTML = top() + '<main class="lobby"><div class="rain"></div><p class="open">비 오는 밤, 의뢰서 다섯 통이 문틈에 끼워져 있다.</p><h1>어느 봉투부터<br>뜯어 볼까요?</h1><div class="letters">' +
      CASES.map(function (c, i) { var n = i + 1; return '<a class="letter" href="study.html?s=' + n + '"><span class="seal">' + (s[n] ? '解' : n) + '</span><b>' + c.title + '</b><small>' + SUBJECTS[i].name + '</small><em>' + (s[n] ? '해결' : '단서 ' + nfound(n) + ' / 7') + '</em></a>'; }).join('') +
      '</div><a class="vaultlink" href="study.html?t=safe"><span class="dial"></span><b>지하 암호 금고</b><small>실기 · 암호어를 직접 써서 서랍 열기 (' + Core.drillStats().right + ' / ' + Core.drillStats().total + ')</small></a><p class="how">문제를 맞히면 단서가 열립니다. 단서 ' + NEED + '개를 모으면 범인을 지목하세요.</p></main>';
  }
  function board() {
    var c = CASES[sel - 1], f = found(), P = qs(sel), n = nfound(sel), done = solved()[sel];
    var cards = P.map(function (q, i) {
      return f[q.id] ? '<div class="clue found"><i>단서 ' + (i + 1) + '</i><p>' + c.clues[i] + '</p></div>' :
        '<button type="button" class="clue" data-open="' + i + '"><i>단서 ' + (i + 1) + '</i><span>?</span><small>' + q.topic + '</small></button>';
    }).join('');
    root.innerHTML = top() + '<main class="desk"><p class="crumb"><a href="index.html">← 의뢰서함</a></p><h2>' + c.title + '</h2><p class="brief">' + c.intro + '</p>' +
      '<div class="tools"><button type="button" data-note>📓 추리 노트 (' + SUBJECTS[sel - 1].name + ')</button><span>확보한 단서 ' + n + ' / 7</span></div>' +
      '<div class="clues">' + cards + '</div><h3>용의자</h3><div class="suspects">' +
      c.sus.map(function (s, i) { return '<div class="sus' + (done && i === c.who ? ' guilty' : '') + '"><div class="face f' + i + '"></div><b>' + s[0] + '</b><small>' + s[1] + '</small>' + (done ? '' : '<button type="button" data-accuse="' + i + '"' + (n < NEED ? ' disabled' : '') + '>' + (n < NEED ? '단서 ' + (NEED - n) + '개 더 필요' : '범인으로 지목') + '</button>') + '</div>'; }).join('') + '</div>' +
      (verdict ? '<div class="verdict">' + verdict + '</div>' : '') + (done ? '<div class="verdict ok"><b>사건 해결</b><p>' + c.end + '</p></div>' : '') +
      (n > 0 ? '<p><button type="button" class="link" data-again>이 사건 처음부터 다시 수사</button></p>' : '') + '</main>';
  }
  function interrogate() {
    var q = Core.view(qs(sel)[open], QX), picked = ss.picked, ok = picked === q.a;
    var o = document.createElement('div'); o.className = 'modal';
    o.innerHTML = '<div class="paper"><button type="button" class="x" data-close>✕</button><i>단서 ' + (open + 1) + ' · ' + q.topic + '</i><p class="q">' + q.q + '</p>' +
      q.o.map(function (t, i) { var cl = picked == null ? '' : (i === q.a && ok ? ' right' : (i === picked && !ok ? ' wrong' : '')); return '<button type="button" class="ans' + cl + '" data-ans="' + i + '"' + (picked != null ? ' disabled' : '') + '>' + MK[i] + '. ' + t + '</button>'; }).join('') +
      (picked == null ? '' : ok ? '<div class="memo ok"><b>추리 적중.</b> ' + q.e + '<p class="got">🔍 ' + CASES[sel - 1].clues[open] + '</p><button type="button" data-close>단서를 판에 붙이기</button></div>'
        : '<div class="memo no"><b>추리가 빗나갔다.</b> 단서는 아직 잠겨 있다. 추리 노트를 보고 다시 물어보자.<br><button type="button" data-retry>다시 생각한다</button> <button type="button" data-close>나중에</button></div>') + '</div>';
    var old = root.querySelector('.modal'); if (old) old.remove();
    root.appendChild(o);
  }
  function notes() {
    var o = document.createElement('div'); o.className = 'modal';
    o.innerHTML = '<div class="paper book"><button type="button" class="x" data-close>✕</button><h3>추리 노트 · ' + SUBJECTS[sel - 1].name + '</h3>' +
      SUBJECTS[sel - 1].topics.map(function (t) { return '<h4>' + t.t + '</h4><p class="hand">— ' + (NOTE[t.t] || '') + '</p><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'; }).join('') + '<button type="button" data-close>노트 덮기</button></div>';
    root.appendChild(o);
  }
  function cold() {
    var W = Core.wrong();
    root.innerHTML = top() + '<main class="desk"><p class="crumb"><a href="index.html">← 의뢰서함</a></p><h2>미제 단서함</h2><p class="brief">' + (W.length ? '빗나간 추리 ' + W.length + '건. 해설을 덮고 먼저 떠올려 보세요. 해당 사건에서 다시 맞히면 여기서 사라집니다.' : '미제 단서가 없습니다.') + '</p>' +
      W.map(function (q0) { var q = Core.view(q0, QX); return '<details class="coldf"><summary>' + q.q + '</summary><p><b>정답</b> ' + q.o[q.a] + '</p><p>' + q.e + '</p><a href="study.html?s=' + q.s + '">「' + CASES[q.s - 1].title + '」 다시 수사 →</a></details>'; }).join('') + '</main>';
  }
  function card() {
    var rk = Core.rank(RANKS), s = solved();
    root.innerHTML = top() + '<main class="desk"><p class="crumb"><a href="index.html">← 의뢰서함</a></p><h2>나의 명함</h2><div class="namecard"><small>안개골목 탐정사무소</small><b>' + rk.name + '</b><span>해결 사건 ' + Object.keys(s).length + ' / 5 · 평판 ' + rk.xp + '</span><span>' + (rk.next == null ? '더 오를 곳이 없습니다' : '「' + rk.nextName + '」까지 평판 ' + (rk.next - rk.xp)) + '</span></div>' +
      '<table><tr><th>사건</th><th>정답률</th><th>결과</th></tr>' + CASES.map(function (c, i) { var t = Core.stats(i + 1); return '<tr><td>' + c.title + '</td><td>' + (t.pct == null ? '-' : t.pct + '%') + '</td><td>' + (s[i + 1] ? '해결' : '수사 중') + '</td></tr>'; }).join('') + '</table><p><button type="button" class="link" data-reset>모든 기록 지우기</button></p></main>';
  }
  /* ── 암호 금고: 실기형. 암호어를 직접 써야 서랍이 열리고, 8칸을 열면 전임 소장의 편지가 완성된다 ── */
  var SAFE = [
    { n: '첫째 서랍장 · 사라진 조수', letter: ['나의', '후임에게.', '서버실의', '작은 흔적도', '지나치지 마라.', '범인은', '늘 로그를', '잊는다.'] },
    { n: '둘째 서랍장 · 끊긴 전화선', letter: ['안개골목의', '전화가', '끊기던 밤,', '나는 선 위의', '속삭임을', '들었다.', '주소를', '믿지 마라.'] },
    { n: '셋째 서랍장 · 위조된 의뢰서', letter: ['의뢰서의', '한 글자가', '사건을', '바꾼다.', '들어오는', '모든 글을', '의심하고', '확인하라.'] },
    { n: '넷째 서랍장 · 두 개의 열쇠', letter: ['열쇠는', '둘이었다.', '하나는', '모두에게,', '하나는', '오직', '나에게.', '서명을 보라.'] },
    { n: '다섯째 서랍장 · 마지막 당부', letter: ['사무소가', '불타더라도', '기록은', '남겨라.', '그리고', '숨기지 말고', '알려라.', '— 전임 소장'] }
  ];
  var VS = 1, VI = 0, VR = null, VT = '';
  function safePool() { return PB.filter(function (p) { return p.s === VS; }); }
  function safe() {
    var P = safePool(), c = SAFE[VS - 1], opened = P.filter(function (p) { return Core.last(p.id) === 'r'; }).length;
    var q = P[VI];
    root.innerHTML = top() + '<main class="desk"><p class="crumb"><a href="index.html">← 의뢰서함</a></p><h2>지하 암호 금고</h2><p class="brief">전임 소장이 사라지며 남긴 금고. 서랍마다 잠금 질문이 있고, 다 열면 편지가 완성된다.</p>' +
      '<div class="tools">' + SAFE.map(function (s, i) { return '<button type="button" class="' + (i + 1 === VS ? '' : 'dim') + '" data-cab="' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '<span>' + c.n + ' · ' + opened + ' / 8</span></div>' +
      '<p class="letterline">' + P.map(function (p, i) { return Core.last(p.id) === 'r' ? '<span>' + c.letter[i] + '</span>' : '<span class="blur">▒▒▒</span>'; }).join(' ') + '</p>' +
      '<div class="drawers">' + P.map(function (p, i) { return '<button type="button" class="drawer' + (Core.last(p.id) === 'r' ? ' open' : '') + (i === VI ? ' sel' : '') + '" data-drawer="' + i + '">' + (p.type === 'essay' ? '이중' : '') + '서랍 ' + (i + 1) + '</button>'; }).join('') + '</div>' +
      '<div class="lockcard"><i>' + (q.type === 'short' ? '암호어 한 마디' : '이중 잠금 · 설명으로 열기') + '</i><p>' + q.q + '</p><form>' +
      (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="암호어" value="' + Core.esc(VT) + '">' : '<textarea name="ans" rows="4" placeholder="추리를 문장으로">' + Core.esc(VT) + '</textarea>') + '<button type="submit">돌려 보기</button></form>' +
      (VR ? '<div class="memo ' + (VR.ok ? 'ok' : 'no') + '"><b>' + (VR.ok ? '철컥. 열렸다.' : '다이얼이 헛돈다.') + '</b> ' + (q.type === 'short' ? (VR.ok ? '' : '정답: ' + q.ans[0] + '. 직접 다시 써 보자. ') : '핵심어 ' + VR.hit + '/' + VR.total + (VR.miss.length ? ' (빠짐: ' + VR.miss.join(', ') + ')' : '') + '<br>') + q.e + '</div>' : '') + '</div></main>';
  }
  function cabinet(n) { VS = n; var P = safePool(); VI = 0; for (var i = 0; i < P.length; i++) if (Core.last(P[i].id) !== 'r') { VI = i; break; } VR = null; VT = ''; safe(); }
  function study(r) {
    root = r;
    r.addEventListener('submit', function (e) { e.preventDefault(); var t = e.target.elements.ans.value; if (!t.trim()) return; var q = safePool()[VI]; VT = t; Core.judge(q, t, function (res) { VR = res; Core.record(q.id, res.partial ? 'p' : res.ok, { text: t }); safe(); }); });
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var d = b.dataset;
      if (d.cab) return cabinet(+d.cab);
      if (d.drawer != null) { VI = +d.drawer; VR = null; VT = ''; return safe(); }
      if (b.closest('form')) return;
      if (d.open != null) { open = +d.open; ss = Core.session(sel, QX, { ordered: true }); ss.i = open; interrogate(); }
      else if (d.ans != null) { var ok = ss.answer(+d.ans); if (ok) { var f = found(); f[qs(sel)[open].id] = 1; Core.local('det.found', f); } interrogate(); }
      else if (b.hasAttribute('data-retry')) { ss.picked = null; interrogate(); }
      else if (b.hasAttribute('data-close')) { verdict = null; board(); }
      else if (b.hasAttribute('data-note')) notes();
      else if (d.accuse != null) {
        if (+d.accuse === CASES[sel - 1].who) { var s = solved(); s[sel] = 1; Core.local('det.solved', s); verdict = null; }
        else verdict = '<b>"증거가 맞지 않습니다!"</b><p>' + CASES[sel - 1].sus[+d.accuse][0] + '은(는) 아닙니다. 단서를 다시 읽어 보세요.</p>';
        board(); var v = root.querySelector('.verdict'); if (v) v.scrollIntoView({ block: 'center' });
      }
      else if (b.hasAttribute('data-again')) { var f2 = found(), s2 = solved(); qs(sel).forEach(function (q) { delete f2[q.id]; }); delete s2[sel]; Core.local('det.found', f2); Core.local('det.solved', s2); verdict = null; board(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-reset')) { if (confirm('모든 기록을 지울까요?')) { Core.reset(); card(); } }
    });
    var t = Core.params.get('t'), n = +Core.params.get('s');
    sel = n >= 1 && n <= 5 ? n : 1;
    if (t === 'safe') cabinet(sel); else if (t === 'notebook') cold(); else if (t === 'rank') card(); else board();
  }
  Concepts.detective = { home: home, study: study };
})();
