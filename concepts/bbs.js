/* concepts/bbs.js — 90년대 PC통신 BBS: 한 화면짜리 터미널. 번호/명령어를 직접 입력해서 이동하고 답한다.
   이 컨셉이 직접 쓴 것: 게시글(개념) + 답글, 질문 게시글(문제) + 답글(해설) */
(function () {
  var RANKS = ['새내기', '회원', '정회원', '우수회원', '운영진'];
  var BOARDS = ['시스템 보안 게시판', '네트워크 보안 게시판', '애플리케이션 보안 게시판', '정보보안 일반 게시판', '관리 및 법규 게시판'];
  var DESC = ['계정·권한·로그·악성코드', '프로토콜·공격 기법·보안 장비', '웹 취약점·시큐어 코딩', '암호·인증·접근통제', '위험관리·BCP·법규'];
  /* 개념 = 게시글: [작성자, 제목, 답글] */
  var POST = {
    '리눅스 계정과 권한': ['root_kim', '[정리] 유닉스 계정/권한 한방에 정리합니다', '초보123: 755가 왜 그렇게 되는지 이제야 이해했어요!'],
    '로그 관리': ['logmaster', '[팁] 로그 파일 4형제 외우는 법', 'lastb의 b는 bad(실패)라고 외우면 안 잊어요.'],
    '윈도우 보안': ['win_guru', '[강좌] 윈도우 서버 보안 기초', 'SAM은 Security Account Manager. 이름 그대로입니다.'],
    '악성코드': ['vaccine99', '[필독] 바이러스·웜·트로이 구분하기', '웜은 혼자 돌아다니고, 바이러스는 파일에 붙어요.'],
    'TCP/IP와 포트스캔': ['pk_net', '[강좌] 3-way와 포트스캔', 'Xmas는 플래그 3개(F,P,U)가 켜진 거예요.'],
    'DoS / DDoS 공격': ['ddos_cop', '[분석] 유명 DoS 공격 이름별 정리', 'Land=자기자신, Smurf=증폭, Teardrop=조각.'],
    '스푸핑과 스니핑': ['sniffer_x', '[주의] 공유기 밑에서 이런 일이', 'HTTPS를 쓰면 엿들어도 소용없어요.'],
    '보안 장비와 VPN': ['fw_admin', '[장비] 방화벽/IDS/IPS 뭐가 다른가요', 'IDS는 알려주기, IPS는 막아주기.'],
    '웹 취약점': ['webhack', '[질문답변] 게시판 해킹 어떻게 막나요', '입력은 믿지 말고 항상 검증!'],
    '세션과 쿠키': ['cookie_mon', '[강좌] 쿠키 속성 3총사', 'HttpOnly·Secure·SameSite = 스크립트·HTTPS·교차사이트.'],
    '시큐어 코딩과 메모리 취약점': ['c_lover', '[코딩] strcpy 쓰지 맙시다', '카나리는 탄광 속 새처럼 먼저 죽어서 알려주는 값이에요.'],
    'OWASP Top 10': ['owasp_fan', '[자료] OWASP Top10 2021', '1위가 인젝션에서 접근통제 실패로 바뀌었어요!'],
    '보안 3요소': ['sysop', '[기초] 보안의 3대 원칙', 'CIA는 미국 기관이 아니라 기밀성·무결성·가용성!'],
    '암호 알고리즘': ['crypto_bae', '[정리] 대칭/공개키/해시 비교표', 'AES는 블록 128, 키는 128/192/256.'],
    'PKI와 전자서명': ['sign_me', '[질문] 전자서명은 누구 키로?', '서명은 내 개인키, 검증은 내 공개키.'],
    '접근통제 모델': ['dac_mac', '[토론] DAC vs MAC vs RBAC', '군대는 MAC, 회사는 RBAC가 흔해요.'],
    '관리체계와 ISMS-P': ['audit_lee', '[후기] ISMS-P 심사 받아본 썰', '3영역만 기억하면 반은 먹고 들어가요.'],
    '위험관리': ['risk_man', '[계산] ALE 문제 푸는 법', 'SLE × ARO. 곱셈 두 번이면 끝.'],
    'BCP / DRP': ['dr_site', '[정리] 복구 사이트 4종', '미러는 쌍둥이, 핫은 대기조, 웜은 반쯤, 콜드는 빈 방.'],
    '개인정보 관련 법규': ['law_park', '[공지] 개인정보 관련 법령 참고', '법은 바뀝니다. 시험 전에 최신본 확인!']
  };
  /* 문제 = 질문 게시글, 해설 = 답글 */
  var QX = {
    's1-01': ['[질문] 리눅스 서버 관리 처음 해요ㅠㅠ 사용자 패스워드 해시값은 어느 파일에 저장되나요?', 'root_kim: passwd는 누구나 읽을 수 있어서 해시를 shadow로 옮겼어요. shadow는 root만 읽습니다.'],
    's1-02': ['[질문] 파일 권한이 755로 보이는데 이게 무슨 뜻인가요?', 'root_kim: 7=소유자(rwx), 5=그룹(r-x), 5=기타(r-x). 쓰기는 주인만 가능!'],
    's1-03': ['[질문] umask를 022로 해두면 새로 만든 파일 권한은 몇이 되죠?', 'logmaster: 666에서 022에 켜진 비트를 제거하면 644입니다. 디렉터리는 755. 뺄셈이 아니라 비트 제거예요.'],
    's1-04': ['[질문] 로그인 실패 기록은 lastb로 보던데, 어느 파일을 읽는 건가요?', 'logmaster: btmp예요. b는 bad로 외우세요. utmp=지금, wtmp=과거, lastlog=마지막.'],
    's1-05': ['[질문] SetUID 걸린 파일은 일반 사용자가 실행하면 누구 권한으로 돌아가요?', 'root_kim: 파일 주인 권한입니다. 주인이 root면 위험해서 보안 점검 1순위예요.'],
    's1-06': ['[질문] 윈도우는 로컬 계정 패스워드 해시를 어디에 저장하나요?', 'win_guru: SAM 파일입니다. Security Account Manager의 약자.'],
    's1-07': ['[질문] 정상 프로그램인 척하는데 스스로 퍼지지는 않는 악성코드는 뭐죠?', 'vaccine99: 트로이 목마요. 퍼지는 건 웜, 파일에 붙는 건 바이러스.'],
    's2-01': ['[긴급] 서버에 SYN만 엄청 오고 ACK는 안 와요ㅠㅠ 이게 무슨 공격인가요?', 'ddos_cop: SYN Flood입니다. 연결 대기 큐가 꽉 차서 접속이 안 돼요.'],
    's2-02': ['[질문] 우리 사무실 PC들 ARP 테이블이 이상하게 바뀌어 있어요. 이런 공격 이름이 뭔가요?', 'sniffer_x: ARP Spoofing입니다. 위조 ARP 응답으로 트래픽을 가로채요.'],
    's2-03': ['[질문] 출발지를 피해자 IP로 위조해서 브로드캐스트로 ping 쏘는 공격이 뭐더라...', 'ddos_cop: Smurf요. 브로드캐스트로 응답을 증폭시킵니다.'],
    's2-04': ['[질문] Xmas 스캔은 TCP 플래그를 어떻게 켜나요?', 'pk_net: FIN, PSH, URG 세 개가 한꺼번에 켜져요. 트리 장식처럼요.'],
    's2-05': ['[질문] IPSec에서 암호화까지 해주는 건 AH인가요 ESP인가요?', 'fw_admin: ESP예요. AH는 인증·무결성만 해줍니다.'],
    's2-06': ['[질문] 알려진 공격 패턴을 DB랑 비교해서 잡는 침입탐지 방식은?', 'fw_admin: 오용 탐지(시그니처 방식)입니다. 새 공격은 놓치는 게 단점.'],
    's2-07': ['[질문] Land Attack은 어떤 패킷을 보내는 공격인가요?', 'ddos_cop: 출발지와 목적지 주소·포트를 똑같이 위조한 패킷이에요. 서버가 혼자 북치고 장구침.'],
    's3-01': ['[질문] SQL Injection을 제대로 막으려면 코딩할 때 어떻게 해야 해요?', 'webhack: Prepared Statement(바인딩 변수)가 정답. 자바스크립트 검사는 우회돼요.'],
    's3-02': ['[질문] 게시판에 올린 스크립트가 다른 사람 브라우저에서 돌아가는 건 무슨 취약점?', 'webhack: XSS입니다. 출력할 때 HTML 인코딩하세요.'],
    's3-03': ['[질문] 로그인한 사용자를 속여 요청을 대신 보내게 하는 CSRF, 방어법은?', 'cookie_mon: CSRF 토큰이요. 요청마다 값을 확인하면 위조 요청은 막혀요.'],
    's3-04': ['[질문] 쿠키의 HttpOnly 속성은 뭘 막아주나요?', 'cookie_mon: 자바스크립트로 쿠키 읽기를 막아줘요. HTTPS 전용은 Secure!'],
    's3-05': ['[질문] 버퍼 오버플로우 대책이 "아닌" 걸 고르라는데...', 'c_lover: strcpy는 길이 검사를 안 해서 원인이에요. 카나리·ASLR·DEP가 대책!'],
    's3-06': ['[질문] URL에 ../ 를 넣어서 상위 폴더 파일을 읽는 공격 이름이 뭐죠?', 'webhack: 경로 조작(Path Traversal)이에요.'],
    's3-07': ['[질문] OWASP Top 10 2021년판 1위는 뭐였죠?', 'owasp_fan: 접근통제 실패! 인젝션은 3위로 내려갔어요.'],
    's4-01': ['[질문] 대칭키 암호가 "아닌" 것 하나만 골라주세요!', 'crypto_bae: RSA는 공개키. AES, SEED, ARIA는 다 대칭키예요.'],
    's4-02': ['[질문] AES 블록 크기가 몇 비트였죠? 키 길이랑 헷갈려요.', 'crypto_bae: 블록은 128비트 고정, 키가 128/192/256이에요.'],
    's4-03': ['[질문] 전자서명할 때 서명 생성에 쓰는 키는 뭔가요?', 'sign_me: 송신자의 개인키! 검증은 공개키로 합니다. 그래서 부인방지가 돼요.'],
    's4-04': ['[질문] RSA가 안전한 이유는 어떤 수학 문제가 어렵기 때문이죠?', 'crypto_bae: 소인수분해요. 이산대수는 ElGamal·DH 쪽.'],
    's4-05': ['[질문] Bell-LaPadula 모델 설명으로 맞는 걸 골라주세요.', 'dac_mac: 기밀성 모델이고 No Read Up, No Write Down. 무결성은 Biba입니다.'],
    's4-06': ['[질문] SHA-256의 출력은 몇 비트인가요?', 'crypto_bae: 이름이 곧 답이에요. 256비트!'],
    's4-07': ['[질문] Diffie-Hellman은 어디에 쓰는 알고리즘인가요?', 'crypto_bae: 키 교환이요. 상대 인증은 안 되니까 중간자 공격엔 약해요.'],
    's5-01': ['[질문] 보험 들어서 손실을 남에게 넘기는 건 위험 처리 4가지 중 뭐예요?', 'risk_man: 위험 전가입니다. 수용·감소·회피·전가.'],
    's5-02': ['[질문] 정성적 위험분석 기법은 어느 것인가요?', 'risk_man: 델파이법이요. 전문가 의견을 모아 판단합니다.'],
    's5-03': ['[질문] 복구 사이트 중에 복구가 제일 빠른 건요?', 'dr_site: 미러 사이트. 미러>핫>웜>콜드 순이고 돈도 그 순서대로 들어요.'],
    's5-04': ['[질문] 자산 1,000만원, 노출계수 0.5, ARO 2면 ALE가 얼마죠?', 'risk_man: SLE=500만, ALE=500×2=1,000만원이요.'],
    's5-05': ['[질문] ISMS-P 인증기준 구성에 "없는" 건 뭐죠?', 'audit_lee: 관리체계 / 보호대책 / 개인정보 처리단계 3영역입니다. 개발 감리는 없어요.'],
    's5-06': ['[질문] BCP 만들 때 핵심 업무와 복구 우선순위 정하는 단계 이름이 뭐죠?', 'dr_site: BIA(업무영향분석)요. RTO/RPO도 여기서 정해요.'],
    's5-07': ['[질문] 개인정보 유출되면 정보주체에게 언제까지 알려야 하나요?', 'law_park: 시행령 기준 72시간 이내. 단, 법은 바뀌니 최신 조문 확인하세요!']
  };

  var out, inp, status, handler, cur = null, secs = 0;
  var MK = ['1', '2', '3', '4'];

  function L(cmd, text, cls) { return '<div class="ln' + (cmd != null ? ' k' : '') + (cls ? ' ' + cls : '') + '"' + (cmd != null ? ' data-cmd="' + cmd + '"' : '') + '>' + text + '</div>'; }
  function hr(ch) { return '<div class="ln dim">' + new Array(61).join(ch || '─') + '</div>'; }
  function bar(p, n) { n = n || 20; var f = Math.round(p / 100 * n); return '[' + new Array(f + 1).join('█') + new Array(n - f + 1).join('░') + '] ' + p + '%'; }

  function show(where, html, fn, hint) {
    cur = where; handler = fn;
    out.innerHTML = html;
    document.getElementById('where').textContent = where;
    document.getElementById('hint').textContent = hint || '번호 입력 후 Enter';
    window.scrollTo(0, 0); inp.value = ''; inp.focus();
  }

  /* ── 화면들 ── */
  function main() {
    var t = Core.stats(), w = Core.wrong().length, rk = Core.rank(RANKS);
    var h = L(null, '보 안 통 신   B B S  ·  정보보안기사 동호회', 'bright banner') +
      L(null, '') + L(null, 'SYSOP: 어서오세요, 신규 회원님. 번호를 입력하고 Enter 를 누르세요.', 'cy') +
      L(null, '현재 등급 ' + rk.name + ' · 접속 ' + Core.streak() + '일 연속 · 푼 문제 ' + t.tried + '/' + t.total, 'dim') + L(null, '') + hr();
    SUBJECTS.forEach(function (s) {
      var st = Core.stats(s.id);
      h += L('b' + s.id, '<span class="col"><span>[' + s.id + ']</span><span>' + BOARDS[s.id - 1] + '</span><span class="dim">' + DESC[s.id - 1] + '</span><span>' + (st.pct == null ? '' : st.pct + '%') + '</span></span>');
    });
    h += hr() + L('n', ' [6]  오답 보관함 <span class="dim">(' + w + '건)</span>') + L('r', ' [7]  회원 등급 / 정답률') +
      L('c', ' [8]  컨셉 변경 <span class="dim">(다른 세계관으로 접속)</span>') + L('dc', ' [9]  심야 대화방 <span class="dim">(실기 · 직접 타이핑)</span>') + L('x', ' [0]  접속 종료 <span class="dim">(처음 화면)</span>');
    show('MAIN', h, function (c) {
      if (/^[1-5]$/.test(c)) return board(+c);
      if (c === '6') return notebook(); if (c === '7') return rank(); if (c === '8') return Core.openPicker();
      if (c === '9') return lobby(); if (c === '0') return bye();
      bad();
    });
  }
  function bye() { show('BYE', L(null, 'NO CARRIER', 'bright') + L(null, '연결이 종료되었습니다. 다시 접속하려면 [Enter] 를 누르세요.', 'dim'), function () { main(); }, '[Enter] 재접속'); }
  function bad() { var e = document.getElementById('err'); if (e) { e.textContent = '※ 알 수 없는 명령입니다. 화면에 표시된 번호를 입력하세요.'; } }

  function board(n) {
    var h = L(null, '■ ' + n + '번 ' + BOARDS[n - 1], 'bright') + L(null, DESC[n - 1], 'dim') + hr() +
      L('rd', ' [1]  게시글 읽기 <span class="dim">(개념 ' + SUBJECTS[n - 1].topics.length + '건)</span>') +
      L('qz', ' [2]  퀴즈 풀기 <span class="dim">(질문 게시글 ' + QB.filter(function (q) { return q.s === n; }).length + '건)</span>') +
      L('bk', ' [0]  메인으로') + '<div class="ln err" id="err"></div>';
    show('MAIN > ' + n + '번', h, function (c) { if (c === '1') return read(n, 0); if (c === '2') return quiz(n); if (c === '0') return main(); bad(); });
  }

  function read(n, i) {
    var s = SUBJECTS[n - 1], t = s.topics[i], p = POST[t.t] || ['sysop', t.t, ''];
    var h = L(null, '번호 ' + (n * 10 + i + 1) + '  ·  ' + (i + 1) + ' / ' + s.topics.length + '페이지', 'dim') +
      '<div class="posthead">' + L(null, '제목 : ' + p[1], 'bright') + L(null, '작성자 : ' + p[0] + '    조회 : ' + (120 + n * 37 + i * 11), 'cy') + '</div>';
    t.pts.forEach(function (x) { h += L(null, '  ▷ ' + x, 'wrap'); });
    h += L(null, '') + L(null, '  └─ RE: ' + p[2], 'cy wrap') + hr() +
      L('nx', ' [Enter/n] 다음 글   [p] 이전 글   [0] 게시판으로') + '<div class="ln err" id="err"></div>';
    show('MAIN > ' + n + '번 > 읽기', h, function (c) {
      if (c === '' || c === 'n') return i + 1 < s.topics.length ? read(n, i + 1) : board(n);
      if (c === 'p') return i > 0 ? read(n, i - 1) : board(n);
      if (c === '0') return board(n); bad();
    }, '[Enter] 다음 글 · p 이전 · 0 뒤로');
  }

  function quiz(key, ss) {
    ss = ss || Core.session(key, QX);
    var P = ss.pool, label = key === 'wrong' ? '오답 보관함' : key + '번';
    if (!P.length) return show('QUIZ', L(null, '해당 게시글이 없습니다. (보관된 오답이 없거나 아직 풀지 않았습니다)', 'dim') + L('bk', ' [0]  뒤로'), function () { key === 'wrong' ? notebook() : main(); });
    if (ss.done()) {
      var pct = Math.round(ss.hits / P.length * 100);
      var msg = pct >= 80 ? 'ACCESS GRANTED. 모든 문항을 훌륭하게 처리했습니다.' : (pct >= 60 ? '합격선은 통과했지만, 오답 보관함을 한 번 열어보세요.' : '접속 상태 불량. 오답 보관함을 확인하고 재접속하세요.');
      return show('RESULT', L(null, '== 퀴즈 종료 ==', 'bright') + L(null, ss.hits + ' / ' + P.length + '  (' + pct + '점)', 'bright') + L(null, msg, 'cy') +
        L(null, '※ 필기 합격: 과목별 40점 이상 + 평균 60점 이상', 'dim') + hr() + L('rt', ' [1]  다시 풀기') + L('nb', ' [2]  오답 보관함') + L('bk', ' [0]  메인으로'),
        function (c) { if (c === '1') return quiz(key); if (c === '2') return notebook(); main(); });
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a;
    var h = L(null, '질문 ' + (ss.i + 1) + ' / ' + P.length + '   ' + SUBJECTS[q.s - 1].name + ' · ' + q.topic, 'dim') + hr() + L(null, q.q, 'bright wrap') + L(null, '');
    q.o.forEach(function (o, i) {
      var cls = done ? (i === q.a ? 'good' : (i === ss.picked ? 'badc' : 'dim')) : '';
      h += L(done ? null : 'a' + i, ' [' + MK[i] + ']  ' + o, cls);
    });
    if (done) {
      var parts = q.e.split(': '), who = parts.length > 1 ? parts.shift() : 'sysop', body = parts.join(': ');
      h += hr() + L(null, ok ? '** 정답 접수 **' : '** 오류 발생 ** (오답 보관함에 저장되었습니다)', ok ? 'good' : 'badc') + L(null, '  └─ RE: ' + who + ' &gt; ' + body, 'cy wrap') + L(null, '') + L(null, ' [Enter] ' + (ss.i + 1 >= P.length ? '결과 보기' : '다음 질문'), 'bright');
    } else h += '<div class="ln err" id="err"></div>';
    show('QUIZ > ' + label, h, function (c) {
      if (done) { if (c === '0') return key === 'wrong' ? notebook() : board(+key); ss.next(); return quiz(key, ss); }
      if (/^[1-4]$/.test(c)) { ss.answer(+c - 1); return quiz(key, ss); }
      if (c === '0') return key === 'wrong' ? notebook() : board(+key);
      bad();
    }, done ? '[Enter] 다음 · 0 게시판으로' : '답 번호(1-4) 입력 후 Enter · 0 나가기');
  }

  function notebook() {
    var W = Core.wrong(), h = L(null, '■ 오답 보관함', 'bright') + hr();
    if (!W.length) h += L(null, '보관된 오답이 없습니다. (정말 없거나, 아직 풀지 않았거나)', 'dim');
    W.forEach(function (q, i) {
      var v = Core.view(q, QX);
      h += L(null, (i + 1) + '. ' + v.q, 'wrap bright') + L(null, '     정답 [' + (v.a + 1) + '] ' + v.o[v.a], 'good') + L(null, '     ' + v.e, 'cy wrap dim');
    });
    h += hr() + (W.length ? L('wr', ' [1]  오답만 다시 풀기') : '') + L('bk', ' [0]  메인으로') + '<div class="ln err" id="err"></div>';
    show('MAIN > 오답 보관함', h, function (c) { if (c === '1' && W.length) return quiz('wrong'); if (c === '0') return main(); bad(); });
  }

  function rank() {
    var rk = Core.rank(RANKS), all = Core.stats(), h = L(null, '■ 회원 등급', 'bright') + hr() + L(null, '현재 등급 : ' + rk.name, 'bright') +
      L(null, rk.xp + ' XP ' + bar(rk.pct) + (rk.next == null ? '  (최고 등급)' : '  → ' + rk.nextName + ' 까지 ' + (rk.next - rk.xp) + ' XP'), 'cy') + L(null, '');
    RANKS.forEach(function (n, i) { h += L(null, '<span class="col rk"><span>' + (i === rk.idx ? '▶' : '') + '</span><span>' + n + '</span><span>' + rk.steps[i] + ' XP ~</span></span>', i === rk.idx ? 'bright' : 'dim'); });
    h += hr() + L(null, '과목별 정답률', 'bright');
    SUBJECTS.forEach(function (s) { var t = Core.stats(s.id); h += L(null, '<span class="col st"><span>' + BOARDS[s.id - 1] + '</span><span>' + bar(t.pct || 0, 16) + '</span></span>'); });
    h += L(null, '푼 문제 ' + all.tried + '/' + all.total + ' · 정답 ' + all.right + '개 (1개=10XP)', 'dim') + hr() + L('rs', ' [9]  기록 초기화') + L('bk', ' [0]  메인으로');
    show('MAIN > 회원 등급', h, function (c) { if (c === '9') { if (confirm('풀이 기록을 모두 지울까요?')) { Core.reset(); } return rank(); } if (c === '0') return main(); bad(); });
  }

  /* ── 심야 대화방: 실기형. 방장이 묻고, 채팅으로 직접 쳐서 답한다 ── */
  var CHAT = [
    { room: '새벽 서버실', op: '야근root', hi: '어 누구 들어왔네. 잠 안 오면 나랑 서버 퀴즈나 하자', ok: ['ㅇㅇ 맞음. 너 현업이냐?', '오~ 인정', 'ㅋㅋ 잘 아네'], no: ['ㄴㄴ 그거 아님', '에이 로그 좀 보고 와', '틀림ㅋ 메모해둬'], bye: '먼저 잔다. 서버 죽으면 깨워줘' },
    { room: '패킷 낚시터', op: '월척pk', hi: '오늘은 패킷이 잘 잡히네. 하나 물어볼게', ok: ['월척이다!', '손맛 좋고~', '정확함'], no: ['놓쳤네…', '그건 잡어야', '미끼만 먹고 감'], bye: '물때 끝. 낚싯대 접는다' },
    { room: '웹마스터 심야반', op: '홈피장인', hi: '내 홈피 방명록이 털렸어ㅠ 도와줄 수 있어?', ok: ['아하! 바로 고칠게', '구세주다', '그거였구나'], no: ['해봤는데 또 털림ㅠ', '그건 아닌 것 같아', '음… 다시 생각해봐'], bye: '방명록 복구 완료. 고마워!' },
    { room: '암호 동호회 번개', op: 'enigma', hi: '접속 암호는 지식입니다. 차례로 답하세요', ok: ['인증 성공', '키 일치', '통과'], no: ['인증 실패', '키 불일치', '복호화 불가'], bye: '세션 키를 폐기합니다. 안녕히' },
    { room: '감사 대비 새벽방', op: '대리님살려', hi: '내일 감사인데 하나도 모르겠어ㅠㅠ 알려주라', ok: ['살았다!! 받아적는 중', '너 천재야?', '오케이 문서에 넣음'], no: ['감사관이 고개 저을 듯', '그렇게 쓰면 지적사항이야', '다시… 제발'], bye: '덕분에 문서 다 썼다. 퇴근!' }
  ];
  function lobby() {
    var h = L(null, '■ 심야 대화방 (실기 · 접속자 5)', 'bright') + hr();
    CHAT.forEach(function (c, i) { var ok = PB.filter(function (p) { return p.s === i + 1 && Core.last(p.id) === 'r'; }).length; h += L('a' + i, ' [' + (i + 1) + ']  ' + c.room + ' <span class="dim">방장 ' + c.op + ' · ' + ok + '/8 답변</span>'); });
    h += hr() + L('bk', ' [0]  메인으로') + '<div class="ln err" id="err"></div>';
    show('MAIN > 심야 대화방', h, function (c) { if (/^[1-5]$/.test(c)) return chat(+c); if (c === '0') return main(); bad(); });
  }
  function chat(n) {
    var c = CHAT[n - 1], d = Core.drill(n), log = [];
    function say(who, text, cls) { log.push(L(null, '&lt;' + who + '&gt; ' + text, 'wrap ' + (cls || ''))); }
    function ask() { var q = d.cur(); say(c.op, '(' + (d.i + 1) + '/8) ' + q.q + (q.type === 'essay' ? ' <span class="dim">— 길게 설명해줘</span>' : ''), 'bright'); }
    function draw(hint) {
      show('대화방 > ' + c.room, log.slice(-14).join(''), function (lc, raw) {
        if (lc === '/q') return lobby();
        if (d.done()) return lobby();
        if (d.res) { d.next(); if (d.done()) { say('안내', '정답 ' + d.hits + ' / 8', 'cy'); say(c.op, c.bye, 'cy'); return draw('[Enter] 대화방 목록'); } ask(); return draw(); }
        if (!raw) return;
        var q = d.cur();
        d.check(raw, function (r) {
          say('나', Core.esc(raw), 'cy');
          if (r.ok) say(c.op, c.ok[d.i % 3], 'good'); else say(c.op, c.no[d.i % 3], 'badc');
          say('SYSTEM', (q.type === 'short' ? '정답: ' + q.ans[0] + ' · ' : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + ' · 모범답안: ') + q.e, 'dim');
          draw('[Enter] 다음 질문 · /q 나가기');
        });
      }, hint || '답을 직접 치고 Enter · /q 나가기');
      window.scrollTo(0, document.body.scrollHeight);
    }
    say('안내', "'" + c.room + "' 방에 입장하셨습니다.", 'dim'); say(c.op, c.hi); ask(); draw();
  }

  /* ── 터미널 골격 ── */
  function frame(root) {
    root.innerHTML = '<div class="term"><div class="status"><span>보안통신 BBS</span><span id="where">MAIN</span><span>접속 <b id="clock">00:00</b> · 14400bps</span>' +
      '<button type="button" class="sw" id="sw">컨셉 변경</button></div><div class="screen" id="out"></div>' +
      '<form class="cmd" id="cmdf"><label for="inp">선택 &gt;</label><input id="inp" autocomplete="off" spellcheck="false" autofocus><span class="hint" id="hint"></span></form></div>';
    out = document.getElementById('out'); inp = document.getElementById('inp');
    document.getElementById('sw').onclick = Core.openPicker;
    document.getElementById('cmdf').onsubmit = function (e) { e.preventDefault(); var c = inp.value.trim().toLowerCase(); if (handler) handler(c, inp.value.trim()); };
    out.addEventListener('click', function (e) { var l = e.target.closest('[data-cmd]'); if (!l) return; var map = { bk: '0', nx: '', rt: '1', nb: '2', rs: '9', wr: '1', rd: '1', qz: '2', n: '6', r: '7', c: '8', x: '0', dc: '9' }; var k = l.dataset.cmd;
      if (/^a[0-3]$/.test(k)) return handler(String(+k[1] + 1)); if (/^b[1-5]$/.test(k)) return handler(k[1]); handler(map[k] != null ? map[k] : k); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.pk-scrim, button, a, input')) inp.focus(); });
    setInterval(function () { secs++; document.getElementById('clock').textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0'); }, 1000);
  }

  function start(root, first) {
    frame(root);
    var booted = false; try { booted = sessionStorage.getItem('bbs_boot'); } catch (e) {}
    if (first === 'main' && !booted) {
      var lines = ['ATZ', 'OK', 'ATDT 1588-0000', 'CONNECT 14400/ARQ/V32bis', '', '보안통신 BBS 에 접속 중입니다...', '신규 회원 계정을 확인했습니다.'], i = 0;
      cur = 'BOOT'; handler = null; out.innerHTML = '';
      (function step() { if (i < lines.length) { out.innerHTML += L(null, lines[i++] || '&nbsp;', 'cy'); setTimeout(step, 260); } else { try { sessionStorage.setItem('bbs_boot', '1'); } catch (e) {} main(); } })();
    } else first === 'main' ? main() : first();
  }

  function home(root) { start(root, 'main'); }
  function study(root) {
    var t = Core.params.get('t'), s = Core.params.get('s');
    start(root, function () {
      if (t === 'notebook') return notebook(); if (t === 'rank') return rank();
      var n = (+s >= 1 && +s <= 5) ? +s : 1;
      if (t === 'quiz') return quiz(n); if (t === 'room') return s ? chat(n) : lobby();
      return board(n);
    });
  }
  Concepts.bbs = { home: home, study: study };
})();
