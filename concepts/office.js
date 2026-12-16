/* concepts/office.js — 보안회사 신입사원: 사내 메신저. 선배의 메시지로 개념을 받고, 팀장 질문에 답장을 골라 보낸다.
   이 컨셉이 직접 쓴 것: 업무 메시지(문제)·팀장 피드백(해설)·선배 팁 */
(function () {
  var RANKS = ['인턴', '사원', '주임', '대리', '과장'];
  var ROOMS = ['서버운영 TF', '관제센터 야간조', '웹서비스 점검반', '암호·인증 스터디', '감사 대응 TF'];
  var LEAD = ['운영 김 팀장', '관제 박 팀장', '개발 이 팀장', '연구 정 팀장', '컴플라이언스 최 팀장'];
  var TIP = {
    '리눅스 계정과 권한': '서버 점검 갈 때 제일 먼저 보는 게 shadow 권한이랑 SetUID 파일이에요.',
    '로그 관리': '장애 나면 로그부터! last랑 lastb는 손에 익혀두세요.',
    '윈도우 보안': '윈도우 서버는 이벤트 뷰어 "보안" 로그가 증거예요.',
    '악성코드': '고객사 보고서에 웜이랑 트로이 섞어 쓰면 바로 반려돼요 ㅎㅎ',
    'TCP/IP와 포트스캔': '관제하다 SYN만 잔뜩 보이면 스캔인지 Flood인지부터 구분해요.',
    'DoS / DDoS 공격': '새벽에 전화 오면 십중팔구 이 중 하나예요. 이름-수법 매칭 외워두기!',
    '스푸핑과 스니핑': '카페 와이파이에서 업무 접속 금지인 이유가 이거예요.',
    '보안 장비와 VPN': '장비 발주서 쓸 때 IDS랑 IPS 헷갈리지 마요. 차단 여부가 핵심!',
    '웹 취약점': '점검 보고서 단골 항목 1번. 조치 방안까지 한 세트로 외우세요.',
    '세션과 쿠키': '쿠키 속성 3개 빠진 사이트 진짜 많아요. 점검 때 꼭 확인!',
    '시큐어 코딩과 메모리 취약점': '코드 리뷰에서 strcpy 보이면 댓글 달아주세요.',
    'OWASP Top 10': '제안서에 연도 꼭 적어요. 2017이랑 2021은 순위가 달라요.',
    '보안 3요소': '회의에서 "CIA 관점에서 보면~" 하면 있어 보여요.',
    '암호 알고리즘': '키 길이·블록 크기는 표로 정리해서 모니터에 붙여두세요.',
    'PKI와 전자서명': '서명은 개인키! 이거 틀리면 팀장님 표정 굳어요.',
    '접근통제 모델': '우리 회사 그룹웨어 권한은 RBAC 방식이에요.',
    '관리체계와 ISMS-P': '심사 시즌엔 이 3개 영역이 폴더 이름이 돼요.',
    '위험관리': 'ALE 계산은 엑셀로 해도 되지만 시험장엔 엑셀이 없죠 ㅋㅋ',
    'BCP / DRP': '복구 계획서에 RTO/RPO 빠지면 반려예요.',
    '개인정보 관련 법규': '법령은 바뀌니까 보고 전에 국가법령정보센터 확인 필수!'
  };
  /* [팀장 질문, 팀장 피드백] — 과목별 7개, 문제 번호 순 */
  var RAW = {
    1: [['신입씨, 리눅스 서버 점검 좀요. 패스워드 해시는 어느 파일에 있죠?', 'passwd는 누구나 읽을 수 있어서 해시를 shadow에 따로 둬요. shadow는 root 전용.'],
        ['배포 스크립트 권한이 755인데, 이게 무슨 뜻인지 정리해서 답 줘요.', '소유자 rwx, 그룹과 기타는 r-x. 쓰기는 소유자만이에요.'],
        ['서버 umask가 022예요. 새로 만드는 파일 기본 권한은요?', '666에서 022 비트를 제거하면 644. 디렉터리는 755. (뺄셈 아니에요)'],
        ['고객사에서 로그인 실패 이력 달래요. lastb가 읽는 파일이 뭐였죠?', 'btmp예요. 현재 접속은 utmp, 이력은 wtmp.'],
        ['점검 중에 SetUID 파일이 나왔어요. 일반 사용자가 실행하면 누구 권한이죠?', '파일 소유자 권한이에요. 소유자가 root면 권한 상승 위험이라 꼭 보고해야 해요.'],
        ['윈도우 PC 해시 유출 건인데, 로컬 계정 해시는 어디 저장돼요?', 'SAM 파일. 덤프 흔적부터 확인합시다.'],
        ['사용자가 받은 "무료 뷰어"가 정상인 척하는 악성코드였대요. 복제·전파는 안 했고요. 분류는?', '트로이 목마. 전파하면 웜, 파일 감염이면 바이러스로 적어요.']],
    2: [['관제 알람! SYN만 쏟아지고 ACK가 없어요. 뭘로 보고할까요?', 'SYN Flood. 연결 대기 큐가 고갈되는 공격이죠.'],
        ['사무실 PC들 ARP 캐시가 이상해요. 게이트웨이 MAC이 바뀌어 있는데?', 'ARP Spoofing이네요. 중간자 공격 가능성까지 적어요.'],
        ['ICMP 응답 폭탄 건. 출발지를 피해자로 위조해 브로드캐스트로 ping, 이 공격 이름은?', 'Smurf. directed broadcast 차단을 조치안에 넣어요.'],
        ['방화벽 로그에 Xmas 스캔이 잡혔다는데, 어떤 플래그가 켜진 거죠?', 'FIN, PSH, URG 세 개 동시에요.'],
        ['VPN 견적 건. IPSec에서 암호화까지 제공하는 프로토콜은?', 'ESP. AH만 쓰면 내용이 평문으로 보여요.'],
        ['IDS 정책 문서 쓰는 중이에요. 알려진 패턴과 비교하는 방식은 뭐라고 해요?', '오용 탐지. 신규 공격은 못 잡는다는 단점도 같이 적어요.'],
        ['교육자료 검수 중. Land Attack 설명으로 맞는 거 골라줘요.', '출발지와 목적지를 같게 위조하는 거예요. 자기한테 응답하다 뻗죠.']],
    3: [['로그인 쿼리에서 SQL Injection 나왔어요. 근본 조치가 뭐죠?', 'Prepared Statement로 바꾸세요. 프론트 검증만으론 안 돼요.'],
        ['게시판에 심은 스크립트가 다른 사용자 브라우저에서 돌아요. 취약점 분류는?', 'XSS. 출력 인코딩을 조치안으로 올려주세요.'],
        ['CSRF 조치 건, 개발팀에 뭘 요청할까요?', 'CSRF 토큰 적용. SameSite 설정도 같이 권고해요.'],
        ['쿠키에 HttpOnly 넣으라고 했더니 개발자가 왜냐고 물어요.', '자바스크립트가 쿠키를 못 읽게 막는 거예요. XSS 피해를 줄여줘요.'],
        ['버퍼 오버플로우 대책 목록 검토 부탁해요. 대책이 "아닌" 게 섞여 있어요.', 'strcpy는 오히려 원인이에요. 빼주세요.'],
        ['URL에 ../ 넣어서 상위 폴더 파일이 열렸대요. 이거 뭐라고 쓰죠?', '경로 조작(Path Traversal). 입력 경로 검증 필요.'],
        ['제안서에 OWASP 2021 1위 항목 넣어야 해요. 뭐죠?', '접근통제 실패. 인젝션은 3위예요.']],
    4: [['스터디 문제 낼게요. 대칭키가 아닌 건?', 'RSA는 공개키예요. 나머지는 대칭키 블록 암호.'],
        ['암호화 모듈 사양서인데, AES 블록 크기가 얼마죠?', '128비트 고정. 키만 128/192/256이에요.'],
        ['전자계약 시스템 검토 중이에요. 서명 만들 때 어떤 키를 써요?', '송신자 개인키. 검증은 공개키로.'],
        ['고객이 RSA가 왜 안전하냐고 물어요. 근거 문제가 뭐예요?', '소인수분해의 어려움이요.'],
        ['국방 프로젝트 문서에 Bell-LaPadula가 나와요. 설명 맞는 거 골라줘요.', '기밀성 모델. No Read Up, No Write Down.'],
        ['파일 무결성 검증에 SHA-256 쓰기로 했어요. 해시 길이는?', '256비트예요.'],
        ['키 공유 설계 회의. Diffie-Hellman은 용도가 뭐였죠?', '키 교환. 인증이 없으니 MITM 대비책도 필요해요.']],
    5: [['랜섬웨어 대비해 사이버보험 가입 결재 올릴게요. 위험 처리 유형은?', '위험 전가. 보험이 대표적이에요.'],
        ['위험평가 방법론 문서요. 정성적 기법은 어느 거죠?', '델파이법. 전문가 합의 방식이에요.'],
        ['DR 사이트 비교표 만들어요. 복구가 가장 빠른 건?', '미러 사이트. 그만큼 비용도 가장 커요.'],
        ['자산 1,000만 원, 노출계수 0.5, ARO 2. ALE 계산해서 답 주세요.', 'SLE 500만 × 2 = 1,000만 원. 잘 봤어요.'],
        ['ISMS-P 심사 준비물 정리 중. 인증기준 구성에 없는 항목은?', '개발 감리는 없어요. 3개 영역만 기억해요.'],
        ['BCP 착수 회의예요. 핵심 업무와 복구 우선순위를 정하는 단계 이름은?', 'BIA. RTO/RPO도 여기서 잡아요.'],
        ['개인정보 유출 발생! 정보주체 통지는 원칙적으로 언제까지죠?', '시행령 기준 72시간 이내. 보고 전에 최신 조문 확인해요.']]
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = x; }); });

  var root, log, bar, busy = false;
  function me() { return Core.rank(RANKS); }
  function frame(r, active, title, sub) {
    root = r;
    var rk = me(), w = Core.wrong().length;
    var rooms = SUBJECTS.map(function (s) {
      var t = Core.stats(s.id), left = t.total - t.right;
      return '<a class="room' + (active === s.id ? ' on' : '') + '" href="study.html?s=' + s.id + '"><i>#</i><span>' + ROOMS[s.id - 1] + '<small>' + s.name + '</small></span>' + (left ? '<b>' + left + '</b>' : '<b class="done">✓</b>') + '</a>';
    }).join('');
    r.innerHTML = '<div class="msgr"><aside class="side"><div class="co">세이프온 <span>보안㈜</span></div>' +
      '<div class="meCard"><span class="av me">나</span><div><b>신입 ' + rk.name + '</b><small>● 업무 중 · ' + Core.streak() + '일 연속 출근</small></div></div>' +
      '<a class="room' + (active === 'home' ? ' on' : '') + '" href="index.html"><i>@</i><span>팀장님 DM</span></a><div class="grp">프로젝트</div>' + rooms +
      '<a class="room night' + (active === 'ng' ? ' on' : '') + '" href="study.html?t=night"><i>☾</i><span>야간 당직<small>직접 보고서 쓰기</small></span></a>' +
      '<div class="grp">내 업무</div><a class="room' + (active === 'nb' ? ' on' : '') + '" href="study.html?t=notebook"><i>★</i><span>저장한 메시지<small>틀린 업무</small></span>' + (w ? '<b>' + w + '</b>' : '') + '</a>' +
      '<a class="room' + (active === 'hr' ? ' on' : '') + '" href="study.html?t=rank"><i>▣</i><span>인사평가</span></a>' +
      '<button type="button" class="sw" onclick="Core.openPicker()">컨셉 변경</button></aside>' +
      '<section class="chat"><header><b>' + title + '</b><small>' + sub + '</small></header><div class="log" id="log"></div><div class="composer" id="bar"></div></section></div>';
    log = document.getElementById('log'); bar = document.getElementById('bar');
  }
  function add(who, html, mine) {
    var d = document.createElement('div'); d.className = 'msg' + (mine ? ' mine' : '');
    d.innerHTML = (mine ? '' : '<span class="av">' + who.charAt(0) + '</span>') + '<div>' + (mine ? '' : '<em>' + who + '</em>') + '<div class="bubble">' + html + '</div></div>';
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  /* 상대방 메시지를 "입력 중…" 뒤에 차례로 보낸다 */
  function say(list, done) {
    busy = true; bar.innerHTML = '';
    var i = 0;
    (function next() {
      if (i >= list.length) { busy = false; if (done) done(); log.scrollTop = log.scrollHeight; return; }
      var t = add(list[i][0], '<span class="typing">● ● ●</span>');
      setTimeout(function () { t.querySelector('.bubble').innerHTML = list[i][1]; i++; log.scrollTop = log.scrollHeight; next(); }, 420);
    })();
  }
  function replies(items) {
    bar.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'reply' + (it.alt ? ' alt' : ''); b.innerHTML = it.label;
      b.onclick = function () { if (busy) return; if (!it.silent) add('', it.label, true); it.run(); };
      bar.appendChild(b);
    });
  }

  function home(r) {
    frame(r, 'home', '김 팀장', '보안 1팀 · 온라인');
    var t = Core.stats();
    say([['김 팀장', '신입씨 반가워요! 오늘부터 우리 팀이에요 🙂'], ['김 팀장', '왼쪽 프로젝트 방 5개가 <b>정보보안기사 5과목</b>이에요. 방마다 사수가 자료를 주고, 제가 업무(문제)를 드릴게요.'],
         ['김 팀장', '지금까지 처리한 업무 <b>' + t.right + ' / ' + t.total + '</b>건. 어느 방부터 들어갈래요?']], function () {
      replies(SUBJECTS.slice(0, 5).map(function (s) { return { label: ROOMS[s.id - 1] + ' 갈게요', silent: true, run: function () { location.href = 'study.html?s=' + s.id; } }; }));
    });
  }

  function room(n) {
    var s = SUBJECTS[n - 1];
    frame(root, n, '# ' + ROOMS[n - 1], s.name + ' · 참여자: 나, 사수, ' + LEAD[n - 1]);
    say([['한 선배', '어서 와요! 여기는 <b>' + s.name + '</b> 방이에요.'], ['한 선배', '자료부터 볼래요, 아니면 바로 업무 받을래요?']], function () { menu(n); });
  }
  function menu(n) { replies([{ label: '자료 먼저 부탁드려요', run: function () { note(n, 0); } }, { label: '업무 주세요!', run: function () { quiz(n, Core.session(n, QX)); } }]); }
  function note(n, i) {
    var t = SUBJECTS[n - 1].topics[i], total = SUBJECTS[n - 1].topics.length;
    say([['한 선배', '📎 <b>' + t.t + '</b> (' + (i + 1) + '/' + total + ')<ul>' + t.pts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>'], ['한 선배', '💡 ' + (TIP[t.t] || '')]], function () {
      var items = [];
      if (i + 1 < total) items.push({ label: '다음 자료 주세요', run: function () { note(n, i + 1); } });
      items.push({ label: '이제 업무 주세요', run: function () { quiz(n, Core.session(n, QX)); } });
      replies(items);
    });
  }
  function quiz(key, ss) {
    var P = ss.pool;
    if (ss.done()) {
      var pct = Math.round(ss.hits / P.length * 100);
      var msg = pct >= 80 ? '이번 건 완벽했어요. 인사평가에 반영할게요 👏' : pct >= 60 ? '합격선은 넘었네요. 틀린 건 저장해뒀으니 다시 봐요.' : '음… 이대로는 고객사에 못 보내요. 저장한 메시지 복습하고 다시 옵시다.';
      say([['김 팀장', '처리 결과 <b>' + ss.hits + ' / ' + P.length + '</b> (' + pct + '점). ' + msg], ['김 팀장', '참고로 필기는 과목별 40점, 평균 60점 이상이어야 해요.']], function () {
        replies([{ label: '한 번 더 하겠습니다', run: function () { quiz(key, Core.session(key, QX)); } }, { label: '저장한 메시지 볼게요', silent: true, alt: true, run: function () { location.href = 'study.html?t=notebook'; } }]);
      });
      return;
    }
    var q = ss.cur(), lead = LEAD[q.s - 1];
    say([[lead, '<span class="tag">업무 ' + (ss.i + 1) + '/' + P.length + ' · ' + q.topic + '</span><br>' + q.q]], function () {
      replies(q.o.map(function (o, i) {
        return { label: o, run: function () {
          var ok = ss.answer(i);
          say([[lead, (ok ? '<span class="ok">👍 맞아요.</span> ' : '<span class="no">✋ 잠깐, 정답은 「' + q.o[q.a] + '」이에요.</span> ') + q.e + (ok ? '' : '<br><small>★ 저장한 메시지에 담았어요</small>')]], function () {
            replies([{ label: ss.i + 1 >= P.length ? '결과 보고 드립니다' : '확인했습니다. 다음 주세요', run: function () { ss.next(); quiz(key, ss); } }]);
          });
        } };
      }));
    });
  }

  function saved() {
    frame(root, 'nb', '★ 저장한 메시지', '틀린 업무가 자동으로 담깁니다 · 나만 보기');
    var W = Core.wrong();
    if (!W.length) { add('알림 봇', '저장한 메시지가 없어요. 틀린 업무가 생기면 여기에 담겨요.'); return; }
    W.forEach(function (q0) { var q = Core.view(q0, QX); add(LEAD[q.s - 1], q.q + '<div class="quote">정답: <b>' + q.o[q.a] + '</b><br>' + q.e + '</div>'); });
    log.scrollTop = 0;
    replies([{ label: '저장한 업무 ' + W.length + '건 다시 처리할게요', run: function () { quiz('wrong', Core.session('wrong', QX)); } }]);
  }
  function hr() {
    frame(root, 'hr', '▣ 인사평가', '세이프온 보안㈜ 인사팀');
    var rk = me();
    var rows = SUBJECTS.map(function (s) { var t = Core.stats(s.id), g = t.pct == null ? '-' : t.pct >= 90 ? 'S' : t.pct >= 75 ? 'A' : t.pct >= 60 ? 'B' : t.pct >= 40 ? 'C' : 'D'; return '<tr><td>' + ROOMS[s.id - 1] + '</td><td>' + t.right + ' / ' + t.total + '</td><td>' + (t.pct == null ? '-' : t.pct + '%') + '</td><td class="g">' + g + '</td></tr>'; }).join('');
    log.innerHTML = '<div class="doc"><h2>업 무 평 가 서</h2><p>성명: 신입 &nbsp; 직급: <b>' + rk.name + '</b> &nbsp; 평가점수: <b>' + rk.xp + '</b></p><table><tr><th>프로젝트</th><th>처리</th><th>정확도</th><th>고과</th></tr>' + rows + '</table>' +
      '<p>' + (rk.next == null ? '최고 직급입니다.' : '<b>' + rk.nextName + '</b> 승진까지 ' + (rk.next - rk.xp) + '점') + '</p><div class="steps">' + RANKS.map(function (n, i) { return '<span class="' + (i <= rk.idx ? 'on' : '') + '">' + n + '</span>'; }).join('›') + '</div></div>';
    replies([{ label: '평가 기록 초기화', silent: true, alt: true, run: function () { if (confirm('풀이 기록을 모두 지울까요?')) { Core.reset(); hr(); } } }]);
  }
  /* ── 야간 당직: 실기형. 알람이 오면 직접 타이핑해서 보고 ── */
  var NIGHT = [
    { who: '서버 알림 봇', t: '02:10 서버 이상', brief: '02:10, 운영 서버에서 알 수 없는 계정이 만들어졌어요. 김 팀장이 깨어나 하나씩 물어봅니다.' },
    { who: '관제 알림 봇', t: '03:00 트래픽 급증', brief: '03:00, 트래픽 그래프가 벽처럼 솟았어요. 박 팀장에게 전화 대신 메시지로 보고하세요.' },
    { who: '웹 점검 봇', t: '04:20 홈페이지 변조', brief: '04:20, 고객사 홈페이지 첫 화면이 바뀌었어요. 이 팀장이 원인과 조치를 묻습니다.' },
    { who: '인증 서버 봇', t: '05:05 인증서 경고', brief: '05:05, 인증 서버에서 경고가 연달아 옵니다. 정 팀장이 확인을 요청해요.' },
    { who: '신고 접수 봇', t: '06:30 유출 의심', brief: '06:30, 개인정보가 담긴 파일이 외부에서 발견됐다는 제보. 최 팀장이 비상 회의를 열었어요.' }
  ];
  function night() {
    frame(root, 'ng', '☾ 야간 당직', '알람이 온 순서대로 처리합니다 · 직접 입력');
    say([['김 팀장', '오늘 당직이죠? 어떤 알람부터 볼래요?']], function () {
      replies(NIGHT.map(function (x, i) { return { label: x.t, run: function () { shift(i + 1); } }; }));
    });
  }
  function shift(n) {
    var x = NIGHT[n - 1], d = Core.drill(n);
    say([[x.who, '🚨 ' + x.brief]], ask);
    function ask() {
      if (d.done()) {
        say([[LEAD[n - 1], '당직 종료. <b>' + d.hits + ' / ' + d.pool.length + '</b>건 정확하게 보고했어요. ' + (d.hits >= 6 ? '아침은 내가 살게요 ☕' : d.hits >= 4 ? '무난했어요. 놓친 건 인수인계 노트에 적어둡시다.' : '다음 당직 전에 자료 다시 봐요.')]], function () {
          replies([{ label: '다른 알람 보기', silent: true, run: night }, { label: '퇴근하겠습니다', run: function () { location.href = 'index.html'; } }]);
        });
        return;
      }
      var q = d.cur();
      say([[LEAD[n - 1], '<span class="tag">알람 ' + (d.i + 1) + '/' + d.pool.length + ' · ' + (q.type === 'short' ? '한 단어 보고' : '상황 설명') + '</span><br>' + q.q]], function () {
        bar.innerHTML = '<form class="typebox">' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="메시지 입력">' : '<textarea name="ans" rows="3" placeholder="보고 내용을 문장으로 입력"></textarea>') + '<button type="submit">전송</button></form>';
        var f = bar.querySelector('form'); f.elements.ans.focus();
        f.onsubmit = function (e) {
          e.preventDefault(); var text = f.elements.ans.value;
          d.check(text, function (r) {
          add('', Core.esc(text), true);
          var fb = r.ok ? '<span class="ok">👍 확인했어요.</span> ' : '<span class="no">✋ 다시 확인해요.</span> ';
          fb += q.type === 'short' ? (r.ok ? '' : '정답은 「' + q.ans[0] + '」. ') : '핵심어 ' + r.hit + '/' + r.total + (r.miss.length ? ' (빠짐: ' + r.miss.join(', ') + ')' : '') + '<br>모범 보고: ';
          say([[LEAD[n - 1], fb + q.e]], function () { replies([{ label: '다음 알람 확인', run: function () { d.next(); ask(); } }]); });
          });
        };
      });
    }
  }
  function study(r) {
    root = r;
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'night') return night(); if (t === 'notebook') return saved(); if (t === 'rank') return hr();
    room(s >= 1 && s <= 5 ? s : 1);
    if (t === 'quiz') { /* 바로 업무 */ }
  }
  Concepts.office = { home: home, study: study };
})();
