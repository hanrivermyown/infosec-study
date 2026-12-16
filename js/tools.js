/* tools.js — 컨셉과 무관한 '학습 도구' 화면: 모의고사, 간격 복습, 오답노트, 약점 분석, 추가 훈련, 검색, 백업 */
(function () {
  var E = Core.esc, app, view = {}, keys = null, timer = null;
  var MK = ['①', '②', '③', '④'];
  var MCQ = QB.concat(QBX), PRA = PB.concat(PBX);
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function item(id) { return byId(MCQ, id) || byId(PRA, id) || byId(LOGX, id); }
  function sname(s) { return SUBJECTS[s - 1].name; }
  function btn(label, attrs, cls) { return '<button type="button" class="tb' + (cls ? ' ' + cls : '') + '" ' + attrs + '>' + label + '</button>'; }
  function link(label, hash, cls) { return '<a class="tb' + (cls ? ' ' + cls : '') + '" href="#' + hash + '">' + label + '</a>'; }
  function page(title, html) {
    keys = null;
    app.innerHTML = '<header class="th"><a href="#">학습 도구</a><nav><a href="#search">검색</a><a href="#marks">북마크</a><a href="index.html">컨셉 화면으로</a></nav></header>' +
      '<main class="tm">' + (title ? '<h1>' + title + '</h1>' : '') + html + '</main>';
    window.scrollTo(0, 0);
  }
  function marks() { return Core.local('marks') || {}; }
  function markBox(id) {
    var m = marks()[id];
    return '<details class="mark"' + (m && m.memo ? ' open' : '') + '><summary>' + (m ? '★ 북마크됨' : '☆ 북마크 · 메모') + '</summary>' +
      '<textarea data-memo="' + E(id) + '" rows="2" placeholder="메모 (선택)">' + E(m && m.memo || '') + '</textarea>' +
      '<div class="row">' + btn(m ? '메모 저장' : '북마크에 추가', 'data-mark="' + E(id) + '"') + (m ? btn('북마크 해제', 'data-unmark="' + E(id) + '"') : '') + '</div></details>';
  }
  function reread(q) {
    var s = SUBJECTS[q.s - 1], has = s.topics.some(function (t) { return t.t === q.topic; });
    return has ? '<a class="reread" href="#notes/' + q.s + '/' + encodeURIComponent(q.topic) + '">이 개념 다시 읽기 →</a>' : '';
  }
  function whys(q) {
    var w = WHY[q.id]; if (!w) return '';
    return '<ul class="why">' + q.o.map(function (o, i) { return i !== q.a && w[o] ? '<li><b>' + MK[i] + ' ' + E(o) + '</b> — ' + E(w[o]) + '</li>' : ''; }).join('') + '</ul>';
  }

  /* ───── 홈 ───── */
  function home() {
    var due = Core.due(MCQ.concat(PRA)), saved = Core.local('tools.quiz'), mock = Core.local('tools.mock'), exam = Core.local('tools.examdate') || '';
    var dday = '';
    if (exam) {
      var days = Math.round((new Date(exam + 'T00:00') - new Date(Core.today() + 'T00:00')) / 864e5);
      var left = MCQ.concat(PRA).filter(function (q) { return !Core.rec(q.id); }).length;
      dday = days < 0 ? '<b>시험일이 지났어요.</b>' : '<b class="dday">' + (days === 0 ? 'D-DAY' : 'D-' + days) + '</b> 아직 안 푼 문제 ' + left + '개' + (left && days > 0 ? ' · 하루 ' + Math.ceil(left / days) + '문제면 1회독' : '');
    }
    function card(hash, t, d) { return '<a class="card" href="#' + hash + '"><b>' + t + '</b><span>' + d + '</span></a>'; }
    page('', '<section class="hero">' + (due.length ? link('오늘 복습할 문제 ' + due.length + '개', 'review', 'big') : '<p class="calm">오늘 복습할 문제가 없어요.</p>') +
      (saved ? link(E(saved.title) + ' ' + Math.min(saved.ids.length, saved.i + (saved.answered === saved.i ? 2 : 1)) + '/' + saved.ids.length + '부터 이어 풀기', 'resume', 'big ghost') : '') +
      (mock ? link('진행 중인 모의고사 이어 보기', 'mock', 'big ghost') : '') +
      '<div class="exam">' + (dday || '시험일을 넣으면 D-day와 하루 권장량이 나와요.') + '<label>시험일 <input type="date" data-exam value="' + E(exam) + '"></label></div></section>' +
      '<h2>풀기</h2><div class="cards">' +
      card('mock', '모의고사', '5과목 100문제 · 과락과 합격 판정') +
      card('practice', '과목별 객관식', '전체 ' + MCQ.length + '문제') +
      card('written', '실기 단답·서술', '전체 ' + PRA.length + '문제 · 자가 채점') +
      card('field', '실무형 3단', '로그·설정을 읽고 판단 → 근거 → 조치 · ' + LOGX.length + '문제') + '</div>' +
      '<h2>추가 훈련</h2><div class="cards">' +
      card('ox', 'OX 판별', OX.length + '문제') + card('versus', '개념 구분', VERSUS.length + '세트') + card('triage', '사고 대응', TRIAGE.length + '편') +
      card('logs', '로그 분석', LOGS.length + '문제') + card('pairs', '짝맞추기', '5세트') + card('orders', '순서 맞추기', ORDERS.length + '세트') +
      card('calc', '계산 훈련', '매번 숫자가 바뀜') + card('cmds', '명령어 빈칸', CMDS.length + '문제') + '</div>' +
      '<h2>돌아보기</h2><div class="cards">' +
      card('wrong', '오답노트', '객관식 · 단답형 · 서술형') + card('weak', '약점 분석', '토픽별 진도와 정답률') +
      card('notes/1', '개념 요약', '과목별 핵심 정리') + card('data', '기록 백업 · 화면 설정', '내보내기, 가져오기, 집중 모드') + '</div>');
  }

  /* ───── 객관식 · 실기 공통 러너 (위치가 저장돼 새로고침해도 이어진다) ───── */
  function startRun(title, list) {
    if (!list.length) return page(E(title), '<p>해당하는 문제가 없어요.</p>' + link('돌아가기', ''));
    Core.local('tools.quiz', { title: title, ids: Core.shuffled(list).map(function (q) { return q.id; }), i: 0, hits: 0 });
    view = {}; history.replaceState(null, '', '#resume'); run();
  }
  function run() {
    var R = Core.local('tools.quiz');
    if (!R) return home();
    if (R.i >= R.ids.length) {
      Core.local('tools.quiz', null);
      return page(E(R.title), '<p class="score">' + R.hits + ' / ' + R.ids.length + '</p><div class="row">' + link('학습 도구 홈', '') + link('오답노트', 'wrong') + '</div>');
    }
    /* 채점까지 끝낸 문제에서 새로고침했다면 다음 문제부터 */
    if (R.answered === R.i && !view.id) { R.i++; Core.local('tools.quiz', R); return run(); }
    var q = item(R.ids[R.i]);
    if (!q) { R.i++; Core.local('tools.quiz', R); return run(); }
    if (view.id !== q.id) { view = { id: q.id, picked: null, res: null, text: '', unsure: false }; if (q.o) Core.shuffleOptions(q); }
    var head = '<p class="meta">' + (R.i + 1) + ' / ' + R.ids.length + ' · ' + sname(q.s) + (q.topic ? ' · ' + E(q.topic) : '') + '</p><div class="bar"><i style="width:' + (R.i / R.ids.length * 100) + '%"></i></div><div class="q">' + E(q.q) + '</div>';
    var body, done;
    if (q.o) {
      done = view.picked != null;
      body = '<div class="opts">' + q.o.map(function (o, i) {
        var c = '', tag = '';
        if (done && i === q.a) { c = ' right'; tag = ' <em>✓ 정답</em>'; } else if (done && i === view.picked) { c = ' wrong'; tag = ' <em>✕ 내 선택</em>'; }
        return '<button type="button" class="opt' + c + '" data-pick="' + i + '"' + (done ? ' disabled' : '') + '>' + MK[i] + ' ' + E(o) + tag + '</button>';
      }).join('') + '</div>' +
        (done ? '' : '<label class="unsure"><input type="checkbox" data-unsure' + (view.unsure ? ' checked' : '') + '> 헷갈림 (맞혀도 복습 목록에 남기기)</label><p class="hint">숫자키 1~4로 고를 수 있어요.</p>') +
        (done ? '<div class="ex" role="status" aria-live="polite"><b>' + (view.picked === q.a ? '정답' : '오답') + '</b> ' + E(q.e) + whys(q) + reread(q) + '</div>' : '');
    } else {
      done = !!view.res;
      body = '<form data-written>' + (q.type === 'short' ? '<input name="ans" autocomplete="off" placeholder="답 입력" value="' + E(view.text) + '"' + (done ? ' readonly' : '') + '>' : '<textarea name="ans" rows="5" placeholder="문장으로 답해 보세요"' + (done ? ' readonly' : '') + '>' + E(view.text) + '</textarea>') +
        (done ? '' : '<button type="submit" class="tb primary">채점</button>') + '</form>' +
        (done ? '<div class="ex" role="status" aria-live="polite"><b>' + (view.res.ok ? '정답' : view.res.partial ? '부분 정답' : '오답') + '</b> ' + (q.type === 'short' ? E(q.ans[0]) + ' — ' : '모범답안: ') + E(q.e) + '</div>' : '');
    }
    page(E(R.title), head + body + (done ? markBox(q.id) + '<div class="row">' + btn(R.i + 1 >= R.ids.length ? '결과 보기' : '다음 문제 (Enter)', 'data-next', 'primary') + '</div>' : '') + '<div class="row">' + link('그만하고 나가기 (위치는 저장됨)', '') + '</div>');
    function pick(i) {
      if (view.picked != null || !q.o || i >= q.o.length) return;
      view.picked = i; var ok = i === q.a;
      Core.record(q.id, ok, { unsure: view.unsure }); if (ok) R.hits++;
      R.answered = R.i; Core.local('tools.quiz', R); run();
    }
    function advance() { var X = Core.local('tools.quiz'); X.i++; Core.local('tools.quiz', X); view = {}; run(); }
    keys = function (e) {
      if (!done && q.o && /^[1-4]$/.test(e.key)) pick(+e.key - 1);
      else if (done && e.key === 'Enter' && !/^(BUTTON|A|TEXTAREA|SUMMARY)$/.test(e.target.tagName)) advance();
    };
    view.pick = pick; view.advance = advance;
    view.submit = function (text) {
      if (view.res || !text.trim()) return;
      var mine = view;
      Core.judge(q, text, function (res) {
        if (mine.res || view !== mine) return;
        mine.res = res; mine.text = text;
        Core.record(q.id, res.partial ? 'p' : res.ok, { text: text });
        if (res.ok) R.hits++;
        R.answered = R.i; Core.local('tools.quiz', R);
        run();
      });
    };
  }

  function subjectMenu(title, list, key) {
    page(title, '<div class="cards">' + SUBJECTS.map(function (s) {
      var n = list.filter(function (q) { return q.s === s.id; }).length;
      return '<button type="button" class="card" data-run="' + key + ':' + s.id + '"><b>' + s.name + '</b><span>' + n + '문제</span></button>';
    }).join('') + '<button type="button" class="card" data-run="' + key + ':0"><b>전체 섞어서</b><span>' + list.length + '문제</span></button></div>');
  }

  /* ───── 모의고사 ───── */
  var LIMIT = 150 * 60;
  function mockIntro() {
    if (Core.local('tools.mock')) return mockRun();
    var H = Core.local('tools.mockhistory') || [], chart = '';
    if (H.length) {
      var W = 600, h = 160, x = function (i) { return H.length === 1 ? W / 2 : 20 + i * (W - 40) / (H.length - 1); }, y = function (v) { return h - 20 - v * (h - 40) / 100; };
      chart = '<h2>응시 이력</h2><svg class="chart" viewBox="0 0 ' + W + ' ' + h + '" role="img" aria-label="회차별 평균 점수"><line x1="0" x2="' + W + '" y1="' + y(60) + '" y2="' + y(60) + '" class="pass"/><text x="4" y="' + (y(60) - 5) + '">합격선 60</text>' +
        '<polyline points="' + H.map(function (r, i) { return x(i) + ',' + y(r.avg); }).join(' ') + '"/>' + H.map(function (r, i) { return '<circle cx="' + x(i) + '" cy="' + y(r.avg) + '" r="4"><title>' + E(r.date) + ' · ' + (+r.avg) + '점</title></circle>'; }).join('') + '</svg>' +
        '<table><tr><th>날짜</th><th>평균</th><th>결과</th></tr>' + H.slice().reverse().map(function (r) { return '<tr><td>' + E(r.date) + '</td><td>' + (+r.avg) + '점</td><td>' + (r.pass ? '합격' : '불합격') + '</td></tr>'; }).join('') + '</table>';
    }
    page('모의고사', '<p>5과목 × 20문제 = 100문제, 제한 시간 150분. 끝날 때까지 정답과 해설은 나오지 않아요.<br>과목별 40점 미만이 하나라도 있거나 평균 60점 미만이면 불합격입니다.</p><p class="hint">문제은행 150문제에서 과목별로 20문제를 무작위로 뽑는 연습용 시험이에요.</p><div class="row">' + btn('시험 시작', 'data-mockstart', 'primary') + '</div>' + chart);
  }
  function mockStart() {
    var ids = [];
    SUBJECTS.forEach(function (s) { Core.shuffled(MCQ.filter(function (q) { return q.s === s.id; })).slice(0, 20).forEach(function (q) { ids.push(q.id); }); });
    Core.local('tools.mock', { ids: ids, orders: ids.map(function () { return Core.shuffled([0, 1, 2, 3]); }), picks: {}, flags: {}, i: 0, t0: Date.now() });
    mockRun();
  }
  /* 보기 순서는 시험 시작 때 '보기 문구' 기준으로 고정한다 (새로고침해도 그대로) */
  function mockOpts(q) { return q.o.slice().sort(); }
  function mockRun() {
    var M = Core.local('tools.mock'); if (!M) return mockIntro();
    var q = item(M.ids[M.i]), base = mockOpts(q), opts = M.orders[M.i].map(function (k) { return base[k]; }), n = M.ids.length;
    page('모의고사 <span class="clock" id="clock"></span>', '<p class="meta">' + (M.i + 1) + ' / ' + n + ' · ' + sname(q.s) + ' · 답한 문제 ' + Object.keys(M.picks).length + '</p><div class="q">' + E(q.q) + '</div><div class="opts">' +
      opts.map(function (o, k) { var on = M.picks[M.i] === o; return '<button type="button" class="opt' + (on ? ' on' : '') + '" data-mpick="' + k + '" aria-pressed="' + on + '">' + MK[k] + ' ' + E(o) + '</button>'; }).join('') + '</div>' +
      '<div class="row">' + btn('← 이전', 'data-mgo="' + (M.i - 1) + '"' + (M.i ? '' : ' disabled')) + btn(M.flags[M.i] ? '🚩 나중에 보기 해제' : '🚩 나중에 보기', 'data-mflag') + btn('다음 →', 'data-mgo="' + (M.i + 1) + '"' + (M.i + 1 < n ? '' : ' disabled')) + btn('제출하고 채점', 'data-mend', 'primary') + '</div>' +
      '<div class="grid">' + M.ids.map(function (_, k) { return '<button type="button" class="cell' + (M.picks[k] != null ? ' done' : '') + (M.flags[k] ? ' flag' : '') + (k === M.i ? ' cur' : '') + '" data-mgo="' + k + '" aria-label="' + (k + 1) + '번' + (M.flags[k] ? ' 나중에 보기' : '') + (M.picks[k] != null ? ' 답함' : '') + '">' + (k + 1) + (M.flags[k] ? '!' : '') + '</button>'; }).join('') + '</div><p class="hint">숫자키 1~4 답 선택 · ←/→ 문제 이동</p>');
    function tick() {
      var el = document.getElementById('clock'); if (!el) return clearInterval(timer);
      var left = Math.max(0, LIMIT - Math.floor((Date.now() - M.t0) / 1000));
      el.textContent = left ? Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : '시간 종료';
    }
    clearInterval(timer); timer = setInterval(tick, 1000); tick();
    view = {
      mpick: function (k) { M.picks[M.i] = opts[k]; Core.local('tools.mock', M); mockRun(); },
      mgo: function (k) { if (k < 0 || k >= n) return; M.i = k; Core.local('tools.mock', M); mockRun(); },
      mflag: function () { if (M.flags[M.i]) delete M.flags[M.i]; else M.flags[M.i] = 1; Core.local('tools.mock', M); mockRun(); },
      mend: function () {
        var left = n - Object.keys(M.picks).length;
        if (!confirm((left ? '안 푼 문제가 ' + left + '개 있어요. ' : '') + '제출하고 채점할까요?')) return;
        mockEnd(M);
      }
    };
    keys = function (e) {
      if (/^[1-4]$/.test(e.key)) view.mpick(+e.key - 1);
      else if (e.key === 'ArrowLeft') view.mgo(M.i - 1);
      else if (e.key === 'ArrowRight') view.mgo(M.i + 1);
    };
  }
  function mockEnd(M) {
    clearInterval(timer);
    var per = {}, wrong = [];
    M.ids.forEach(function (id, k) {
      var q = item(id), mine = M.picks[k], ok = mine === q.o[q.a], p = per[q.s] = per[q.s] || { n: 0, ok: 0 };
      p.n++; if (ok) p.ok++; else wrong.push({ q: q, mine: mine });
      if (mine != null) Core.record(id, ok);
    });
    var sum = 0, fail = [], rows = SUBJECTS.map(function (s) {
      var sc = Math.round(per[s.id].ok / per[s.id].n * 100); sum += sc; if (sc < 40) fail.push(s.name);
      return '<tr><td>' + s.name + '</td><td>' + per[s.id].ok + ' / ' + per[s.id].n + '</td><td>' + sc + '점' + (sc < 40 ? ' · 과락' : '') + '</td></tr>';
    }).join('');
    var avg = sum / 5, pass = !fail.length && avg >= 60;
    var H = Core.local('tools.mockhistory') || [];
    H.push({ date: Core.today(), avg: avg, pass: pass }); Core.local('tools.mockhistory', H.slice(-50)); Core.local('tools.mock', null);
    page('모의고사 결과', '<p class="score ' + (pass ? 'ok' : 'no') + '" role="status">' + (pass ? '합격' : '불합격') + ' · 평균 ' + avg + '점</p>' + (fail.length ? '<p>과락 과목: ' + fail.join(', ') + '</p>' : '') +
      '<table><tr><th>과목</th><th>맞힌 수</th><th>점수</th></tr>' + rows + '</table><h2>틀린 문제 ' + wrong.length + '개</h2>' +
      wrong.map(function (w) { return '<details class="item"><summary>' + E(w.q.q) + '</summary><p>내 답: ' + E(w.mine == null ? '(안 풂)' : w.mine) + '<br><b>정답: ' + E(w.q.o[w.q.a]) + '</b></p><p>' + E(w.q.e) + '</p>' + reread(w.q) + '</details>'; }).join('') +
      '<div class="row">' + link('학습 도구 홈', '', 'primary') + '</div>');
  }

  /* ───── 오답노트 ───── */
  function wrongPage(tab) {
    tab = tab || 'mcq';
    var T = { mcq: ['객관식', MCQ], short: ['단답형', PRA.filter(function (q) { return q.type === 'short'; }).concat(LOGX)], essay: ['서술형', PRA.filter(function (q) { return q.type === 'essay'; })] };
    function bad(list) { return list.filter(function (q) { var r = Core.rec(q.id); return r && r.last !== 'r'; }); }
    var list = bad(T[tab][1]);
    page('오답노트', '<div class="tabs">' + Object.keys(T).map(function (k) { return link(T[k][0] + ' ' + bad(T[k][1]).length, 'wrong/' + k, k === tab ? 'primary' : ''); }).join('') + '</div>' +
      (list.length ? '<div class="row">' + btn('이 ' + list.length + '문제 다시 풀기', 'data-run="wrong:' + tab + '"', 'primary') + '</div>' : '<p>기록된 오답이 없어요.</p>') +
      list.map(function (q) {
        var r = Core.rec(q.id);
        return '<details class="item"><summary>' + (r.last === 'p' ? '[부분] ' : '') + E(q.q || q.t) + '</summary>' + (q.lines ? '<pre>' + E(q.lines.join('\n')) + '</pre>' : '') +
          (r.text ? '<p class="mine">내가 쓴 답: ' + E(r.text) + '</p>' : '') +
          '<p><b>' + (q.o ? '정답: ' + E(q.o[q.a]) : q.type === 'essay' ? '모범답안' : '정답: ' + E(q.ans[0])) + '</b></p><p>' + E(q.e) + '</p>' + (q.topic ? reread(q) : '') + markBox(q.id) + '</details>';
      }).join(''));
  }

  /* ───── 약점 분석 ───── */
  function weak() {
    var map = {};
    MCQ.forEach(function (q) {
      var t = map[q.topic] = map[q.topic] || { topic: q.topic, s: q.s, total: 0, tried: 0, right: 0 }, r = Core.rec(q.id);
      t.total++; if (r) { t.tried++; if (r.last === 'r') t.right++; }
    });
    var list = Object.keys(map).map(function (k) { var t = map[k]; t.pct = t.tried ? Math.round(t.right / t.tried * 100) : null; return t; });
    var worst = list.filter(function (t) { return t.tried; }).sort(function (a, b) { return a.pct - b.pct || b.tried - a.tried; }).slice(0, 3);
    function cls(p) { return p == null ? 'none' : p < 40 ? 'low' : p < 60 ? 'mid' : p < 80 ? 'good' : 'high'; }
    page('약점 분석', (worst.length ? '<h2>먼저 볼 토픽 3개</h2><div class="cards">' + worst.map(function (t) { return '<button type="button" class="card" data-run="topic:' + E(t.topic) + '"><b>' + E(t.topic) + '</b><span>정답률 ' + t.pct + '% · 진도 ' + t.tried + '/' + t.total + ' · 눌러서 풀기</span></button>'; }).join('') + '</div>' : '<p>문제를 풀면 약한 토픽이 여기에 나와요.</p>') +
      SUBJECTS.map(function (s) {
        return '<h2>' + s.name + '</h2><div class="heat">' + list.filter(function (t) { return t.s === s.id; }).map(function (t) {
          return '<button type="button" class="hm ' + cls(t.pct) + '" data-run="topic:' + E(t.topic) + '"><b>' + E(t.topic) + '</b><span>진도 ' + t.tried + '/' + t.total + '</span><span>' + (t.pct == null ? '아직 안 풂' : '정답률 ' + t.pct + '%') + '</span></button>';
        }).join('') + '</div>';
      }).join(''));
  }

  /* ───── 개념 요약 ───── */
  var IMG = ['02-subject-system', '03-subject-network', '04-subject-application', '05-subject-general', '06-subject-management'];
  function notes(s, topic) {
    s = +s >= 1 && +s <= 5 ? +s : 1;
    var sub = SUBJECTS[s - 1];
    page('개념 요약', '<div class="tabs">' + SUBJECTS.map(function (x) { return link(x.name, 'notes/' + x.id, x.id === s ? 'primary' : ''); }).join('') + '</div><img class="subj" src="images/' + IMG[s - 1] + '.svg" alt="">' +
      sub.topics.map(function (t) { return '<section class="note' + (t.t === topic ? ' hit' : '') + '"><h3>' + E(t.t) + '</h3><ul>' + t.pts.map(function (p) { return '<li>' + E(p) + '</li>'; }).join('') + '</ul></section>'; }).join(''));
    var el = app.querySelector('.note.hit'); if (el) el.scrollIntoView();
  }

  /* ───── 추가 훈련 ───── */
  function ox(i, pick) {
    i = i || 0;
    if (i >= OX.length) return page('OX 판별', '<p class="score">끝!</p>' + link('학습 도구 홈', ''));
    var x = OX[i], done = pick != null;
    page('OX 판별', '<p class="meta">' + (i + 1) + ' / ' + OX.length + ' · ' + sname(x.s) + '</p><div class="q">' + E(x.q) + '</div>' +
      (done ? '<div class="ex" role="status"><b>' + (pick === x.a ? '정답' : '오답') + ' (' + (x.a ? 'O' : 'X') + ')</b> ' + E(x.e) + '</div><div class="row">' + btn('다음', 'data-do', 'primary') + '</div>'
        : '<div class="row">' + btn('O 맞다', 'data-ox="1"') + btn('X 아니다', 'data-ox="0"') + '</div>'));
    view = { act: function () { ox(i + 1); }, ox: function (v) { Core.record(x.id, v === x.a); ox(i, v); } };
  }
  function choiceSet(title, list, render) {
    page(title, '<div class="cards">' + list.map(function (x, k) { return '<button type="button" class="card" data-set="' + k + '"><b>' + E(x.label) + '</b><span>' + E(x.sub) + '</span></button>'; }).join('') + '</div>');
    view = { set: render };
  }
  function versus() {
    choiceSet('개념 구분', VERSUS.map(function (v) { return { label: v.names.join(' vs '), sub: sname(v.s) }; }), function (k) {
      var v = VERSUS[k], i = 0, miss = 0, msg = '';
      (function draw() {
        if (i >= v.items.length) { Core.record(v.id, !miss); page('개념 구분', '<p class="score">' + (miss ? '실수 ' + miss + '번' : '전부 맞혔어요') + '</p>' + link('학습 도구 홈', '')); return; }
        page('개념 구분', '<p class="meta">' + (i + 1) + ' / ' + v.items.length + '</p><div class="q">' + E(v.items[i][0]) + '</div><div class="row">' + btn(E(v.names[0]), 'data-ans="0"') + btn(E(v.names[1]), 'data-ans="1"') + '</div><p class="hint" role="status">' + E(msg) + '</p>');
        view = { ans: function (a) { if (a === v.items[i][1]) { i++; msg = '정답!'; } else { miss++; msg = '다시 생각해 보세요.'; } draw(); } };
      })();
    });
  }
  function triage() {
    choiceSet('사고 대응', TRIAGE.map(function (t) { return { label: t.title, sub: sname(t.s) }; }), function (k) {
      var c = TRIAGE[k], i = 0, miss = 0;
      (function draw(pick) {
        if (i >= c.steps.length) { Core.record(c.id, !miss); page('사고 대응', '<p class="score">' + (miss ? '실수 ' + miss + '번' : '완벽한 대응') + '</p>' + link('학습 도구 홈', '')); return; }
        var st = c.steps[i], ok = pick === st.a;
        page(E(c.title), '<p class="meta">' + (i + 1) + ' / ' + c.steps.length + '</p><div class="q">' + E(st.q) + '</div><div class="opts">' + st.o.map(function (o, j) { return '<button type="button" class="opt" data-ans="' + j + '"' + (ok ? ' disabled' : '') + '>' + E(o) + '</button>'; }).join('') + '</div>' +
          (pick == null ? '' : '<div class="ex" role="status"><b>' + (ok ? '정답' : '다시 골라 보세요') + '</b> ' + (ok ? E(st.e) : '') + '</div>' + (ok ? '<div class="row">' + btn('다음', 'data-do', 'primary') + '</div>' : '')));
        view = { ans: function (a) { if (a !== st.a) miss++; draw(a); }, act: function () { i++; draw(); } };
      })();
    });
  }
  function logs(i, pick) {
    i = i || 0;
    if (i >= LOGS.length) return page('로그 분석', '<p class="score">끝!</p>' + link('학습 도구 홈', ''));
    var l = LOGS[i], done = pick != null;
    page('로그 분석', '<p class="meta">' + (i + 1) + ' / ' + LOGS.length + ' · ' + E(l.t) + '</p><pre>' + E(l.lines.join('\n')) + '</pre><div class="q">' + E(l.q) + '</div><div class="opts">' +
      l.o.map(function (o, j) { return '<button type="button" class="opt' + (done && j === l.a ? ' right' : done && j === pick ? ' wrong' : '') + '" data-ans="' + j + '"' + (done ? ' disabled' : '') + '>' + E(o) + (done && j === l.a ? ' <em>✓ 정답</em>' : done && j === pick ? ' <em>✕ 내 선택</em>' : '') + '</button>'; }).join('') + '</div>' +
      (done ? '<div class="ex" role="status">' + E(l.e) + '</div><div class="row">' + btn('다음', 'data-do', 'primary') + '</div>' : ''));
    view = { ans: function (a) { Core.record(l.id, a === l.a); logs(i, a); }, act: function () { logs(i + 1); } };
  }
  function field() {
    var order = Core.shuffled(LOGX), i = 0;
    (function draw(st) {
      if (i >= order.length) return page('실무형 3단', '<p class="score">끝!</p>' + link('학습 도구 홈', ''));
      var l = order[i]; st = st || { step: 1, ok: true, name: '', line: null, res: null, text: '' };
      var h = '<p class="meta">' + (i + 1) + ' / ' + order.length + ' · ' + sname(l.s) + ' · ' + E(l.t) + '</p><div class="lines">' + l.lines.map(function (t, k) {
        var c = st.step > 2 ? (k === l.line ? ' right' : k === st.line ? ' wrong' : '') : '';
        return '<button type="button" class="line' + c + '"' + (st.step === 2 ? ' data-ans="' + k + '"' : ' disabled') + '><i>' + (k + 1) + '</i>' + E(t) + '</button>';
      }).join('') + '</div>';
      if (st.step === 1) h += '<div class="q">① 무슨 공격 또는 문제인가요? (짧게)</div><form data-field><input name="ans" autocomplete="off" placeholder="예: ○○ 공격"><button type="submit" class="tb primary">확인</button></form>';
      if (st.step > 1) h += '<p>① ' + E(st.name) + '</p>';
      if (st.step === 2) h += '<div class="q">② 그렇게 판단한 근거가 되는 줄을 누르세요.</div>';
      if (st.step >= 3) h += '<p>② 근거는 ' + (l.line + 1) + '번째 줄 — ' + (st.line === l.line ? '맞혔어요.' : '다른 줄을 골랐어요.') + '</p>';
      if (st.step === 3) h += '<div class="q">③ 조치 방법 두 가지를 쓰세요.</div><form data-field><textarea name="ans" rows="4"></textarea><button type="submit" class="tb primary">채점</button></form>';
      if (st.step === 4) h += '<div class="ex" role="status"><b>' + (st.ok ? '세 단계 모두 통과' : '복습 대상에 담았어요') + '</b><br>모범 조치: ' + E(l.e) + '</div>' + markBox(l.id) + '<div class="row">' + btn('다음', 'data-do', 'primary') + '</div>';
      page('실무형 3단', h);
      view = {
        ans: function (k) { st.line = k; if (k !== l.line) st.ok = false; st.step = 3; draw(st); },
        act: function () { i++; draw(); },
        field: function (text) {
          if (!text.trim()) return;
          if (st.step === 1) {
            Core.judge({ type: 'short', q: l.t + ' — 무슨 공격 또는 문제인가?', ans: l.ans, e: '' }, text, function (r) { st.name = text; if (!r.ok) st.ok = false; st.step = 2; draw(st); });
          } else {
            Core.judge({ type: 'essay', q: l.t + ' — 조치 방법 두 가지', keys: [], e: l.e }, text, function (r) {
              if (!r.ok) st.ok = false;
              Core.record(l.id, st.ok ? true : (r.partial ? 'p' : false), { text: text }); st.step = 4; draw(st);
            });
          }
        }
      };
    })();
  }
  function pairs() {
    choiceSet('짝맞추기', SUBJECTS.map(function (s) { return { label: s.name, sub: PAIRS[s.id].length + '쌍' }; }), function (k) {
      var P = PAIRS[k + 1], right = Core.shuffled(P.map(function (p) { return p[1]; }));
      page('짝맞추기', '<form data-pairs>' + P.map(function (p, j) { return '<label class="pair"><b>' + E(p[0]) + '</b><select name="p' + j + '"><option value="">설명 고르기</option>' + right.map(function (d) { return '<option>' + E(d) + '</option>'; }).join('') + '</select><span></span></label>'; }).join('') + '<div class="row"><button type="submit" class="tb primary">채점</button></div></form>');
      view = { pairs: function (f) { [].forEach.call(f.querySelectorAll('.pair'), function (el, j) { el.querySelector('span').textContent = el.querySelector('select').value === P[j][1] ? '✓ 정답' : '✕ 정답: ' + P[j][1]; }); } };
    });
  }
  function orders() {
    choiceSet('순서 맞추기', ORDERS.map(function (o) { return { label: o.t, sub: sname(o.s) }; }), function (k) {
      var o = ORDERS[k], pool = shuffle(o.steps), done = 0, miss = 0, msg = '';
      (function draw() {
        if (done === o.steps.length) Core.record(o.id, !miss);
        page(E(o.t), '<ol class="ord">' + o.steps.slice(0, done).map(function (s) { return '<li>' + E(s) + '</li>'; }).join('') + '</ol>' +
          (done === o.steps.length ? '<p class="score">' + (miss ? '완성 · 실수 ' + miss + '번' : '한 번에 완성') + '</p>' + link('학습 도구 홈', '') :
            '<div class="q">다음 순서는?</div><div class="opts">' + pool.filter(function (s) { return o.steps.indexOf(s) >= done; }).map(function (s) { return '<button type="button" class="opt" data-ans="' + o.steps.indexOf(s) + '">' + E(s) + '</button>'; }).join('') + '</div><p class="hint" role="status">' + E(msg) + '</p>'));
        view = { ans: function (j) { if (j === done) { done++; msg = ''; } else { miss++; msg = '그 단계는 조금 뒤예요.'; } draw(); } };
      })();
    });
  }
  function calc() {
    choiceSet('계산 훈련', CALC.kinds.map(function (t) { return { label: t, sub: '무한 출제' }; }), function (k) {
      (function draw(it, text) {
        it = it || CALC.make(k); var done = text != null;
        page('계산 훈련 · ' + E(CALC.kinds[k]), '<div class="q">' + E(it.q) + '</div><form data-calc><input name="ans" autocomplete="off" value="' + E(text || '') + '"' + (done ? ' readonly' : '') + '>' + (done ? '' : '<button type="submit" class="tb primary">확인</button>') + '</form>' +
          (done ? '<div class="ex" role="status"><b>' + (CALC.check(it, text) ? '정답' : '오답 · 정답 ' + E(it.ans)) + '</b> ' + E(it.e) + '</div><div class="row">' + btn('다음 문제', 'data-do', 'primary') + '</div>' : ''));
        view = { calc: function (t) { if (t.trim() && !done) draw(it, t); }, act: function () { draw(); } };
      })();
    });
  }
  function cmds() {
    var pool = Core.shuffled(CMDS), i = 0;
    (function draw(res, text) {
      if (i >= pool.length) return page('명령어 빈칸', '<p class="score">끝!</p>' + link('학습 도구 홈', ''));
      var q = pool[i];
      page('명령어 빈칸', '<p class="meta">' + (i + 1) + ' / ' + pool.length + '</p><div class="q">' + E(q.q) + '</div><pre>' + E(q.code) + '</pre><form data-cmd><input name="ans" autocomplete="off" spellcheck="false" value="' + E(text || '') + '"' + (res ? ' readonly' : '') + '>' + (res ? '' : '<button type="submit" class="tb primary">확인</button>') + '</form>' +
        (res ? '<div class="ex" role="status"><b>' + (res.ok ? '정답' : '오답 · 정답 ' + E(q.ans[0])) + '</b> ' + E(q.e) + '</div><div class="row">' + btn('다음', 'data-do', 'primary') + '</div>' : ''));
      view = { cmd: function (t) { if (res || !t.trim()) return; Core.judge(q, t, function (r) { Core.record(q.id, r.ok); draw(r, t); }); }, act: function () { i++; draw(); } };
    })();
  }

  /* ───── 검색 · 북마크 ───── */
  function search() {
    page('검색', '<input class="find" type="search" data-find placeholder="예: OCSP, umask, 72시간" aria-label="검색어"><div id="hits" aria-live="polite"></div>');
    app.querySelector('[data-find]').focus();
  }
  function find(text) {
    var k = text.trim().toLowerCase(), out = app.querySelector('#hits');
    if (!k) { out.innerHTML = ''; return; }
    function has(s) { return String(s).toLowerCase().indexOf(k) >= 0; }
    var h = '', n = 0;
    SUBJECTS.forEach(function (s) { s.topics.forEach(function (t) { t.pts.forEach(function (p) {
      if (has(t.t) || has(p)) { n++; h += '<a class="hitrow" href="#notes/' + s.id + '/' + encodeURIComponent(t.t) + '"><small>개념 · ' + E(t.t) + '</small>' + E(p) + '</a>'; }
    }); }); });
    MCQ.concat(PRA).forEach(function (q) {
      var ans = q.o ? q.o[q.a] : q.type === 'short' ? q.ans[0] : '';
      if (has(q.q) || has(q.e) || (q.o && q.o.some(has)) || has(ans)) { n++; h += '<details class="item"><summary><small>' + (q.o ? '객관식' : q.type === 'short' ? '단답' : '서술') + '</small> ' + E(q.q) + '</summary>' + (ans ? '<p><b>정답: ' + E(ans) + '</b></p>' : '') + '<p>' + E(q.e) + '</p></details>'; }
    });
    out.innerHTML = '<p class="meta">' + n + '건</p>' + h;
  }
  function marksPage() {
    var m = marks(), ids = Object.keys(m).filter(item);
    page('북마크', (ids.length ? '<div class="row">' + btn('이 ' + ids.length + '문제 풀기', 'data-run="marks:0"', 'primary') + '</div>' : '<p>문제를 푼 뒤 ☆ 북마크를 누르면 여기에 모여요.</p>') +
      ids.map(function (id) { var q = item(id); return '<details class="item"><summary>' + E(q.q || q.t) + '</summary><p>' + E(q.e) + '</p>' + markBox(id) + '</details>'; }).join(''));
  }

  /* ───── 백업 · 화면 설정 ───── */
  function dataPage() {
    var p = Core.prefs();
    page('기록 백업 · 화면 설정', '<h2>학습 기록</h2><p>기록은 이 브라우저에만 저장돼요. 브라우저 데이터를 지우거나 PC를 바꾸기 전에 내보내 두세요.</p><div class="row">' + btn('JSON으로 내보내기', 'data-export', 'primary') + '<label class="tb">가져오기<input type="file" accept=".json,application/json" data-import hidden></label></div><p class="hint" id="msg" role="status"></p>' +
      '<h2>화면 설정</h2><label class="opt-line"><input type="checkbox" data-pref="focus"' + (p.focus ? ' checked' : '') + '> 집중 모드 (모든 컨셉에서 애니메이션과 화면 효과를 끔)</label>');
  }

  function route() {
    clearInterval(timer);
    var h = location.hash.slice(1).split('/'), r = h[0];
    var R = { '': home, resume: run, mock: mockIntro, ox: ox, versus: versus, triage: triage, logs: logs, field: field, pairs: pairs, orders: orders, calc: calc, cmds: cmds, weak: weak, search: search, marks: marksPage, data: dataPage,
      practice: function () { subjectMenu('과목별 객관식', MCQ, 'mcq'); }, written: function () { subjectMenu('실기 단답·서술', PRA, 'pra'); },
      review: function () { startRun('오늘의 복습', Core.due(MCQ.concat(PRA))); },
      wrong: function () { wrongPage(h[1]); }, notes: function () { notes(h[1], h[2] && decodeURIComponent(h[2])); } };
    view = {};
    (R.hasOwnProperty(r) ? R[r] : home)();
  }
  function runKey(spec) {
    var i = spec.indexOf(':'), k = spec.slice(0, i), v = spec.slice(i + 1);
    function subj(list) { return list.filter(function (q) { return v === '0' || q.s === +v; }); }
    function bad(list) { return list.filter(function (q) { var r = Core.rec(q.id); return r && r.last !== 'r'; }); }
    if (k === 'mcq') return startRun(v === '0' ? '객관식 전체' : sname(+v), subj(MCQ));
    if (k === 'pra') return startRun(v === '0' ? '실기 전체' : sname(+v) + ' 실기', subj(PRA));
    if (k === 'topic') return startRun(v, MCQ.filter(function (q) { return q.topic === v; }));
    if (k === 'marks') return startRun('북마크', Object.keys(marks()).map(item).filter(function (q) { return q && !q.lines; }));
    if (k === 'wrong') {
      if (v === 'mcq') return startRun('객관식 오답', bad(MCQ));
      return startRun(v === 'short' ? '단답형 오답' : '서술형 오답', bad(PRA.filter(function (q) { return q.type === v; })));
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    app = document.getElementById('app');
    app.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      var d = b.dataset;
      if (d.run) return runKey(d.run);
      if (d.pick != null) return view.pick(+d.pick);
      if (b.hasAttribute('data-next')) return view.advance();
      if (b.hasAttribute('data-mockstart')) return mockStart();
      if (d.mpick != null) return view.mpick(+d.mpick);
      if (d.mgo != null) return view.mgo(+d.mgo);
      if (b.hasAttribute('data-mflag')) return view.mflag();
      if (b.hasAttribute('data-mend')) return view.mend();
      if (d.ox != null) return view.ox(+d.ox);
      if (d.ans != null) return view.ans(+d.ans);
      if (d.set != null) return view.set(+d.set);
      if (b.hasAttribute('data-do')) return view.act();
      if (d.mark) {
        var m = marks(); m[d.mark] = { memo: b.closest('.mark').querySelector('textarea').value.slice(0, 2000) }; Core.local('marks', m);
        b.closest('.mark').querySelector('summary').textContent = '★ 북마크됨 · 저장했어요'; return;
      }
      if (d.unmark) { var x = marks(); delete x[d.unmark]; Core.local('marks', x); b.closest('.mark').querySelector('summary').textContent = '☆ 북마크를 해제했어요'; return; }
      if (b.hasAttribute('data-export')) {
        var a = document.createElement('a'), url = URL.createObjectURL(new Blob([Core.exportData()], { type: 'application/json' }));
        a.href = url; a.download = '정보보안기사-학습기록-' + Core.today() + '.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      }
    });
    app.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, t = f.elements.ans && f.elements.ans.value;
      if (f.hasAttribute('data-written')) view.submit(t);
      else if (f.hasAttribute('data-field')) view.field(t);
      else if (f.hasAttribute('data-calc')) view.calc(t);
      else if (f.hasAttribute('data-cmd')) view.cmd(t);
      else if (f.hasAttribute('data-pairs')) view.pairs(f);
    });
    app.addEventListener('input', function (e) { if (e.target.hasAttribute('data-find')) find(e.target.value); });
    app.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-unsure')) view.unsure = t.checked;
      else if (t.hasAttribute('data-exam')) { Core.local('tools.examdate', t.value); home(); }
      else if (t.dataset.pref) { Core.prefs(t.dataset.pref, t.checked); }
      else if (t.hasAttribute('data-import') && t.files[0]) {
        t.files[0].text().then(function (s) {
          var obj = JSON.parse(s);
          if (!confirm('지금 기록을 이 파일 내용으로 바꿀까요?')) return;
          Core.importData(obj); document.getElementById('msg').textContent = '가져왔어요.';
        }).catch(function (err) { document.getElementById('msg').textContent = '가져오지 못했어요: ' + err.message; });
      }
    });
    document.addEventListener('keydown', function (e) {
      if (!keys || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.jd-scrim') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
      keys(e);
    });
    window.addEventListener('hashchange', route);
    route();
  });
})();
