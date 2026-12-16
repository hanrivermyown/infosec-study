#!/usr/bin/env node
/* 문제 데이터 검증.  사용법: node tools/validate.js */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
global.window = global; global.location = { search: '' };
global.localStorage = { getItem() { return null; }, setItem() {} };
global.document = { createElement() { return {}; }, head: { appendChild() {} }, write() {}, documentElement: {}, addEventListener() {}, readyState: 'loading' };
for (const f of ['questions', 'practical', 'advanced', 'more', 'extra', 'concepts']) eval.call(null, fs.readFileSync(path.join(root, 'data', f + '.js'), 'utf8'));
eval.call(null, fs.readFileSync(path.join(root, 'js/core.js'), 'utf8'));
Core.shuffleOptions = q => q; // 원본 순서 그대로 검사
const raw = [...fs.readFileSync(path.join(root, 'data/questions.js'), 'utf8').matchAll(/\ba:(\d)/g)].map(m => +m[1]);
eval.call(null, fs.readFileSync(path.join(root, 'data/bank.js'), 'utf8'));
const errs = [], warns = [], seen = new Set();
const all = [...QB, ...QBX, ...PB, ...PBX, ...LOGS, ...LOGX, ...OX, ...VERSUS, ...TRIAGE, ...ORDERS, ...CMDS];
for (const q of all) { if (seen.has(q.id)) errs.push('id 중복: ' + q.id); seen.add(q.id); }
for (const q of [...QB, ...QBX]) {
  if (!(q.o.length === 4 && q.a >= 0 && q.a < 4)) errs.push(q.id + ': 보기 4개/정답 범위 오류');
  if (new Set(q.o).size !== q.o.length) errs.push(q.id + ': 보기 중복');
  if (!q.e) errs.push(q.id + ': 해설 누락');
  if (/[①②③④]번/.test(q.e)) errs.push(q.id + ': 해설이 보기 번호를 직접 언급 (섞으면 틀어짐)');
}
const topics = new Set(SUBJECTS.flatMap(s => s.topics.map(t => t.t)));
for (const q of QB) if (!topics.has(q.topic)) errs.push(q.id + ': SUBJECTS에 없는 topic ' + q.topic);
for (const p of [...PB, ...PBX]) {
  if (!p.e) errs.push(p.id + ': 해설/모범답안 누락');
  if (p.type === 'short' ? !(p.ans && p.ans.length) : !(p.keys && p.keys.length)) errs.push(p.id + ': 정답/핵심어 누락');
}
for (const l of LOGX) if (!(l.line >= 0 && l.line < l.lines.length) || !l.ans.length || !l.e) errs.push(l.id + ': 실무형 필드 오류');
for (const [id, m] of Object.entries(WHY)) {
  const q = QB.find(x => x.id === id);
  if (!q) { errs.push('WHY: 없는 문제 ' + id); continue; }
  for (const k of Object.keys(m)) if (!q.o.includes(k) || k === q.o[q.a]) errs.push('WHY ' + id + ': 오답 보기와 안 맞음 → ' + k);
}
const ids = new Set(QB.map(q => q.id));
for (const f of fs.readdirSync(path.join(root, 'concepts')).filter(f => f.endsWith('.js')))
  for (const m of fs.readFileSync(path.join(root, 'concepts', f), 'utf8').matchAll(/'(s\d-\d\d)'\s*:/g))
    if (!ids.has(m[1])) errs.push(f + ': 없는 문제 id를 가리키는 QX 키 ' + m[1]);
const dist = [0, 0, 0, 0]; raw.forEach(a => dist[a]++);
if (Math.max(...dist) / raw.length > 0.4) warns.push('questions.js 원본 정답 위치가 치우침 ' + dist.join('/') + ' (화면에서는 섞여 나옴)');
const c = (a, f) => a.filter(f || (() => true)).length;
console.log(`객관식 ${QB.length + QBX.length} (과목별 ${[1,2,3,4,5].map(s => c([...QB, ...QBX], q => q.s === s)).join('/')})`);
console.log(`단답 ${c([...PB, ...PBX], p => p.type === 'short')} · 서술 ${c([...PB, ...PBX], p => p.type === 'essay')} · 로그/실무형 ${LOGS.length + LOGX.length}`);
warns.forEach(w => console.log('주의: ' + w));
if (errs.length) { console.log('오류 ' + errs.length + '건\n- ' + errs.join('\n- ')); process.exit(1); }
console.log('오류 없음');
