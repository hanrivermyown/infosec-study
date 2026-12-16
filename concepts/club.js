/* concepts/club.js — 학교 보안 동아리: 요일 5개 = 과목. 알림장으로 읽고, 쪽지시험은 '먼저 떠올리기 → 보기 펼치기' 2단계.
   부장 면담(실기 직접 입력)이 있다. */
(function () {
  var RANKS = ['가입 신청자', '1학년 부원', '2학년 부원', '차장', '동아리 부장'];
  var DAY = [['월', '컴퓨터실 청소 겸 서버 구경'], ['화', '방송실 랜선 점검'], ['수', '학교 홈페이지 당번'], ['목', '암호 쪽지 돌리기'], ['금', '학생회 규정 스터디']];
  var SAY = {
    1: '오늘은 서버 차례! 선배들이 시험에 꼭 나온다고 별표 쳐 둔 것들이야.', 2: '방송실에서 만나. 패킷 얘기는 그림 그려 가면서 읽으면 쉬워.', 3: '홈페이지 당번은 로그인창부터 의심하는 게 일이래.', 4: '수학 쌤이 구경 온대. 알고리즘 이름이랑 용도 짝지어 와.', 5: '숫자랑 기한은 그냥 외워야 해. 간식 준비해 뒀어.'
  };
  var RAW = {
    1: ['컴퓨터실 리눅스 서버! 비밀번호 해시는 어느 파일에 있게?', '청소 당번 스크립트 권한이 755래. 무슨 뜻이게?', '출석부 파일을 새로 만들었어. umask 022면 권한은 몇?', '누가 부장 계정 비번을 계속 틀렸대. 실패 기록은 어느 파일?', '1학년이 SetUID 걸린 프로그램을 실행했어. 누구 권한으로 돌아가?', '교무실 PC는 윈도우야. 로컬 계정 해시는 어느 파일에?', '"급식 알리미"인 척하는데 복제는 안 하는 악성코드. 이름이?'],
    2: ['수강신청 날, SYN만 잔뜩 오고 ACK가 안 와서 서버가 멈췄어. 무슨 공격?', '누가 가짜 ARP 응답으로 우리 반 와이파이를 엿보고 있어. 이 수법은?', '우리 주소를 사칭해서 전교에 ping, 답장 폭탄이 우리한테. 이름은?', '선배가 Xmas 스캔 플래그 세 개 말해 보래. 뭐게?', '자매학교랑 VPN 연결! 내용까지 암호화되는 IPSec은 어느 쪽?', '블랙리스트 패턴이랑 대조해서 침입을 잡는 방식은?', '보낸 사람이랑 받는 사람이 똑같은 패킷. Land Attack 설명으로 맞는 건?'],
    3: ['축제 신청 페이지에 SQL Injection이 된대. 근본적으로 어떻게 막아?', '대나무숲 게시글을 열었더니 스크립트가 실행됐어. 무슨 취약점?', '로그인해 둔 채로 링크 눌렀더니 내 이름으로 투표가 됐어. CSRF 방어책은?', '쿠키에 HttpOnly 붙이라는데, 붙이면 뭐가 좋아?', '버퍼 오버플로우 대책 쪽지시험. "대책이 아닌 것" 골라 봐.', '급식표 주소에 ../ 를 넣었더니 다른 파일이 나왔어. 수법 이름은?', '발표 준비! OWASP Top 10(2021)의 1위는?'],
    4: ['쪽지에 적힌 알고리즘 넷. 대칭키가 아닌 애 찾아 줘.', 'AES 블록 크기 기억나? 몇 비트?', '부장 공지에 전자서명을 달 거야. 어떤 키로 서명해?', 'RSA는 왜 안전하대? 근거가 되는 수학 문제는?', 'Bell-LaPadula를 교무실 문서로 설명하래. 맞는 설명은?', '과제 파일 SHA-256 떠 왔어. 출력은 몇 비트?', '짝이랑 공개 채팅방에서 둘만의 키를 만들래. Diffie-Hellman은 뭐 하는 거야?'],
    5: ['축제 장비가 망가질까 봐 보험에 들었어. 위험 처리 중 뭐야?', '졸업한 선배들 의견을 모아서 위험을 평가했어. 이 정성 기법은?', '학교 서버실이 침수돼도 바로 이어갈 수 있는 복구 사이트는?', '방송 장비 1,000만 원, 노출계수 0.5, 연 2회 고장. ALE 계산해 볼 사람?', 'ISMS-P 구성 세 가지 빼고, 끼어든 가짜는?', '사고 나면 어느 업무부터 살릴지 정하는 분석 이름은?', '학생 명단이 유출됐어. 당사자한테 원칙적으로 언제까지 알려야 해?']
  };
  var QX = {};
  Object.keys(RAW).forEach(function (s) { RAW[s].forEach(function (x, i) { QX['s' + s + '-0' + (i + 1)] = [x, '']; }); });

  var root, G = null, dr = null;
  function btn(attr, t, c) { return '<button type="button" class="cb' + (c ? ' ' + c : '') + '" ' + attr + '>' + t + '</button>'; }
  function head() { var rk = Core.rank(RANKS); return '<header class="bar"><a href="index.html">🔐 방과후 보안부</a><span>' + rk.name + '</span><nav><a href="study.html?t=talk">부장 면담</a><a href="study.html?t=notebook">다시 볼 쪽지 ' + Core.wrong().length + '</a><a href="study.html?t=rank">생활기록부</a><button type="button" onclick="Core.openPicker()">컨셉 변경</button></nav></header>'; }
  function page(h) { root.innerHTML = head() + '<main class="room">' + h + '</main>'; }
  function home(r) {
    var st = Core.local('club.stamp') || {};
    r.innerHTML = head() + '<main class="room"><h1>이번 주 동아리 시간표</h1><p class="sub">쪽지시험을 끝내면 그 요일에 도장이 찍혀요.</p><div class="week">' +
      DAY.map(function (d, i) { var k = i + 1; return '<a class="day" href="study.html?s=' + k + '"><em>' + d[0] + '</em><b>' + SUBJECTS[i].name + '</b><small>' + d[1] + '</small>' + (st[k] != null ? '<i class="stamp">' + st[k] + '/7</i>' : '') + '</a>'; }).join('') + '</div></main>';
  }
  function memo(n) {
    var s = SUBJECTS[n - 1];
    page('<p><a href="index.html">← 시간표</a></p><div class="pad"><small>' + DAY[n - 1][0] + '요일 알림장</small><h2>' + s.name + '</h2><p class="hello">' + SAY[n] + '</p>' +
      s.topics.map(function (t, i) { return '<h3>' + (i + 1) + '. ' + t.t + '</h3><ul>' + t.pts.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }).join('') + '<div class="acts">' + btn('data-quiz="' + n + '"', '✏️ 다 읽었어. 쪽지시험 볼래', 'go') + '</div></div>');
  }
  function quiz() {
    var ss = G.ss, P = ss.pool;
    if (!P.length) return page('<h2>다시 볼 쪽지가 없어요</h2><p><a href="index.html">시간표로</a></p>');
    if (ss.done()) {
      if (G.key !== 'wrong') { var st = Core.local('club.stamp') || {}; st[G.key] = Math.max(st[G.key] || 0, ss.hits); Core.local('club.stamp', st); }
      var pct = Math.round(ss.hits / P.length * 100);
      return page('<div class="pad center"><div class="bigstamp">' + (pct === 100 ? '만점' : pct >= 60 ? '통과' : '보충') + '</div><h2>' + ss.hits + ' / ' + P.length + '</h2><p>' + (pct === 100 ? '부장이 떡볶이 산대.' : pct >= 60 ? '틀린 쪽지만 한 번 더 보면 되겠다.' : '괜찮아. 알림장 한 번 더 읽고 오자.') + '</p><div class="acts">' + btn('data-quiz="' + G.key + '"', '한 번 더', 'go') + ' <a class="cb" href="index.html">시간표로</a></div></div>');
    }
    var q = ss.cur(), done = ss.picked != null, ok = done && ss.picked === q.a, body;
    if (!G.open && !done) body = '<div class="fold"><p>보기를 펼치기 전에, <b>머릿속으로 답을 먼저 말해 봐.</b></p>' + btn('data-open', '📄 떠올렸어. 쪽지 펼치기', 'go') + '</div>';
    else body = '<div class="opts">' + q.o.map(function (o, i) { return btn('data-opt="' + i + '"' + (done ? ' disabled' : ''), o + (done && i === q.a ? '  ✓ 정답' : done && i === ss.picked ? '  ✕ 내 답' : ''), done ? (i === q.a ? 'good' : i === ss.picked ? 'bad' : '') : ''); }).join('') + '</div>' +
      (done ? '<div class="say ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '💮 맞았어!' : '🖍️ 아깝다.') + '</b> ' + q.e + '</div><div class="acts">' + btn('data-next', ss.i + 1 >= P.length ? '점수 보기' : '다음 쪽지', 'go') + '</div>' : '');
    page('<div class="slip"><small>쪽지 ' + (ss.i + 1) + ' / ' + P.length + ' · ' + q.topic + '</small><h3>' + q.q + '</h3>' + body + '</div>');
  }
  function talkMenu() { page('<p><a href="index.html">← 시간표</a></p><h2>부장 면담</h2><p class="sub">부장이 묻고, 보기 없이 직접 써서 답해요 (실기 대비)</p><div class="opts">' + DAY.map(function (d, i) { return btn('data-talk="' + (i + 1) + '"', d[0] + '요일 · ' + SUBJECTS[i].name); }).join('') + '</div>'); }
  function talk() {
    if (dr.done()) return page('<div class="pad center"><div class="bigstamp">면담 끝</div><h2>' + dr.hits + ' / ' + dr.pool.length + '</h2><div class="acts">' + btn('data-talk="' + dr.sid + '"', '다시 면담', 'go') + ' <a class="cb" href="index.html">시간표로</a></div></div>');
    var q = dr.cur(), r = dr.res;
    page('<div class="slip"><small>' + DAY[dr.sid - 1][0] + '요일 면담 · ' + (dr.i + 1) + ' / ' + dr.pool.length + '</small><h3>부장: "' + q.q + '"</h3><form>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="내 대답" value="' + Core.esc(dr.text) + '"' + (r ? ' readonly' : '') + '>' : '<textarea name="ans" rows="5" placeholder="부장한테 설명하듯이 써 보기"' + (r ? ' readonly' : '') + '>' + Core.esc(dr.text) + '</textarea>') + (r ? '' : '<div class="acts"><button class="cb go" type="submit">대답하기</button></div>') + '</form>' +
      (r ? '<div class="say ' + (r.ok ? 'ok' : 'no') + '"><b>' + (r.ok ? '부장: "완벽한데?"' : r.partial ? '부장: "반은 맞았어."' : '부장: "음, 같이 다시 보자."') + '</b><br>' + (q.type === 'short' ? '정답: ' + q.ans[0] + ' — ' : '모범답안: ') + q.e + '</div><div class="acts">' + btn('data-dnext', '다음 질문', 'go') + '</div>' : '') + '</div>');
  }
  function notebook() {
    var W = Core.wrong();
    page('<p><a href="index.html">← 시간표</a></p><h2>다시 볼 쪽지</h2>' + (W.length ? '<div class="acts">' + btn('data-quiz="wrong"', W.length + '장 다시 풀기', 'go') + '</div>' : '<p>서랍이 비어 있어요.</p>') + W.map(function (q0) { var q = Core.view(q0, QX); return '<details><summary>' + q.q + '</summary><p><b>' + q.o[q.a] + '</b></p><p>' + q.e + '</p></details>'; }).join(''));
  }
  function report() {
    var rk = Core.rank(RANKS);
    page('<p><a href="index.html">← 시간표</a></p><div class="pad"><small>생활기록부</small><h2>' + rk.name + '</h2><p>활동 점수 ' + rk.xp + (rk.next == null ? ' · 최고 직책' : ' · ' + rk.nextName + '까지 ' + (rk.next - rk.xp)) + ' · 연속 출석 ' + Core.streak() + '일</p>' +
      DAY.map(function (d, i) { var t = Core.stats(i + 1); return '<p class="row"><span>' + d[0] + ' · ' + SUBJECTS[i].name + '</span><span>진도 ' + t.tried + '/' + t.total + ' · 정답률 ' + (t.pct == null ? '-' : t.pct + '%') + '</span></p>'; }).join('') + '</div><div class="acts">' + btn('data-reset', '기록 초기화') + '</div>');
  }
  function study(r) {
    root = r;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.quiz) { G = { key: d.quiz, ss: Core.session(d.quiz, QX), open: false }; quiz(); window.scrollTo(0, 0); }
      else if (b.hasAttribute('data-open')) { G.open = true; quiz(); }
      else if (d.opt != null) { G.ss.answer(+d.opt); quiz(); }
      else if (b.hasAttribute('data-next')) { G.ss.next(); G.open = false; quiz(); window.scrollTo(0, 0); }
      else if (d.talk) { dr = Core.drill(+d.talk); talk(); }
      else if (b.hasAttribute('data-dnext')) { dr.next(); talk(); }
      else if (b.hasAttribute('data-reset')) { if (confirm('기록을 모두 지울까요?')) { Core.reset(); report(); } }
    });
    r.addEventListener('submit', function (e) { e.preventDefault(); if (dr) dr.check(e.target.elements.ans.value, function () { talk(); }); });
    var t = Core.params.get('t'), s = +Core.params.get('s');
    if (t === 'talk') talkMenu(); else if (t === 'notebook') notebook(); else if (t === 'rank') report(); else memo(s >= 1 && s <= 5 ? s : 1);
  }
  Concepts.club = { home: home, study: study };
})();
