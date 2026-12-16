/* core.js — 컨셉과 무관한 공통부: 컨셉 선택/전환, 진행 기록, 문제 세션, 컨셉 모듈 로드
   (화면 구조와 학습 콘텐츠의 표현은 concepts/<id>.js 가 전부 직접 만든다) */
(function () {
  var KEY = 'secstudy.v1';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  var S = load(); S.rec = S.rec || {}; S.days = S.days || [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function key(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  var Core = window.Core = {};
  window.Concepts = window.Concepts || {};
  Core.params = new URLSearchParams(location.search);

  /* ── 컨셉 선택 ── */
  function find(id) { return CONCEPTS.filter(function (c) { return c.id === id && c.ready; })[0]; }
  var urlC = Core.params.get('c');
  if (urlC && find(urlC)) { S.concept = urlC; save(); }
  Core.concept = find(S.concept) || find('cyber');
  Core.setConcept = function (id) {
    if (!find(id)) return;
    S.concept = id; save();
    var p = new URLSearchParams(location.search); p.delete('c');
    var q = p.toString();
    location.href = location.pathname.split('/').pop() + (q ? '?' + q : '');
  };

  /* 선택된 컨셉의 CSS/JS만 불러온다 (document.write 로 순서 보장) */
  document.documentElement.className = 'c-' + Core.concept.id;
  document.title = Core.concept.name + ' · 정보보안기사';
  document.write('<link rel="stylesheet" href="concepts/' + Core.concept.id + '.css">' +
                 '<script src="concepts/' + Core.concept.id + '.js"><\/script>');

  /* ── 진행 기록: 문제 id 기준이라 컨셉을 바꿔도 이어진다 ── */
  Core.record = function (id, right) {
    var r = S.rec[id] || (S.rec[id] = { r: 0, w: 0 });
    if (right) r.r++; else r.w++;
    r.last = right ? 'r' : 'w';
    var t = key(new Date()); if (S.days.indexOf(t) < 0) S.days.push(t);
    save();
  };
  Core.stats = function (sid) {
    var qs = QB.filter(function (q) { return !sid || q.s === sid; });
    var tried = qs.filter(function (q) { return S.rec[q.id]; });
    var right = qs.filter(function (q) { return S.rec[q.id] && S.rec[q.id].last === 'r'; });
    return { total: qs.length, tried: tried.length, right: right.length,
             pct: tried.length ? Math.round(right.length / tried.length * 100) : null };
  };
  Core.last = function (id) { return S.rec[id] ? S.rec[id].last : null; };
  Core.wrong = function () { return QB.filter(function (q) { return S.rec[q.id] && S.rec[q.id].last === 'w'; }); };
  var STEPS = [0, 50, 130, 240, 380];
  Core.rank = function (names) {
    var xp = (Core.stats().right + Core.drillStats().right) * 10, i = 0;
    STEPS.forEach(function (s, k) { if (xp >= s) i = k; });
    var next = i < STEPS.length - 1 ? STEPS[i + 1] : null;
    return { idx: i, name: names[i], xp: xp, from: STEPS[i], next: next, nextName: next != null ? names[i + 1] : null,
             pct: next == null ? 100 : Math.round((xp - STEPS[i]) / (next - STEPS[i]) * 100), steps: STEPS, names: names };
  };
  Core.streak = function () {
    var d = new Date(), n = 0;
    if (S.days.indexOf(key(d)) < 0) d.setDate(d.getDate() - 1);
    while (S.days.indexOf(key(d)) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  Core.reset = function () { S.rec = {}; S.days = []; S.local = {}; save(); };
  /* 컨셉 전용 상태(열린 단서, 클리어한 층 등). 값을 주면 저장, 안 주면 읽기 */
  Core.local = function (k, v) { S.local = S.local || {}; if (v === undefined) return S.local[k]; S.local[k] = v; save(); };

  /* ── 문제 표현: 컨셉이 stem/해설을 자기 세계관으로 덮어쓴다 (정답·보기 순서는 공통) ──
     QX = { 's1-01': ['컨셉식 지문', '컨셉식 해설'], ... } */
  Core.view = function (q, QX) {
    var x = (QX && QX[q.id]) || [];
    return { id: q.id, s: q.s, topic: q.topic, o: q.o, a: q.a, q: x[0] || q.q, e: x[1] || q.e, base: x[1] ? q.e : '' };
  };
  Core.session = function (keyArg, QX) {
    var pool = keyArg === 'wrong' ? Core.wrong() : QB.filter(function (q) { return q.s === +keyArg; });
    var ss = { pool: pool, i: 0, hits: 0, picked: null, QX: QX,
      cur: function () { return this.i < pool.length ? Core.view(pool[this.i], QX) : null; },
      done: function () { return this.i >= pool.length; },
      answer: function (n) {
        if (this.picked != null) return null;
        this.picked = n; var ok = n === pool[this.i].a;
        Core.record(pool[this.i].id, ok); if (ok) this.hits++; return ok;
      },
      next: function () { this.i++; this.picked = null; } };
    return ss;
  };

  /* ── 실기(직접 입력) 세션: 채점 로직만 공통, 화면은 컨셉이 만든다 ── */
  Core.esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  function norm(t) { return String(t).toLowerCase().replace(/[\s\-_\/()'"]/g, ''); }
  Core.grade = function (item, text) {
    if (item.type === 'short') return { ok: item.ans.some(function (a) { return norm(a) === norm(text); }) };
    var t = norm(text), hit = [], miss = [];
    item.keys.forEach(function (g) { (g.some(function (k) { return t.indexOf(norm(k)) >= 0; }) ? hit : miss).push(g[0]); });
    return { ok: hit.length >= Math.ceil(item.keys.length * 2 / 3), hit: hit.length, total: item.keys.length, miss: miss };
  };
  Core.drill = function (sid) {
    /* 아직 못 맞힌 문제를 앞으로 */
    var pool = PB.filter(function (p) { return p.s === +sid; });
    pool.sort(function (a, b) { return (Core.last(a.id) === 'r') - (Core.last(b.id) === 'r'); });
    return { pool: pool, i: 0, hits: 0, res: null, text: '', sid: +sid,
      cur: function () { return pool[this.i]; },
      done: function () { return this.i >= pool.length; },
      check: function (text) {
        if (this.res || !String(text).trim()) return null;
        this.text = text; this.res = Core.grade(pool[this.i], text);
        Core.record(pool[this.i].id, this.res.ok); if (this.res.ok) this.hits++; return this.res;
      },
      next: function () { this.i++; this.res = null; this.text = ''; } };
  };
  Core.drillStats = function (sid) {
    var qs = PB.filter(function (p) { return !sid || p.s === sid; });
    return { total: qs.length, right: qs.filter(function (p) { return Core.last(p.id) === 'r'; }).length };
  };

  /* ── 컨셉 선택창 (컨셉과 무관한 중립 UI. 각 컨셉 화면이 버튼만 자기 스타일로 만든다) ── */
  Core.openPicker = function () {
    var cur = Core.concept.id, ready = CONCEPTS.filter(function (c) { return c.ready; }).length;
    var tiles = CONCEPTS.map(function (c, i) {
      return '<button type="button" class="pk-tile' + (c.id === cur ? ' cur' : '') + '" data-id="' + c.id + '"' + (c.ready ? '' : ' disabled') + '>' +
        '<i style="background:' + c.color + '"></i><span class="pk-no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<b>' + c.name + '</b><em>' + c.tagline + '</em>' +
        '<span class="pk-fmt">' + c.format + '</span>' +
        '<span class="pk-tag">' + (c.ready ? (c.id === cur ? '현재 컨셉' : '선택') : '준비중') + '</span></button>';
    }).join('');
    var box = document.createElement('div');
    box.className = 'pk-scrim';
    box.innerHTML = '<div class="pk-box" role="dialog" aria-label="컨셉 선택"><div class="pk-head"><div><b>컨셉 선택</b>' +
      '<span>컨셉마다 화면·조작 방식·학습 콘텐츠의 표현이 모두 달라요. 풀이 기록과 오답은 그대로 이어집니다. (제작 완료 ' + ready + ' / ' + CONCEPTS.length + ')</span></div>' +
      '<button type="button" class="pk-x">닫기</button></div><div class="pk-grid">' + tiles + '</div></div>';
    function close() { box.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.className === 'pk-x') return close();
      var t = e.target.closest('.pk-tile');
      if (t && !t.disabled) Core.setConcept(t.dataset.id);
    });
    document.addEventListener('keydown', esc);
    document.body.appendChild(box);
  };
})();
