/* concepts/cyber.js — 사이버수사대 사건파일: 코르크 보드 + 서류철 + 증거물 풀이
   이 컨셉이 직접 쓴 것: 사건 시나리오, 문제 지문·해설(QX), 증거 카드와 수사관 메모 */
(function () {
  var RANKS = ['순경', '경장', '경사', '경위', '경감'];
  var UNITS = [
    { title: '사라진 root 계정', brief: '새벽에 서버 관리자 계정이 사라졌다. 누가 언제 접속했는지, 어떤 권한이 쓰였는지 서버 안의 흔적을 되짚어 범인의 동선을 찾아라.' },
    { title: '새벽 3시의 패킷 폭풍', brief: '관제 화면이 갑자기 붉게 변했다. 쏟아지는 패킷의 정체와 공격자의 수법을 파악하고, 방어선을 어디에 둬야 할지 보고서를 써라.' },
    { title: '쇼핑몰 회원정보 유출', brief: '로그인 창 하나가 뚫려 회원 정보가 빠져나갔다. 웹 로그에 남은 공격 흔적을 읽고, 취약한 코드를 찾아 고쳐라.' },
    { title: '암호문 해독 의뢰', brief: '압수한 USB 속 파일이 전부 암호화되어 있다. 어떤 알고리즘이 어떤 용도로 쓰였는지 알아야 열쇠를 찾을 수 있다.' },
    { title: '감사관이 찾아왔다', brief: '내일 오전 감사. 위험을 따지고, 복구 계획을 점검하고, 법이 요구하는 의무를 빠짐없이 챙겨라. 서류가 곧 증거다.' }
  ];
  var MEMO = {
    '리눅스 계정과 권한': '범인은 항상 shadow와 SetUID부터 본다. 우리도 거기부터 본다.',
    '로그 관리': 'u-w-b-l 순서로 외워라. 지금(utmp) · 과거(wtmp) · 실패(btmp) · 마지막(lastlog).',
    '윈도우 보안': '윈도우 서버의 열쇠 보관함은 SAM. 이벤트 뷰어는 CCTV다.',
    '악성코드': '위장은 트로이, 독자 전파는 웜, 숙주 감염은 바이러스, 몸값은 랜섬.',
    'TCP/IP와 포트스캔': '닫힌 포트의 비명은 RST. FIN·NULL·Xmas에서 조용하면 open|filtered, SYN 스캔에서 조용하면 대개 filtered다.',
    'DoS / DDoS 공격': '공격 이름이 수법의 힌트다. Land는 제자리, Smurf는 증폭, Teardrop은 조각.',
    '스푸핑과 스니핑': '속이는 건 Spoofing, 엿듣는 건 Sniffing. 암호화가 최고의 방어.',
    '보안 장비와 VPN': 'IDS는 CCTV, IPS는 경비원. AH는 도장, ESP는 도장 + 봉투.',
    '웹 취약점': '입력창은 범인의 현관문이다. 입력은 검증, 출력은 인코딩.',
    '세션과 쿠키': '쿠키 속성 셋. HttpOnly(스크립트 금지), Secure(HTTPS), SameSite(남의 사이트 금지).',
    '시큐어 코딩과 메모리 취약점': 'strcpy가 보이면 일단 의심. 카나리가 죽으면 침입 신호.',
    'OWASP Top 10': '2021년 1위는 접근통제 실패. 시험에 연도가 나오면 순위가 달라진다.',
    '보안 3요소': 'CIA. 비밀 지키기, 안 바뀌기, 필요할 때 쓰기.',
    '암호 알고리즘': '대칭은 열쇠 하나, 공개키는 열쇠 한 쌍, 해시는 지문이다.',
    'PKI와 전자서명': '서명은 개인키로, 확인은 공개키로. 거꾸로 외우면 감점.',
    '접근통제 모델': 'DAC은 주인 마음, MAC은 등급 규칙, RBAC은 직책 기준.',
    '관리체계와 ISMS-P': '관리체계 → 보호대책 → 개인정보 처리 단계. 세 덩어리.',
    '위험관리': '수용·감소·회피·전가. 보험은 전가, 문 잠그기는 감소.',
    'BCP / DRP': '복구 속도 순서는 미러 · 핫 · 웜 · 콜드. 비용도 같은 순서.',
    '개인정보 관련 법규': '법은 개정된다. 외운 숫자보다 최신 조문이 우선.'
  };
  /* 문제 지문·해설을 사건 시나리오로 다시 쓴 것 (정답·보기는 공통 DB와 동일) */
  var QX = {
    's1-01': ['압수한 서버에서 계정 패스워드 해시를 확인하려 한다. 해시값이 저장된 파일은?', '범인이 제일 먼저 노렸을 파일이다. /etc/passwd는 누구나 읽을 수 있어 해시를 /etc/shadow로 분리했고, shadow는 root만 열람 가능하다.'],
    's1-02': ['현장 서버의 실행 파일 권한이 755다. 수사 기록에 옳게 적은 것은?', '7=소유자 rwx, 5=그룹 r-x, 5=기타 r-x. 쓰기는 소유자만 가능하니 범인이 파일을 바꾸려면 소유자 권한부터 탈취해야 한다.'],
    's1-03': ['서버의 umask가 022다. 범인이 새로 만든 일반 파일의 기본 권한은?', '파일 기본 666에서 022에 켜진 비트를 제거하면 644, 디렉터리였다면 755다. 뺄셈이 아니라 비트 제거다.'],
    's1-04': ['비밀번호를 수차례 틀린 흔적이 있다. 로그인 실패 기록을 보는 lastb 명령이 읽는 파일은?', 'btmp가 실패 기록. 현재 접속자는 utmp, 로그인 이력은 wtmp(last), 계정별 마지막 접속은 lastlog다.'],
    's1-05': ['수상한 실행 파일에 SetUID가 걸려 있다. 일반 사용자가 실행하면 어떤 권한으로 동작하나?', '파일 소유자(대개 root)의 권한으로 실행된다. 범인이 권한 상승에 노린 바로 그 구멍이다.'],
    's1-06': ['윈도우 PC를 압수했다. 로컬 계정의 패스워드 해시를 담은 파일은?', 'SAM 파일. 이것이 덤프됐다면 로컬 계정 전체가 노출됐다고 봐야 한다.'],
    's1-07': ['정상 문서 뷰어처럼 보이는 파일이 발견됐다. 악성 기능을 숨겼지만 스스로 퍼지지는 않는다. 정체는?', '트로이 목마. 위장이 핵심이고 자기복제는 없다. 웜은 독자 전파, 바이러스는 숙주 파일 감염으로 복제한다.'],
    's2-01': ['관제 화면: 같은 IP에서 SYN만 수만 개 들어오고 ACK는 한 번도 없다. 이 공격은?', 'SYN Flood. 서버가 ACK를 기다리느라 연결 대기 큐가 가득 차서 정상 고객이 접속하지 못했다.'],
    's2-02': ['사내 PC들의 ARP 캐시에서 게이트웨이 MAC이 엉뚱한 값으로 바뀌어 있다. 이 수법은?', 'ARP Spoofing. 위조 ARP 응답으로 트래픽을 범인의 PC로 우회시켜 중간자 공격을 한다.'],
    's2-03': ['피해 서버가 ICMP 응답을 대량으로 받고 있다. 범인은 출발지를 피해자 IP로 위조해 브로드캐스트 주소로 ping을 보냈다. 이 공격은?', 'Smurf. 브로드캐스트로 응답을 증폭해 피해자에게 몰리게 한다. 라우터에서 directed broadcast를 막으면 예방된다.'],
    's2-04': ['방화벽 로그에서 포트스캔 흔적을 찾았다. Xmas 스캔 패킷에 동시에 켜져 있는 플래그 조합은?', '크리스마스 트리처럼 플래그가 줄줄이 켜져서 Xmas. FIN+PSH+URG 조합이 단서다.'],
    's2-05': ['범인들이 VPN으로 통신을 암호화했다. IPSec 중 암호화(기밀성)까지 제공하는 쪽은?', 'ESP. AH는 인증과 무결성만 제공하므로 통신 내용은 그대로 보인다.'],
    's2-06': ['IDS가 "알려진 공격 패턴과 일치"한다며 경보를 울렸다. 이처럼 시그니처를 DB와 비교해 탐지하는 방식은?', '오용(Misuse) 탐지. 알려진 공격엔 정확하지만 처음 보는 공격은 놓친다. 이상 탐지는 반대로 오탐이 많다.'],
    's2-07': ['패킷 하나의 출발지·목적지 IP와 포트가 똑같다. 서버가 자기 자신에게 답하다 먹통이 됐다. 이 공격(Land Attack)의 특징으로 옳은 것은?', '자기 자신에게 보낸 것처럼 위조해 시스템이 스스로 자원을 소모하게 만든다.'],
    's3-01': ['회원 DB 유출 사건. 로그인 쿼리를 고치려 한다. SQL Injection을 근본적으로 막는 코딩 방법은?', '쿼리 구조와 입력값을 분리하는 Prepared Statement. 클라이언트 자바스크립트 검증은 범인이 우회한다.'],
    's3-02': ['게시판 글을 열어 본 직원들의 브라우저에서 이상한 스크립트가 실행됐다. 이 취약점은?', 'XSS. 출력 시 HTML 인코딩을 하지 않아서 생긴 사고다.'],
    's3-03': ['피해자는 링크 하나만 눌렀는데 본인 계정으로 송금 요청이 나갔다. CSRF를 막는 대표적 방어책은?', '요청마다 예측 불가능한 CSRF 토큰을 검증하면 위조 요청은 토큰이 없어 거부된다.'],
    's3-04': ['세션 쿠키 탈취를 막으려고 쿠키에 HttpOnly를 붙였다. 이 속성의 효과는?', '자바스크립트(document.cookie)로 쿠키를 읽지 못하게 한다. HTTPS 한정은 Secure, 교차 사이트 전송 제한은 SameSite.'],
    's3-05': ['서버 크래시 분석 결과 버퍼 오버플로우가 확인됐다. 다음 중 재발 방지책이 아닌 것은?', 'strcpy는 길이를 검사하지 않아 사고의 원인이다. 카나리·ASLR·DEP가 방어책이다.'],
    's3-06': ['웹 로그에 ../../etc/passwd 가 들어간 요청이 남아 있다. 이 공격은?', '경로 조작(Path Traversal). 파일명 파라미터를 검증하지 않아 상위 디렉터리로 탈출한 것이다.'],
    's3-07': ['보고서에 OWASP Top 10(2021)을 인용해야 한다. 1위 항목은?', '2021년판 1위는 접근통제 실패, 2위 암호화 실패, 3위 인젝션. (2017년판은 인젝션이 1위였다)'],
    's4-01': ['압수한 USB의 암호화 도구가 지원하는 알고리즘 목록이다. 이 중 대칭키 방식이 아닌 것은?', 'RSA는 소인수분해 기반 공개키 암호다. AES·SEED·ARIA는 대칭키 블록 암호.'],
    's4-02': ['범인의 파일이 AES로 암호화되어 있다. AES의 블록 크기는?', '블록은 128비트 고정. 키 길이만 128/192/256 중에서 고른다.'],
    's4-03': ['범인이 남긴 전자서명을 검증하려 한다. 서명을 생성할 때 쓰인 키는?', '송신자의 개인키로 서명하고 공개키로 검증한다. 그래서 범인은 "내가 안 보냈다"고 잡아뗄 수 없다(부인방지).'],
    's4-04': ['범인의 RSA 키를 깨려면 어떤 수학 문제를 풀어야 하나?', '큰 두 소수의 곱을 소인수분해하는 문제. 이산대수는 ElGamal·DH의 근거다.'],
    's4-05': ['군 기밀 시스템에 Bell-LaPadula 접근통제 모델이 적용돼 있다. 이 모델의 설명으로 옳은 것은?', '기밀성 모델이다. 낮은 등급은 위를 못 읽고(No Read Up), 높은 등급은 아래에 못 쓴다(No Write Down). 무결성은 Biba.'],
    's4-06': ['증거 파일의 무결성을 SHA-256 해시로 기록했다. 출력 길이는?', '256비트. MD5는 128비트, SHA-1은 160비트.'],
    's4-07': ['범인 일당이 인터넷에서 서로 비밀 키를 함께 만들었다. Diffie-Hellman의 주된 용도는?', '키 교환. 다만 상대 인증은 못 해서 중간자 공격에는 취약하다.'],
    's5-01': ['감사 보고서: 회사는 랜섬웨어 피해에 대비해 사이버보험에 가입했다. 이 위험 처리 방법은?', '손실을 제3자에게 넘기니 위험 전가. 수용·감소·회피와 함께 4가지 처리 방안이다.'],
    's5-02': ['위험 분석 방법을 분류해 보고하라. 정성적 기법은?', '델파이법은 전문가 의견으로 판단하는 정성적 기법. 나머지는 금액·확률로 계산하는 정량적 기법이다.'],
    's5-03': ['복구 사이트 비교표를 작성 중이다. 복구 시간이 가장 짧은 것은?', '미러 > 핫 > 웜 > 콜드. 빠를수록 구축·운영비가 크다.'],
    's5-04': ['자산가치 1,000만 원, 노출계수 0.5, ARO 2. 감사관이 연간 예상 손실액(ALE)을 묻는다.', 'SLE = 1,000×0.5 = 500만 원, ALE = 500×2 = 1,000만 원.'],
    's5-05': ['ISMS-P 인증기준을 설명하라. 구성에 포함되지 않는 것은?', '관리체계 / 보호대책 / 개인정보 처리 단계별 요구사항의 3개 영역이다.'],
    's5-06': ['BCP 수립 과정에서, 중단 시 영향을 평가해 핵심 업무와 복구 우선순위를 정하는 절차는?', 'BIA(업무영향분석). 여기서 RTO(복구 목표 시간)와 RPO(복구 목표 시점)도 정한다.'],
    's5-07': ['개인정보가 유출됐다. 처리자는 정보주체에게 원칙적으로 언제까지 통지해야 하나?', '시행령 기준 안 때로부터 72시간 이내. 법령은 개정될 수 있으니 시험 직전 최신 조문을 확인하라.']
  };

  var V = { tab: 'note', s: '1', ss: null, key: null };
  var MARK = ['①', '②', '③', '④'];
  var root;

  function unitLabel(n) { return '사건 제' + n + '호'; }
  function top(active) {
    return '<header class="topbar"><a class="logo" href="index.html"><div class="badge">사이버<br>수사</div><div><b>사이버수사대 · 정보보안기사과</b><small>CYBER INVESTIGATION UNIT · 사건파일 열람실</small></div></a>' +
      '<nav class="topnav"><a href="study.html?t=notebook" class="' + (active === 'notebook' ? 'on' : '') + '">오답 수사노트</a>' +
      '<a href="study.html?t=rank" class="' + (active === 'rank' ? 'on' : '') + '">계급 · 승진</a>' +
      '<button class="swbtn" type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>';
  }
  function stars(n) { return '★'.repeat(n) + '☆'.repeat(5 - n); }

  /* ───── 메인: 수사 보드 ───── */
  function home(r) {
    root = r;
    var rk = Core.rank(RANKS), st = Core.streak(), tones = ['red', 'blue', 'green'], stat = ['미착수', '수사중', '해결'];
    var cases = SUBJECTS.map(function (s) {
      var t = Core.stats(s.id), si = t.tried === 0 ? 0 : (t.right === t.total ? 2 : 1);
      return '<a class="case surface" href="study.html?s=' + s.id + '"><i class="deco pin"></i><span class="stamp ' + tones[si] + '">' + stat[si] + '</span>' +
        '<div class="no">' + unitLabel(s.id) + '</div><h3>' + UNITS[s.id - 1].title + '</h3><span class="title2">' + s.name + '</span>' +
        '<ul>' + s.topics.slice(0, 3).map(function (x) { return '<li>' + x.t + '</li>'; }).join('') + '</ul>' +
        '<div class="rank"><span>진도 ' + t.tried + '/' + t.total + ' · 정답률 ' + (t.pct == null ? '-' : t.pct + '%') + '</span><span>' + stars(s.diff) + '</span></div></a>';
    }).join('');
    var nextLine = rk.next == null ? '최고 계급 달성' : "다음 계급 '" + rk.nextName + "'까지 " + (rk.next - rk.xp) + ' 남음';
    r.innerHTML = top('home') + '<main class="wrap"><section class="intro">' +
      '<div class="surface memo"><i class="deco tape"></i><span class="stamp-top">기밀 · 열람주의</span><p class="meta">발신: 수사팀장 &nbsp;|&nbsp; 수신: 신입 수사관 귀하</p>' +
      '<h1>신입, 첫 출근 축하한다.<br>책상 위에 <mark>사건 5건</mark> 쌓여 있어.</h1>' +
      '<p>전부 해결하면 <b>정보보안기사</b> 자격이 나온다. 이론은 사건 파일에, 확인은 증거물 풀이에 있다.</p>' +
      '<p>틀린 문제는 <b>오답 수사노트</b>에 자동으로 기록된다. 같은 데서 두 번 틀리면 곤란하다.</p>' +
      '<span class="hand">- 팀장 -  (커피는 알아서 타 마셔)</span>' +
      '<div class="btns"><a class="btn" href="study.html?s=1">사건 파일 펼치기</a><a class="btn alt" href="study.html?t=room">지하 취조실</a><a class="btn alt" href="study.html?t=notebook">오답 수사노트</a></div></div>' +
      '<div class="surface idcard"><h3>수사관 신분증 · INVESTIGATOR</h3><div class="idrow"><div class="photo"></div><div class="idinfo">' +
      '<div><b>이름</b>신입 수사관</div><div><b>계급</b>' + rk.name + ' (Lv.' + (rk.idx + 1) + ')</div><div><b>소속</b>정보보안기사과</div><div><b>근속</b>출근 ' + st + '일째</div></div></div>' +
      '<div class="xp">' + nextLine + '<div class="xpbar"><i style="width:' + rk.pct + '%"></i></div></div></div></section>' +
      '<p class="board-title">▌ CASE BOARD · 미해결 사건</p><h2 class="board-sub">이번 주 수사 보드</h2>' +
      '<section class="cases" id="board">' + cases + '<svg class="strings" id="strings"></svg></section></main>' +
      '<footer class="foot">※ 본 사이트의 사건·인물·IP는 학습용 가상 설정입니다 ※</footer>';
    drawStrings(); window.addEventListener('load', drawStrings); window.addEventListener('resize', drawStrings);
  }
  function drawStrings() {
    var board = document.getElementById('board'), svg = document.getElementById('strings'); if (!board) return;
    var b = board.getBoundingClientRect();
    var pts = [].map.call(board.querySelectorAll('.pin'), function (p) { var q = p.getBoundingClientRect(); return [q.left - b.left + q.width / 2, q.top - b.top + q.height / 2]; });
    svg.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height);
    var order = [0, 1, 2, 4, 3, 0], d = '';
    for (var i = 1; i < order.length; i++) {
      var a = pts[order[i - 1]], z = pts[order[i]]; if (!a || !z) continue;
      d += '<path d="M' + a[0] + ' ' + a[1] + ' Q' + (a[0] + z[0]) / 2 + ' ' + ((a[1] + z[1]) / 2 + 26 + (i % 2) * 10) + ' ' + z[0] + ' ' + z[1] + '" fill="none" stroke="#b3261e" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>';
    }
    svg.innerHTML = d;
  }

  /* ───── 세부: 서류철 ───── */
  var TABN = { note: '사건 개요', quiz: '증거물 풀이', room: '취조실', notebook: '오답 수사노트', rank: '계급 · 승진 심사' };
  function head() {
    var chips = (V.tab === 'note' || V.tab === 'quiz' || V.tab === 'room') && V.s !== 'wrong';
    var title = (V.tab === 'notebook' || V.tab === 'rank') ? TABN[V.tab] : (V.s === 'wrong' ? '오답 수사노트 · 재수사' : unitLabel(+V.s) + ' · ' + UNITS[+V.s - 1].title);
    return '<div class="crumb"><a href="index.html">← 수사 보드로</a></div><h2 class="ptitle">' + title + '</h2>' +
      '<div class="tabs">' + ['note', 'quiz', 'room', 'notebook', 'rank'].map(function (t) { return '<button type="button" class="tab' + (V.tab === t ? ' on' : '') + '" data-tab="' + t + '">' + TABN[t] + '</button>'; }).join('') + '</div>' +
      (chips ? '<div class="chips">' + SUBJECTS.map(function (s) { return '<button type="button" class="chip' + (+V.s === s.id ? ' on' : '') + '" data-s="' + s.id + '">' + unitLabel(s.id) + ' · ' + s.name + '</button>'; }).join('') + '</div>' : '');
  }
  function viewNote() {
    var s = SUBJECTS[+V.s - 1];
    return '<div class="surface panel brief"><b class="lead">사건 개요 · ' + s.name + '</b><p>' + UNITS[+V.s - 1].brief + '</p></div>' +
      s.topics.map(function (t, i) {
        return '<div class="surface panel topic"><h4>[증거 ' + String.fromCharCode(65 + i) + '] ' + t.t + '</h4><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>' +
          '<p class="sticky"><span class="hand">수사관 메모</span> ' + (MEMO[t.t] || '') + '</p></div>';
      }).join('') + '<div class="actions"><button type="button" class="btn" data-tab="quiz">증거물 풀러 가기 →</button></div>';
  }
  function viewQuiz() {
    if (!V.ss || V.key !== V.s) { V.key = V.s; V.ss = Core.session(V.s, QX); }
    var ss = V.ss, P = ss.pool;
    if (!P.length) return '<div class="surface panel"><p>기록된 오답이 없다. 아직 틀린 증거물이 없거나, 전부 해결했다는 뜻이다.</p></div>';
    if (ss.done()) {
      var pct = Math.round(ss.hits / P.length * 100), m = pct >= 80 ? 0 : (pct >= 60 ? 1 : 2);
      var msg = ['수사 종결. 현장 감식까지 완벽하다.', '합격선(평균 60점)은 넘겼다. 다만 방심은 금물.', '아직 보강 수사가 필요하다. 오답 수사노트를 펴라.'][m];
      return '<div class="surface panel sumbox"><div class="verdict ' + (m < 2 ? 'ok' : 'no') + '">' + ss.hits + ' / ' + P.length + '</div><p class="lead">' + pct + '점 · ' + msg + '</p>' +
        '<p class="small">※ 필기 합격 기준: 과목별 40점 이상 + 전체 평균 60점 이상</p><div class="actions"><button type="button" class="btn" data-restart>재수사</button><button type="button" class="btn alt" data-tab="notebook">오답 수사노트</button></div></div>';
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    return '<div class="progress"><i style="width:' + Math.round(ss.i / P.length * 100) + '%"></i></div><div class="surface panel qcard">' +
      '<div class="qhead"><b>증거물 ' + (ss.i + 1) + ' / ' + P.length + '</b><span>' + SUBJECTS[q.s - 1].name + ' · ' + q.topic + '</span></div><div class="q">' + q.q + '</div><div class="opts">' +
      q.o.map(function (o, i) { var c = ''; if (done) { if (i === q.a) c = ' right'; else if (i === ss.picked) c = ' wrong'; } return '<button type="button" class="opt' + c + '" data-opt="' + i + '"' + (done ? ' disabled' : '') + '><span>' + MARK[i] + '</span> ' + o + '</button>'; }).join('') + '</div>' +
      (done ? '<div class="verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? '해결!' : '오답') + '</div><div class="explain">' + (ok ? '' : '<b>오답 수사노트에 기록됨.</b> ') + q.e + '</div>' +
        '<div class="actions"><button type="button" class="btn" data-next>' + (ss.i + 1 >= P.length ? '결과 보기' : '다음 증거물 →') + '</button></div>' : '') + '</div>';
  }
  /* ── 지하 취조실: 실기형. 용의자의 질문에 진술조서를 직접 써서 답한다 ── */
  var SUSPECT = [
    { n: '"뒷문" 장 씨', job: '전직 서버 관리 대행업자', open: '서버? 난 점검만 했수다. 형사님이 서버를 알긴 아시나?', ok: ['…그걸 어떻게 알았지.', '흠, 제법이시네.'], no: ['하! 그것도 모르면서 날 잡겠다고?', '틀렸수다. 공부 더 하고 오시오.'], fold: '알았소, 알았어. root 계정 지운 거 내가 맞소. SetUID 뒷문도 내가 심었고.' },
    { n: '"홍수" 마 씨', job: '패킷 장사꾼', open: '나는 그냥 인사(SYN)를 좀 많이 했을 뿐인데?', ok: ['…로그를 제대로 봤군.', '거기까지 알면 변호사 불러야겠는데.'], no: ['패킷 구경도 못 해본 분이네.', '땡. 방화벽부터 다시 배우시죠.'], fold: '좋아, 봇넷 임대 장부를 넘기지. 새벽 3시 건은 우리 작품이야.' },
    { n: '"주입" 류 씨', job: '프리랜서 웹 개발자', open: '입력창에 글자 좀 쳤다고 범죄입니까?', ok: ['…그 코드, 보셨군요.', '검증 로직까지 아시네요.'], no: ['그건 아니죠. 코드 읽을 줄은 아세요?', '틀렸어요. 증거 불충분!'], fold: '회원 DB는 외장하드에 있습니다. 바인딩만 했어도 안 뚫렸을 겁니다.' },
    { n: '"암호" 백 교수', job: '해직된 수학 강사', open: '자네가 암호를 논하겠다고? 시험해 보지.', ok: ['호오, 정석이군.', '내 강의를 들은 적 있나?'], no: ['낙제일세.', '교과서를 다시 펴게.'], fold: '복호화 키는 내 만년필 속에 있네. 졌어, 학생.' },
    { n: '"서류" 오 실장', job: '감사 대비 컨설턴트', open: '서류상으론 아무 문제 없습니다, 수사관님.', ok: ['…그 조항까지 확인하셨습니까.', '음, 정확합니다.'], no: ['근거 조항이 틀렸는데요?', '그 정도론 기소 못 합니다.'], fold: '유출 사실을 숨긴 건 인정합니다. 통지 기한이 지난 것도요.' }
  ];
  function viewRoom() {
    var n = +V.s >= 1 ? +V.s : 1; V.s = String(n);
    if (!V.dr || V.dr.sid !== n) V.dr = Core.drill(n);
    var d = V.dr, x = SUSPECT[n - 1], need = 5;
    var meter = '<div class="progress"><i style="width:' + Math.min(100, Math.round(d.hits / need * 100)) + '%"></i></div><p class="small">자백 압박 ' + d.hits + ' / ' + need + '</p>';
    var head = '<div class="surface panel brief"><b class="lead">취조 대상: ' + x.n + '</b><p>' + x.job + '<br>“' + x.open + '”</p></div>' + meter;
    if (d.done()) return head + '<div class="surface panel sumbox"><div class="verdict ' + (d.hits >= need ? 'ok' : 'no') + '">' + (d.hits >= need ? '자백 확보' : '증거 불충분') + '</div><p class="lead">' + (d.hits >= need ? '“' + x.fold + '”' : '용의자가 귀가했다. 조서를 복습하고 다시 소환하라.') + '</p><div class="actions"><button type="button" class="btn" data-dagain>다시 소환</button></div></div>';
    var q = d.cur(), r = d.res;
    return head + '<div class="surface panel qcard"><div class="qhead"><b>진술조서 ' + (d.i + 1) + ' / ' + d.pool.length + '</b><span>' + (q.type === 'short' ? '단답' : '서술') + '</span></div><div class="q">' + q.q + '</div>' +
      '<form class="statement">' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="수사관의 답변" value="' + Core.esc(d.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="5" placeholder="수사관의 추궁을 문장으로 적으세요"' + (r ? ' readonly' : '') + '>' + Core.esc(d.text) + '</textarea>') +
      (r ? '' : '<button class="btn" type="submit">조서에 기록</button>') + '</form>' +
      (r ? '<div class="verdict ' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? '적중' : '빗나감') + '</div><p>“' + x[r.ok ? 'ok' : 'no'][d.i % 2] + '”</p><div class="explain">' + (q.type === 'short' ? '<b>정답: ' + q.ans[0] + '</b><br>' : '<b>핵심어 ' + r.hit + ' / ' + r.total + (r.miss.length ? ' · 빠진 것: ' + r.miss.join(', ') : '') + '</b><br>모범 조서: ') + q.e + '</div><div class="actions"><button type="button" class="btn" data-dnext>' + (d.i + 1 >= d.pool.length ? '취조 종료' : '다음 질문 →') + '</button></div>' : '') + '</div>';
  }
  function viewNotebook() {
    var W = Core.wrong();
    if (!W.length) return '<div class="surface panel"><p>기록된 오답이 없다. 아직 틀린 증거물이 없거나, 전부 해결했다는 뜻이다.</p></div>';
    var by = {}; W.forEach(function (q) { (by[q.s] = by[q.s] || []).push(q); });
    return '<div class="actions top"><button type="button" class="btn" data-wrong>미해결 ' + W.length + '건 재수사</button></div>' +
      Object.keys(by).map(function (k) {
        return '<h3 class="grp">' + unitLabel(+k) + ' · ' + SUBJECTS[k - 1].name + '</h3>' + by[k].map(function (q) {
          var v = Core.view(q, QX);
          return '<details class="surface panel nb"><summary>' + v.q + '</summary><p class="ans"><b>정답</b> ' + MARK[v.a] + ' ' + v.o[v.a] + '</p><p>' + v.e + '</p></details>';
        }).join('');
      }).join('');
  }
  function viewRank() {
    var rk = Core.rank(RANKS), all = Core.stats();
    return '<div class="surface panel rankbox"><div class="big">' + rk.name + '</div><p>' + rk.xp + ' XP · ' + (rk.next == null ? '최고 계급입니다' : "다음 계급 '" + rk.nextName + "'까지 " + (rk.next - rk.xp) + ' XP') + '</p>' +
      '<div class="progress"><i style="width:' + rk.pct + '%"></i></div><ol class="ladder">' + RANKS.map(function (n, i) { return '<li class="' + (i === rk.idx ? 'cur' : (i < rk.idx ? 'done' : '')) + '"><b>' + n + '</b><span>' + rk.steps[i] + ' XP~</span></li>'; }).join('') + '</ol></div>' +
      '<div class="surface panel"><h4>사건별 진도 · 정답률</h4><div class="bars">' + SUBJECTS.map(function (s) { var t = Core.stats(s.id); return '<div class="barrow"><span>' + unitLabel(s.id) + ' ' + s.name + '</span><div class="bar"><i style="width:' + (t.pct || 0) + '%"></i></div><em>' + t.tried + '/' + t.total + ' · ' + (t.pct == null ? '-' : t.pct + '%') + '</em></div>'; }).join('') + '</div>' +
      '<p class="small">푼 증거물 ' + all.tried + ' / ' + all.total + ' · 현재 해결 ' + all.right + '건 (1건 = 10 XP)</p></div>' +
      '<div class="actions"><button type="button" class="btn alt" data-reset>수사 기록 초기화</button></div>';
  }
  function render() {
    var body = { note: viewNote, quiz: viewQuiz, room: viewRoom, notebook: viewNotebook, rank: viewRank }[V.tab]();
    root.innerHTML = top(V.tab) + '<main class="wrap narrow">' + head() + '<div>' + body + '</div></main><footer class="foot">※ 본 사이트의 사건·인물·IP는 학습용 가상 설정입니다 ※</footer>';
    try { history.replaceState(null, '', 'study.html?t=' + V.tab + '&s=' + V.s); } catch (e) {}
  }
  function study(r) {
    root = r;
    var t = Core.params.get('t'); V.tab = ['note', 'quiz', 'room', 'notebook', 'rank'].indexOf(t) >= 0 ? t : 'note';
    var s = Core.params.get('s'); V.s = (s === 'wrong' || (+s >= 1 && +s <= 5)) ? s : '1';
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tab) { V.tab = b.dataset.tab; if (V.s === 'wrong' && V.tab === 'note') V.s = '1'; render(); window.scrollTo(0, 0); }
      else if (b.dataset.s) { V.s = b.dataset.s; V.ss = null; V.dr = null; render(); }
      else if (b.hasAttribute('data-dnext')) { V.dr.next(); render(); }
      else if (b.hasAttribute('data-dagain')) { V.dr = null; render(); }
      else if (b.dataset.opt != null) { V.ss.answer(+b.dataset.opt); render(); }
      else if (b.hasAttribute('data-next')) { V.ss.next(); render(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-restart')) { V.ss = null; render(); }
      else if (b.hasAttribute('data-wrong')) { V.tab = 'quiz'; V.s = 'wrong'; V.ss = null; render(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-reset')) { if (confirm('수사 기록을 모두 지울까요? (되돌릴 수 없어요)')) { Core.reset(); render(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (V.dr) V.dr.check(e.target.elements.ans.value, function () { render(); }); });
    render();
  }
  Concepts.cyber = { home: home, study: study };
})();
