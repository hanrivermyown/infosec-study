/* concepts/worksheet.js — 90년대 학습지: 인쇄된 종이 한 장. 연필로 표시하고, 마지막에 빨간 펜으로 한 번에 채점.
   이 컨셉이 직접 쓴 것: 빈칸 핵심정리, 선생님 말투의 문제·해설, 오답노트·스티커판 */
(function () {
  var RANKS = ['씨앗반', '새싹반', '꽃봉오리반', '꽃반', '열매반'];
  var GLYPH = ['씨', '새', '봉', '꽃', '열'];
  var COLORS = ['#a98467', '#7cb518', '#f48fb1', '#ff7043', '#d32f2f'];
  var TITLES = ['컴퓨터를 지키는 기본 규칙', '네트워크 길목 지키기', '웹사이트 안전하게 만들기', '비밀 편지와 서명', '규칙과 계획 세우기'];
  var INTRO = [
    '1단원은 컴퓨터 속 열쇠와 장부 이야기예요. 누가 어디까지 들어올 수 있는지, 누가 다녀갔는지를 배워요.',
    '2단원은 데이터가 다니는 길을 배워요. 나쁜 친구들이 길을 막거나 속이는 방법과, 우리가 길목을 지키는 방법을 알아봐요.',
    '3단원은 웹 입력창 이야기예요. 입력칸에 이상한 글자를 넣으면 어떤 일이 생기는지 알아보고, 막는 법을 배워요.',
    '4단원은 암호와 서명이에요. 비밀 편지를 안전하게 보내는 법과, 내가 보낸 게 맞다고 증명하는 법을 배워요.',
    '5단원은 보안의 약속이에요. 위험을 따져 보고, 문제가 생겨도 다시 일어서는 계획과 개인정보 규칙을 배워요.'
  ];
  /* 핵심 정리: {{빈칸}} 은 눌러서 정답을 확인 */
  var FILL = {
    '리눅스 계정과 권한': '패스워드 해시는 /etc/{{shadow}} 파일에 저장되고, root만 읽을 수 있어요.',
    '로그 관리': '로그인 실패 기록은 {{btmp}} 파일이고 lastb 명령으로 봐요.',
    '윈도우 보안': '윈도우 로컬 계정의 패스워드 해시는 {{SAM}} 파일에 있어요.',
    '악성코드': '스스로 퍼지는 악성코드는 {{웜}}, 정상 프로그램인 척하는 건 트로이 목마예요.',
    'TCP/IP와 포트스캔': 'TCP 연결은 SYN → SYN/ACK → {{ACK}} 순서로 맺어요.',
    'DoS / DDoS 공격': 'SYN만 잔뜩 보내 대기 줄을 가득 채우는 공격은 {{SYN Flood}}예요.',
    '스푸핑과 스니핑': '위조 ARP 응답으로 ARP 캐시를 속이는 공격은 ARP {{Spoofing}}이에요.',
    '보안 장비와 VPN': 'IPSec에서 암호화까지 해 주는 건 AH가 아니라 {{ESP}}예요.',
    '웹 취약점': 'SQL Injection은 {{Prepared Statement}}로 막아요.',
    '세션과 쿠키': '자바스크립트가 쿠키를 못 읽게 하는 속성은 {{HttpOnly}}예요.',
    '시큐어 코딩과 메모리 취약점': 'strcpy 대신 길이를 검사하는 {{strncpy}} 같은 함수를 써요.',
    'OWASP Top 10': 'OWASP Top 10(2021)의 1위는 {{접근통제}} 실패예요.',
    '보안 3요소': '기밀성, 무결성, {{가용성}}을 보안의 3요소라고 해요.',
    '암호 알고리즘': 'AES의 블록 크기는 {{128}}비트예요.',
    'PKI와 전자서명': '전자서명은 보내는 사람의 {{개인키}}로 만들어요.',
    '접근통제 모델': '보안등급(레이블)으로 강제로 통제하는 모델은 {{MAC}}이에요.',
    '관리체계와 ISMS-P': 'ISMS-P 인증기준은 관리체계, 보호대책, {{개인정보 처리 단계}} 3영역이에요.',
    '위험관리': '위험 처리 4가지는 수용, 감소, 회피, {{전가}}예요.',
    'BCP / DRP': '복구가 가장 빠른 사이트는 {{미러}} 사이트예요.',
    '개인정보 관련 법규': '유출 통지 기한은 원칙적으로 {{72시간}} 이내예요.'
  };
  var QX = {
    's1-01': ['리눅스에서 비밀번호를 암호처럼 바꾼 값(해시)을 보관하는 파일은 무엇일까요?', '선생님 말씀: passwd는 누구나 볼 수 있어서 해시를 shadow 파일로 옮겨 놓았어요. shadow는 root 선생님만 열 수 있답니다.'],
    's1-02': ['파일에 755 라고 적혀 있어요. 이 숫자는 무슨 뜻일까요?', '선생님 말씀: 7은 주인(rwx), 5는 그룹(r-x), 5는 나머지(r-x). 쓰는 건 주인만 할 수 있어요.'],
    's1-03': ['umask가 022일 때, 새로 만든 파일의 기본 권한은 몇일까요?', '선생님 말씀: 파일은 666에서 022에 적힌 권한을 꺼요. 그래서 644! 폴더(디렉터리)는 755예요. 뺄셈이 아니랍니다.'],
    's1-04': ['로그인에 실패한 기록을 담는 파일은 무엇일까요? (lastb 명령으로 볼 수 있어요)', '선생님 말씀: btmp예요. b는 bad(나쁜)의 b! utmp=지금, wtmp=옛날, lastlog=마지막으로 접속한 때.'],
    's1-05': ['SetUID가 켜진 프로그램을 우리 반 친구가 실행하면, 누구의 권한으로 돌아갈까요?', '선생님 말씀: 프로그램 주인의 권한이에요. 주인이 root라면 아주 힘이 세서 꼭 점검해야 해요.'],
    's1-06': ['윈도우에서 로컬 계정의 비밀번호 해시를 담고 있는 파일은 무엇일까요?', '선생님 말씀: SAM 파일이에요. Security Account Manager의 줄임말이랍니다.'],
    's1-07': ['착한 프로그램인 척하지만 나쁜 기능을 숨긴 악성코드, 그런데 스스로 퍼지지는 않아요. 무엇일까요?', '선생님 말씀: 트로이 목마예요. 몰래 퍼지는 건 웜, 파일에 붙어 퍼지는 건 바이러스랍니다.'],
    's2-01': ['SYN 신호만 잔뜩 보내고 ACK는 보내지 않아 서버를 먹통으로 만드는 공격은 무엇일까요?', '선생님 말씀: SYN Flood예요. 서버가 답장을 기다리느라 줄이 꽉 차서 다른 친구가 못 들어와요.'],
    's2-02': ['가짜 ARP 응답으로 친구들의 주소록(ARP 캐시)을 속이는 공격은 무엇일까요?', '선생님 말씀: ARP Spoofing이에요. 편지를 중간에서 몰래 가로채는 방법이에요.'],
    's2-03': ['보내는 사람을 피해자로 속여서 모두에게 ping을 외치게 만드는 공격은 무엇일까요?', '선생님 말씀: Smurf예요. 메아리처럼 답이 피해자에게 한꺼번에 몰려요.'],
    's2-04': ['Xmas 스캔은 TCP 깃발(플래그)을 한꺼번에 켜요. 어떤 조합일까요?', '선생님 말씀: FIN + PSH + URG! 트리에 전구가 줄줄이 켜진 모양이라 Xmas예요.'],
    's2-05': ['IPSec 친구들 중 내용을 비밀로(암호화) 만들어 주는 것은 누구일까요?', '선생님 말씀: ESP예요. AH는 "누가 보냈는지"와 "안 바뀌었는지"만 확인해 줘요.'],
    's2-06': ['이미 알려진 나쁜 행동의 모양(시그니처)을 외워 두었다가 찾아내는 침입탐지 방식은?', '선생님 말씀: 오용(Misuse) 탐지예요. 처음 보는 새 공격은 놓칠 수 있어요.'],
    's2-07': ['Land 공격에서 보내는 패킷은 어떤 모양일까요?', '선생님 말씀: 보내는 곳과 받는 곳의 주소·포트가 똑같아요. 자기 자신과 계속 이야기하게 만든답니다.'],
    's3-01': ['SQL Injection을 가장 확실하게 막는 방법은 무엇일까요?', '선생님 말씀: Prepared Statement! 명령문과 입력값을 따로 두면 입력이 명령으로 둔갑하지 못해요.'],
    's3-02': ['게시판에 몰래 올린 스크립트가 다른 친구 화면에서 실행되는 취약점은 무엇일까요?', '선생님 말씀: XSS예요. 화면에 내보낼 때 특수문자를 바꿔 주면(인코딩) 막을 수 있어요.'],
    's3-03': ['로그인한 친구가 모르는 사이 나쁜 요청을 보내게 되는 CSRF, 막는 방법은 무엇일까요?', '선생님 말씀: 요청마다 비밀 번호표(CSRF 토큰)를 확인하면 가짜 요청은 번호표가 없어서 돌려보내져요.'],
    's3-04': ['쿠키에 HttpOnly를 붙이면 어떤 일이 생길까요?', '선생님 말씀: 자바스크립트가 쿠키를 읽을 수 없어요. HTTPS에서만 보내는 건 Secure, 다른 사이트에서 막는 건 SameSite예요.'],
    's3-05': ['버퍼 오버플로우를 막는 방법이 "아닌" 것은 무엇일까요?', '선생님 말씀: strcpy는 길이를 확인하지 않아서 위험해요. 스택 카나리, ASLR, DEP는 모두 막는 방법이에요.'],
    's3-06': ['주소창에 ../ 를 잔뜩 넣어 위쪽 폴더의 파일을 몰래 보는 공격은 무엇일까요?', '선생님 말씀: 경로 조작(Path Traversal)이에요. 파일 이름을 꼼꼼히 검사해야 해요.'],
    's3-07': ['OWASP Top 10 (2021년판)에서 1등을 차지한 항목은 무엇일까요?', '선생님 말씀: 접근통제 실패예요. 2등은 암호화 실패, 3등이 인젝션! 연도가 바뀌면 순위도 바뀐답니다.'],
    's4-01': ['다음 중 대칭키 암호가 아닌 것은 무엇일까요?', '선생님 말씀: RSA는 열쇠가 두 개인 공개키 방식이에요. AES, SEED, ARIA는 열쇠 하나로 잠그고 여는 대칭키예요.'],
    's4-02': ['AES는 데이터를 몇 비트씩 묶어서 암호화할까요?', '선생님 말씀: 128비트씩이에요. 열쇠(키)의 길이는 128, 192, 256 중에서 골라요.'],
    's4-03': ['전자서명은 누구의 어떤 열쇠로 만들까요?', '선생님 말씀: 보내는 사람의 개인키로 만들고, 받는 사람은 공개키로 확인해요. 그래서 "내가 안 보냈어요"라고 말할 수 없답니다.'],
    's4-04': ['RSA가 안전한 이유는 무엇이 어렵기 때문일까요?', '선생님 말씀: 아주 큰 수를 소수들의 곱으로 나누는 소인수분해가 어려워서예요.'],
    's4-05': ['Bell-LaPadula 모델의 설명으로 알맞은 것을 골라 보세요.', '선생님 말씀: 비밀을 지키는 모델이에요. 위 등급은 읽지 못하고(No Read Up), 아래로 쓰지도 못해요(No Write Down).'],
    's4-06': ['SHA-256이 만들어 내는 해시의 길이는 몇 비트일까요?', '선생님 말씀: 이름 속에 답이 있어요. 256비트!'],
    's4-07': ['Diffie-Hellman 방식은 어디에 쓰일까요?', '선생님 말씀: 비밀 열쇠를 안전하게 나누어 갖는 키 교환에 써요. 상대가 진짜인지는 확인해 주지 못해요.'],
    's5-01': ['보험에 가입해서 피해 비용을 보험회사에 넘기는 것은 위험 처리 방법 중 무엇일까요?', '선생님 말씀: 위험 전가예요. 수용, 감소, 회피, 전가 네 가지를 기억하세요.'],
    's5-02': ['정성적인 위험 분석 방법은 무엇일까요?', '선생님 말씀: 델파이법이에요. 전문가들의 의견을 모아서 판단하는 방법이에요.'],
    's5-03': ['재해가 났을 때 가장 빨리 복구할 수 있는 사이트는 무엇일까요?', '선생님 말씀: 미러 사이트예요. 미러 > 핫 > 웜 > 콜드 순서로 빠르고, 비용도 그만큼 커요.'],
    's5-04': ['자산 1,000만 원, 노출계수 0.5, 연간 발생횟수 2일 때 연간 예상 손실액(ALE)은 얼마일까요?', '선생님 말씀: SLE = 1,000×0.5 = 500만 원, ALE = 500×2 = 1,000만 원이에요.'],
    's5-05': ['ISMS-P 인증기준에 들어 있지 않은 것은 무엇일까요?', '선생님 말씀: 관리체계, 보호대책, 개인정보 처리 단계별 요구사항 세 가지가 있어요.'],
    's5-06': ['재해 복구 계획을 세울 때 가장 먼저 중요한 업무와 복구 순서를 정하는 것은 무엇일까요?', '선생님 말씀: BIA(업무영향분석)예요. RTO와 RPO도 여기서 함께 정해요.'],
    's5-07': ['개인정보가 유출되었을 때, 정보주체에게 원칙적으로 언제까지 알려야 할까요?', '선생님 말씀: 시행령 기준으로 72시간 이내예요. 법은 바뀔 수 있으니 시험 전에 새로 확인하세요!']
  };

  var V = { tab: 'unit', s: '1', picks: {}, graded: false, pool: null, poolKey: null };
  var MK = ['①', '②', '③', '④'], root;

  function chrome(inner, active) {
    var marks = [1, 2, 3, 4, 5].map(function (n) { return '<a class="mk' + (active === 'u' + n ? ' on' : '') + '" href="study.html?s=' + n + '" style="--c:' + ['#ef5350', '#ffa726', '#66bb6a', '#42a5f5', '#ab47bc'][n - 1] + '">' + n + '단원</a>'; }).join('') +
      '<a class="mk' + (active === 'bk' ? ' on' : '') + '" href="study.html?t=back" style="--c:#26a69a">뒷면</a>' +
      '<a class="mk' + (active === 'nb' ? ' on' : '') + '" href="study.html?t=notebook" style="--c:#8d6e63">오답노트</a>' +
      '<a class="mk' + (active === 'st' ? ' on' : '') + '" href="study.html?t=rank" style="--c:#ffd43b">스티커</a>';
    return '<div class="desk"><div class="bar"><a class="home" href="index.html"><span class="ball">학습지</span> 참 잘했어요 학습지</a><button type="button" class="swb" onclick="Core.openPicker()">컨셉 변경</button></div>' +
      '<div class="stage"><nav class="marks">' + marks + '</nav><div class="sheet">' + inner + '</div></div></div>';
  }
  function blanks(t) { return t.replace(/\{\{(.+?)\}\}/g, '<button type="button" class="blank" data-ans="$1">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</button>'); }

  /* ── 메인: 목차 한 장 ── */
  function home(r) {
    root = r;
    var rk = Core.rank(RANKS), st = Core.streak();
    var rows = SUBJECTS.map(function (s) {
      var t = Core.stats(s.id), face = t.tried === 0 ? '·' : (t.pct >= 80 ? '☺' : (t.pct >= 50 ? '◔' : '☹'));
      return '<tr onclick="location.href=\'study.html?s=' + s.id + '\'"><td class="n">' + s.id + '단원</td><td><b>' + TITLES[s.id - 1] + '</b><br><small>' + s.name + '</small></td>' +
        '<td class="p">' + (t.tried ? t.right + ' / ' + t.total : '시작 전') + '</td><td class="f">' + face + '</td></tr>';
    }).join('');
    var stickers = RANKS.map(function (n, i) { return '<span class="stk' + (i <= rk.idx ? '' : ' lock') + '" style="--c:' + COLORS[i] + '" title="' + n + '">' + GLYPH[i] + '</span>'; }).join('');
    r.innerHTML = '<div class="desk"><div class="bar"><span class="home"><span class="ball">학습지</span> 참 잘했어요 학습지</span><button type="button" class="swb" onclick="Core.openPicker()">컨셉 변경</button></div>' +
      '<div class="stage"><div class="sheet cover"><div class="sh-no">정보보안기사 · 이번 주 숙제</div>' +
      '<h1>정보보안기사<br><em>한 권으로 끝!</em></h1>' +
      '<div class="who">이름 <span class="line">신입 친구</span> &nbsp; 반 <span class="line">' + rk.name + '</span> &nbsp; <span class="line">' + st + '일째 숙제 중</span></div>' +
      '<table class="toc"><thead><tr><th>단원</th><th>배울 내용</th><th>맞힌 문제</th><th>선생님</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="note hand">오늘의 선생님 메모 — 단원마다 "핵심 정리 → 문제 → 채점" 순서로 풀어 보세요. 틀린 문제는 오답노트에 자동으로 옮겨 적혀요. 화이팅!</div>' +
      '<div class="stk-row"><span class="stk-t">내 스티커</span>' + stickers + '</div>' +
      '<div class="cta"><a class="go" href="study.html?s=1">숙제 시작하기 ✎</a><a class="go alt" href="study.html?t=back">뒷면 주관식</a><a class="go alt" href="study.html?t=notebook">오답노트 펴기</a></div></div></div></div>';
  }

  /* ── 세부: 단원 시험지 ── */
  function pool() {
    if (V.pool && V.poolKey === V.s) return V.pool;
    V.poolKey = V.s; V.picks = {}; V.graded = false;
    V.pool = Core.shuffled(V.s === 'wrong' ? Core.wrong() : QB.filter(function (q) { return q.s === +V.s; })).map(Core.shuffleOptions);
    return V.pool;
  }
  function unitSheet() {
    var P = pool(), n = +V.s, isW = V.s === 'wrong';
    var h = '<div class="sh-no">' + (isW ? '오답 다시 풀기' : n + '단원') + '</div><h1>' + (isW ? '틀린 문제 다시 도전!' : TITLES[n - 1]) + '</h1>';
    if (!isW) {
      var s = SUBJECTS[n - 1];
      h += '<p class="lead">' + INTRO[n - 1] + '</p><section class="part"><h2><i>1</i> 핵심 정리 <small>빈칸을 누르면 정답이 보여요</small></h2>';
      s.topics.forEach(function (t) { h += '<div class="topic"><h3>' + t.t + '</h3><ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul><p class="fill">✎ ' + blanks(FILL[t.t] || '') + '</p></div>'; });
      h += '</section>';
    }
    if (!P.length) return h + '<p class="empty">풀 문제가 없어요. 오답노트가 깨끗하거나, 아직 안 풀었어요.</p>';
    h += '<section class="part"><h2><i>' + (isW ? '1' : '2') + '</i> 문제 풀기 <small>연필로 답을 고르고, 다 풀면 맨 아래에서 채점해요</small></h2>';
    var hits = 0;
    P.forEach(function (q0, qi) {
      var q = Core.view(q0, QX), pick = V.picks[q.id], g = V.graded, ok = g && pick === q.a;
      if (ok) hits++;
      h += '<div class="qn' + (g ? (ok ? ' ok' : ' no') : '') + '"><div class="qt"><span class="num">' + (qi + 1) + '</span>' + q.q + (g ? '<span class="mark">' + (ok ? '◯' : '╱') + '</span>' : '') + '</div><div class="bubs">' +
        q.o.map(function (o, i) {
          var c = pick === i ? ' pen' : ''; if (g && i === q.a) c += ' ans'; if (g && pick === i && i !== q.a) c += ' xx';
          return '<button type="button" class="bub' + c + '" data-q="' + q.id + '" data-o="' + i + '"' + (g ? ' disabled' : '') + '><span>' + MK[i] + '</span> ' + o + '</button>';
        }).join('') + '</div>' + (g ? '<div class="teach hand">' + (pick == null ? '아직 안 풀었어요! ' : '') + q.e + '</div>' : '') + '</div>';
    });
    h += '</section>';
    if (!V.graded) h += '<div class="gradebar"><button type="button" class="go" data-grade>빨간 펜으로 채점하기 ✎</button></div>';
    else {
      var pct = Math.round(hits / P.length * 100), cm = pct >= 80 ? '참 잘했어요' : (pct >= 60 ? '잘했어요' : '노력해요');
      h += '<div class="result"><div class="score">' + pct + '<small>점</small></div><div class="seal">' + cm + '</div><p>' + hits + ' / ' + P.length + ' 맞혔어요.<br>' +
        (pct >= 80 ? '전부 동그라미! 선생님이 별 다섯 개 드릴게요.' : pct >= 60 ? '합격선은 넘었어요. 틀린 문제만 한 번 더 볼까요?' : '조금 아쉬워요. 오답노트를 보고 다시 도전해 봐요.') + '</p>' +
        '<p class="small">※ 필기 합격: 과목별 40점 이상 + 전체 평균 60점 이상</p><div class="cta"><button type="button" class="go" data-redo>다시 풀기</button><a class="go alt" href="study.html?t=notebook">오답노트</a></div></div>';
    }
    return h;
  }

  function notebookSheet() {
    var W = Core.wrong(), h = '<div class="sh-no">오답노트</div><h1>틀린 문제 모음</h1><div class="rings"></div>';
    if (!W.length) return h + '<p class="empty">오답노트가 깨끗해요. 아직 안 틀렸거나, 아직 안 풀었어요.</p>';
    W.forEach(function (q0, i) {
      var q = Core.view(q0, QX);
      h += '<div class="nbp"><div class="nbt"><span class="num">' + (i + 1) + '</span>' + q.q + '</div><div class="hand ans">정답 ' + MK[q.a] + ' ' + q.o[q.a] + '</div><div class="hand">' + q.e + '</div></div>';
    });
    return h + '<div class="cta"><button type="button" class="go" data-wrong>' + W.length + '문제 다시 풀기</button></div>';
  }
  function stickerSheet() {
    var rk = Core.rank(RANKS), all = Core.stats();
    var h = '<div class="sh-no">스티커판</div><h1>나의 급수: ' + rk.name + '</h1><p class="lead">' + rk.xp + '점 모았어요. ' + (rk.next == null ? '모든 스티커를 모았어요!' : '다음 스티커 "' + rk.nextName + '"까지 ' + (rk.next - rk.xp) + '점!') + '</p>' +
      '<div class="pbar"><i style="width:' + rk.pct + '%"></i></div><div class="stk-big">' +
      RANKS.map(function (n, i) { return '<div class="sb' + (i <= rk.idx ? '' : ' lock') + '"><span class="stk" style="--c:' + COLORS[i] + '">' + GLYPH[i] + '</span><b>' + n + '</b><small>' + rk.steps[i] + '점~</small></div>'; }).join('') + '</div>' +
      '<h2 class="sub">단원별 정답률</h2>' + SUBJECTS.map(function (s) { var t = Core.stats(s.id); return '<div class="rowb"><span>' + s.id + '단원 ' + TITLES[s.id - 1] + '</span><div class="pbar sm"><i style="width:' + (t.pct || 0) + '%"></i></div><em>' + (t.pct == null ? '-' : t.pct + '%') + '</em></div>'; }).join('') +
      '<p class="small">푼 문제 ' + all.tried + ' / ' + all.total + ' · 정답 1개 = 10점</p><div class="cta"><button type="button" class="go alt" data-reset>기록 지우기</button></div>';
    return h;
  }

  /* ── 뒷면: 실기형. 한 장에 8문항을 연필로 쓰고 한 번에 채점 ── */
  var BACK = [
    { t: '컴퓨터 지킴이 일기', p: '민지는 학교 컴퓨터실 당번이 되었어요. 당번 일지를 쓰며 아래 빈칸을 채워 주세요.' },
    { t: '길동이의 택배 심부름', p: '데이터는 택배처럼 길을 다녀요. 길동이가 만난 문제들을 해결해 주세요.' },
    { t: '우리 반 홈페이지 고치기', p: '반 홈페이지에 장난꾸러기가 다녀갔어요. 무엇을 알아야 막을 수 있을까요?' },
    { t: '비밀 편지 교환의 날', p: '친구와 비밀 편지를 주고받기로 했어요. 안전하게 보내려면?' },
    { t: '학급 회의: 만약에 대비하기', p: '불이 나거나 자료를 잃어버리면? 학급 회의에서 정할 것들이에요.' }
  ];
  var B = { s: 1, ans: {}, res: null };
  function backSheet() {
    var n = B.s, P = PB.filter(function (p) { return p.s === n; }), got = 0;
    var h = '<div class="sh-no">' + n + '단원 뒷면</div><h1>' + BACK[n - 1].t + '</h1><p class="lead">' + BACK[n - 1].p + '</p><div class="pick">' +
      [1, 2, 3, 4, 5].map(function (i) { return '<button type="button" class="pk1' + (i === n ? ' on' : '') + '" data-back="' + i + '">' + i + '단원</button>'; }).join('') + '</div><form>';
    P.forEach(function (q, i) {
      var r = B.res && B.res[q.id], v = Core.esc(B.ans[q.id] || '');
      if (r && r.ok) got++;
      h += '<div class="wq"><div class="qt"><span class="num">' + (i + 1) + '</span>' + (q.type === 'essay' ? '<b class="tagl">서술</b> ' : '') + q.q + (r ? '<span class="mark">' + (r.ok ? '◯' : '╱') + '</span>' : '') + '</div>' +
        (q.type === 'short' ? '<input class="pencil" name="' + q.id + '" autocomplete="off" value="' + v + '"' + (B.res ? ' readonly' : '') + '>' : '<textarea class="pencil" name="' + q.id + '" rows="3"' + (B.res ? ' readonly' : '') + '>' + v + '</textarea>') +
        (r ? '<div class="teach hand">' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '낱말 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠진 낱말: ' + r.miss.join(', ') + ')' : '') + ' · 모범답안: ') + q.e + '</div>' : '') + '</div>';
    });
    h += B.res ? '<div class="result"><div class="score">' + got + '<small>/' + P.length + '</small></div><div class="seal">' + (got >= 7 ? '참 잘했어요' : got >= 5 ? '잘했어요' : '노력해요') + '</div></div><div class="cta"><button type="button" class="go" data-erase>지우개로 지우고 다시</button></div>'
      : '<div class="gradebar"><button type="submit" class="go">다 썼어요! 채점해 주세요 ✎</button></div>';
    return h + '</form>';
  }
  function gradeBack(form) {
    var res = {}, todo = [], texts = {};
    PB.filter(function (p) { return p.s === B.s; }).forEach(function (q) {
      var t = form.elements[q.id].value; B.ans[q.id] = texts[q.id] = t;
      if (t.trim()) todo.push(q); else res[q.id] = { ok: false, hit: 0, total: q.keys ? q.keys.length : 1, miss: [] };
    });
    if (!todo.length) return alert('한 문제라도 써 주세요!');
    var graded = [];
    (function step(k) {
      if (k === todo.length) {
        graded.forEach(function (q) { Core.record(q.id, res[q.id].partial ? 'p' : res[q.id].ok, { text: texts[q.id] }); });
        B.res = res; render(); window.scrollTo(0, 0); return;
      }
      var q = todo[k];
      Core.judge(q, texts[q.id], function (r) { res[q.id] = r; graded.push(q); step(k + 1); });
    })(0);
  }

  function render() {
    var inner, act;
    if (V.tab === 'back') { inner = backSheet(); act = 'bk'; }
    else if (V.tab === 'notebook') { inner = notebookSheet(); act = 'nb'; }
    else if (V.tab === 'rank') { inner = stickerSheet(); act = 'st'; }
    else { inner = unitSheet(); act = V.s === 'wrong' ? 'nb' : 'u' + V.s; }
    root.innerHTML = chrome(inner, act);
  }
  function study(r) {
    root = r;
    var t = Core.params.get('t'), s = Core.params.get('s');
    V.tab = (t === 'notebook' || t === 'rank' || t === 'back') ? t : 'unit';
    V.s = (+s >= 1 && +s <= 5) ? s : '1';
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('blank')) { b.textContent = b.dataset.ans; b.classList.add('shown'); }
      else if (b.dataset.back) { B.s = +b.dataset.back; B.ans = {}; B.res = null; render(); }
      else if (b.hasAttribute('data-erase')) { B.ans = {}; B.res = null; render(); window.scrollTo(0, 0); }
      else if (b.dataset.q) { V.picks[b.dataset.q] = +b.dataset.o; var y = window.scrollY; render(); window.scrollTo(0, y); }
      else if (b.hasAttribute('data-grade')) {
        var P = pool(), left = P.filter(function (q) { return V.picks[q.id] == null; }).length;
        if (left && !confirm('안 푼 문제가 ' + left + '개 있어요. 그대로 채점할까요?')) return;
        P.forEach(function (q) { if (V.picks[q.id] != null) Core.record(q.id, V.picks[q.id] === q.a); });
        V.graded = true; render();
      }
      else if (b.hasAttribute('data-redo')) { V.pool = null; V.picks = {}; V.graded = false; render(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-wrong')) { V.tab = 'unit'; V.s = 'wrong'; V.pool = null; render(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요? (되돌릴 수 없어요)')) { Core.reset(); render(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); gradeBack(e.target); });
    render();
  }
  Concepts.worksheet = { home: home, study: study };
})();
