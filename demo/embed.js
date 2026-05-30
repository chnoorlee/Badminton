/* embed.js — 各 Quest 页面共用。
   被 shell 以 iframe 嵌入时：隐藏自身手机外框/底栏并铺满，
   把横向滑动手势 / 左右方向键 通过 postMessage 转发给 shell 翻页。
   单独打开页面时本脚本不生效。 */
(function () {
  if (window.self === window.top) return;          // 非嵌入，直接退出
  var html = document.documentElement;
  html.classList.add('embedded');

  var style = document.createElement('style');
  style.textContent = [
    'html.embedded,html.embedded body{height:100%!important;width:100%!important;margin:0!important;padding:0!important;background:transparent!important;overflow:hidden!important;}',
    'html.embedded body{display:block!important;}',
    'html.embedded .wrap{display:block!important;width:100%!important;height:100%!important;}',
    'html.embedded .phone{width:100%!important;height:100%!important;border-radius:0!important;padding:0!important;background:transparent!important;box-shadow:none!important;}',
    'html.embedded .phone .screen{border-radius:0!important;width:100%!important;height:100%!important;}',
    'html.embedded .island,html.embedded .caption,html.embedded .navbar,html.embedded .home-ind{display:none!important;}',
    'html.embedded .scroll{padding-bottom:78px!important;}'
  ].join('');
  (document.head || html).appendChild(style);

  function page(dir){ try { parent.postMessage({ __pager: true, dir: dir }, '*'); } catch (e) {} }

  // 横向滑动手势转发（竖向滑动留给屏内滚动）
  var x0 = null, y0 = null;
  window.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { x0 = null; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchend', function (e) {
    if (x0 == null) return;
    var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) page(dx < 0 ? 1 : -1);
    x0 = y0 = null;
  }, { passive: true });

  // 鼠标拖拽（桌面）
  var mx = null, my = null, down = false;
  window.addEventListener('mousedown', function (e) { down = true; mx = e.clientX; my = e.clientY; });
  window.addEventListener('mouseup', function (e) {
    if (!down) return; down = false;
    var dx = e.clientX - mx, dy = e.clientY - my;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.4) page(dx < 0 ? 1 : -1);
  });

  // 左右方向键转发
  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') page(-1);
    else if (e.key === 'ArrowRight') page(1);
  });
})();
