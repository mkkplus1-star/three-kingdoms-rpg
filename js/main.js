/* ============================================================
   삼국지 · 장수열전 — 시작점
   ============================================================ */
(function (global) {
  'use strict';
  function boot() {
    try {
      global.UI.init();
    } catch (e) {
      console.error('boot error', e);
      const el = document.getElementById('screen-title');
      if (el) el.innerHTML = '<div style="padding:40px;color:#d9615a">게임을 시작할 수 없습니다: ' + (e && e.message) + '</div>';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
