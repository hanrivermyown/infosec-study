/* boot.js — 선택된 컨셉 모듈에게 화면 전체를 맡긴다 */
(function () {
  var page = document.body.getAttribute('data-page');
  var mod = Concepts[Core.concept.id];
  if (!mod) { document.getElementById('app').textContent = '컨셉 모듈을 불러오지 못했어요.'; return; }
  mod[page](document.getElementById('app'));
})();
