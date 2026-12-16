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
  var TOOLS = !!window.TOOLS_PAGE;
  if (TOOLS) { document.documentElement.className = ''; document.title = '학습 도구 · 정보보안기사'; }
  Core.ready = function (cb) { Core._ready = cb; if (Core._loaded) cb(); };
  if (!TOOLS && document.head) {
    var wait = 2, done = function () { if (--wait === 0) { Core._loaded = true; if (Core._ready) Core._ready(); } };
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'concepts/' + Core.concept.id + '.css'; css.onload = css.onerror = done;
    var js = document.createElement('script'); js.src = 'concepts/' + Core.concept.id + '.js'; js.onload = js.onerror = done;
    document.head.appendChild(css); document.head.appendChild(js);
  }

  /* ── 화면 설정(집중 모드) ── */
  Core.prefs = function (k, v) {
    S.prefs = S.prefs || {};
    if (k !== undefined) { S.prefs[k] = v; save(); }
    document.documentElement.classList.toggle('focus-mode', !!S.prefs.focus);
    return S.prefs;
  };
  if (document.documentElement.classList) Core.prefs();

  /* ── 모든 컨셉 화면에 뜨는 '학습 도구' 버튼 ── */
  if (!TOOLS && document.addEventListener) document.addEventListener('DOMContentLoaded', function () {
    var a = document.createElement('a');
    a.className = 'tools-fab'; a.href = 'tools.html';
    var n = Core.due(QB.concat(PB)).length;
    a.textContent = '학습 도구' + (n ? ' · 복습 ' + n : '');
    document.body.appendChild(a);
  });

  /* ── 진행 기록: 문제 id 기준이라 컨셉을 바꿔도 이어진다 ── */
  /* right: true | false | 'p'(부분 정답). opt: { text: 내가 쓴 답, unsure: 헷갈림 }
     n = 연속 정답 수, due = 다음 복습일(라이트너 1·3·7·14·30일) */
  var GAPS = [1, 3, 7, 14, 30];
  Core.today = function () { return key(new Date()); };
  Core.record = function (id, right, opt) {
    opt = opt || {};
    var r = S.rec[id] || (S.rec[id] = { r: 0, w: 0 });
    var ok = right === true;
    if (ok) r.r++; else r.w++;
    r.last = ok ? 'r' : (right === 'p' ? 'p' : 'w');
    r.t = Date.now();
    if (ok && !opt.unsure) {
      r.n = (r.n || 0) + 1;
      var d = new Date(); d.setDate(d.getDate() + GAPS[Math.min(r.n, GAPS.length) - 1]); r.due = key(d);
    } else { r.n = 0; r.due = key(new Date()); }
    if (opt.text != null) r.text = String(opt.text).slice(0, 2000);
    var t = key(new Date()); if (S.days.indexOf(t) < 0) S.days.push(t);
    save();
  };
  Core.rec = function (id) { return S.rec[id] || null; };
  Core.due = function (list) {
    var t = key(new Date());
    return list.filter(function (q) { var r = S.rec[q.id]; return r && (r.due ? r.due <= t : r.last !== 'r'); });
  };
  Core.stats = function (sid) {
    var qs = QB.filter(function (q) { return !sid || q.s === sid; });
    var tried = qs.filter(function (q) { return S.rec[q.id]; });
    var right = qs.filter(function (q) { return S.rec[q.id] && S.rec[q.id].last === 'r'; });
    return { total: qs.length, tried: tried.length, right: right.length,
             pct: tried.length ? Math.round(right.length / tried.length * 100) : null };
  };
  Core.last = function (id) { return S.rec[id] ? S.rec[id].last : null; };
  /* 컨셉 오답노트용(객관식). 실기 오답은 학습 도구(tools.html)의 오답노트에서 본다 */
  Core.wrong = function () { return QB.filter(function (q) { return S.rec[q.id] && S.rec[q.id].last !== 'r'; }); };
  var STEPS = [0, 50, 130, 240, 380];
  Core.rank = function (names) {
    /* XP는 누적: 한 번이라도 맞힌 문제 수. 복습하다 틀려도 계급이 내려가지 않는다 */
    var xp = QB.concat(PB).filter(function (q) { var e = S.rec[q.id]; return e && e.r > 0; }).length * 10, i = 0;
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
  Core.reset = function () {
    try { localStorage.setItem(KEY + '.before-reset', JSON.stringify(S)); } catch (e) {}
    S.rec = {}; S.days = []; S.local = {}; save();
  };
  Core.exportData = function () { return JSON.stringify(S, null, 2); };
  Core.importData = function (obj) {
    if (!obj || typeof obj !== 'object' || !obj.rec || typeof obj.rec !== 'object' || Array.isArray(obj.rec)) throw new Error('학습 기록 파일이 아니에요.');
    var rec = {};
    Object.keys(obj.rec).forEach(function (id) {
      var x = obj.rec[id];
      if (!/^[\w-]+$/.test(id) || id === '__proto__' || !x || typeof x !== 'object') return;
      var e = { r: +x.r || 0, w: +x.w || 0, last: ['r', 'w', 'p'].indexOf(x.last) >= 0 ? x.last : 'w', n: +x.n || 0, t: +x.t || 0 };
      if (/^\d{4}-\d{2}-\d{2}$/.test(x.due)) e.due = x.due;
      if (typeof x.text === 'string') e.text = x.text.slice(0, 2000);
      rec[id] = e;
    });
    try { localStorage.setItem(KEY + '.before-import', JSON.stringify(S)); } catch (e) {}
    S.rec = rec;
    S.days = Array.isArray(obj.days) ? obj.days.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }) : [];
    S.local = obj.local && typeof obj.local === 'object' && !Array.isArray(obj.local) ? obj.local : {};
    save();
  };
  /* 컨셉 전용 상태(열린 단서, 클리어한 층 등). 값을 주면 저장, 안 주면 읽기 */
  Core.local = function (k, v) { S.local = S.local || {}; if (v === undefined) return S.local[k]; S.local[k] = v; save(); };

  /* ── 문제 표현: 컨셉이 stem/해설을 자기 세계관으로 덮어쓴다 (정답·보기 순서는 공통) ──
     QX = { 's1-01': ['컨셉식 지문', '컨셉식 해설'], ... } */
  Core.shuffled = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  /* 문제 객체 안에서 보기 순서와 정답 번호를 함께 바꾼다. 모든 화면이 같은 객체를 보므로 일관된다 */
  Core.shuffleOptions = function (q) {
    var idx = Core.shuffled(q.o.map(function (_, i) { return i; }));
    q.o = idx.map(function (i) { return q.o[i]; });
    if (q.why) q.why = idx.map(function (i) { return q.why[i]; });
    q.a = idx.indexOf(q.a);
    return q;
  };
  QB.forEach(Core.shuffleOptions);
  Core.view = function (q, QX) {
    var x = (QX && QX[q.id]) || [];
    return { id: q.id, s: q.s, topic: q.topic, o: q.o, a: q.a, q: x[0] || q.q, e: x[1] || q.e, base: x[1] ? q.e : '' };
  };
  /* opt.ordered: 문제 순서가 지도·자물쇠 위치와 묶인 컨셉용 (보기만 섞는다) */
  Core.session = function (keyArg, QX, opt) {
    var pool = keyArg === 'wrong' ? Core.wrong() : QB.filter(function (q) { return q.s === +keyArg; });
    pool.forEach(Core.shuffleOptions);
    if (!(opt && opt.ordered)) pool = Core.shuffled(pool);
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
  /* 단답 후보: 원문 / 괄호 밖 / 괄호 안, 각각 끝의 군더더기(입니다, 데몬 …)를 뗀 것 */
  var TAIL = /(입니다|이에요|예요|이다|임|요|[.!。]|데몬|서비스|공격|기법|방식|모드)$/;
  function candidates(text) {
    var raw = String(text).trim(), seeds = [raw], out = [];
    var m = raw.match(/^([^(（]+)[(（]([^)）]+)[)）](.*)$/);
    if (m) seeds.push(m[1] + m[3], m[2]);
    seeds.forEach(function (s) {
      var cur = s.trim();
      for (var k = 0; k < 4 && cur; k++) {
        out.push(norm(cur));
        var next = cur.replace(TAIL, '').trim();
        if (next === cur) break;
        cur = next;
      }
    });
    return out;
  }
  Core.grade = function (item, text) {
    if (item.type === 'short') {
      var c = candidates(text);
      return { ok: item.ans.some(function (a) { return c.indexOf(norm(a)) >= 0; }) };
    }
    var t = norm(text), hit = [], miss = [];
    item.keys.forEach(function (g) { (g.some(function (k) { return t.indexOf(norm(k)) >= 0; }) ? hit : miss).push(g[0]); });
    return { ok: hit.length >= Math.ceil(item.keys.length * 2 / 3), hit: hit.length, total: item.keys.length, miss: miss };
  };
  /* 최종 판정. 단답 자동 정답이면 바로, 그 밖(서술형 전부·단답 불일치)은 모범답안을 보여 주고 직접 채점받는다.
     cb({ ok, partial, hit, total, miss }) */
  Core.judge = function (item, text, cb) {
    var auto = Core.grade(item, text), short = item.type === 'short';
    if (short && auto.ok) return cb(auto);
    if (document.querySelector('.jd-scrim')) return;
    var box = document.createElement('div');
    box.className = 'pk-scrim jd-scrim';
    var key = short ? '<b>' + Core.esc(item.ans[0]) + '</b><br>' + Core.esc(item.e) : Core.esc(item.e);
    var hint = short ? '' : '<p class="jd-hint">참고 핵심어 ' + auto.hit + '/' + auto.total + (auto.miss.length ? ' · 안 보이는 것: ' + Core.esc(auto.miss.join(', ')) : '') + '<br>핵심어가 있어도 뜻이 반대일 수 있어요. 문장을 직접 비교해 주세요.</p>';
    box.innerHTML = '<div class="pk-box jd-box" role="dialog" aria-modal="true" aria-label="채점"><b class="jd-t">' + (short ? '표기가 정답 목록과 달라요' : '모범답안과 비교해 직접 채점해 주세요') + '</b>' +
      '<p class="jd-q">' + Core.esc(item.q) + '</p><label>내 답</label><div class="jd-a">' + Core.esc(text) + '</div><label>' + (short ? '정답' : '모범답안') + '</label><div class="jd-a key">' + key + '</div>' + hint +
      '<div class="jd-btns">' + (short
        ? '<button type="button" data-v="w">틀렸어요</button><button type="button" data-v="r">내 답도 정답</button>'
        : '<button type="button" data-v="w">틀림</button><button type="button" data-v="p">부분 정답</button><button type="button" data-v="r">맞음</button>') + '</div></div>';
    function close() { box.remove(); document.removeEventListener('keydown', onKey, true); }
    function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
    box.addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('[data-v]'); if (!b) return;
      close();
      var v = b.dataset.v;
      cb({ ok: v === 'r', partial: v === 'p', hit: auto.hit, total: auto.total, miss: auto.miss || [] });
    });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(box);
    box.querySelector('[data-v]').focus();
  };
  Core.drill = function (sid) {
    /* 아직 못 맞힌 문제를 앞으로 */
    var pool = PB.filter(function (p) { return p.s === +sid; });
    pool.sort(function (a, b) { return (Core.last(a.id) === 'r') - (Core.last(b.id) === 'r'); });
    return { pool: pool, i: 0, hits: 0, res: null, text: '', sid: +sid,
      cur: function () { return pool[this.i]; },
      done: function () { return this.i >= pool.length; },
      check: function (text, cb) {
        if (this.res || !String(text).trim()) return;
        var self = this, item = pool[this.i];
        this.text = text;
        Core.judge(item, text, function (res) {
          if (self.res || pool[self.i] !== item) return;
          self.res = res;
          Core.record(item.id, res.partial ? 'p' : res.ok, { text: text });
          if (res.ok) self.hits++;
          cb(res);
        });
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
    var tile = function (c) {
      var i = CONCEPTS.indexOf(c);
      return '<button type="button" class="pk-tile' + (c.id === cur ? ' cur' : '') + '" data-id="' + c.id + '"' + (c.ready ? '' : ' disabled') + '>' +
        '<i style="background:' + c.color + '"></i><span class="pk-no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<b>' + c.name + '</b><em>' + c.tagline + '</em>' +
        '<span class="pk-fmt">' + c.format + '</span>' +
        '<span class="pk-tag">' + (c.ready ? (c.id === cur ? '현재 컨셉' : '선택') : '준비중') + '</span></button>';
    };
    var tiles = CONCEPTS.filter(function (c) { return c.ready; }).map(tile).join('');
    var soon = CONCEPTS.filter(function (c) { return !c.ready; });
    var rest = soon.length ? '<details class="pk-soon"><summary>준비중인 컨셉 ' + soon.length + '개</summary><div class="pk-grid">' + soon.map(tile).join('') + '</div></details>' : '';
    var box = document.createElement('div');
    box.className = 'pk-scrim';
    box.innerHTML = '<div class="pk-box" role="dialog" aria-label="컨셉 선택"><div class="pk-head"><div><b>컨셉 선택</b>' +
      '<span>컨셉마다 화면·조작 방식·학습 콘텐츠의 표현이 모두 달라요. 풀이 기록과 오답은 그대로 이어집니다. (제작 완료 ' + ready + ' / ' + CONCEPTS.length + ')</span></div>' +
      '<button type="button" class="pk-x">닫기</button></div><div class="pk-grid">' + tiles + '</div>' + rest + '</div>';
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
