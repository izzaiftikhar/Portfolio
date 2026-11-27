(function () {
  if (window.__izzaCursor) return;
  window.__izzaCursor = true;

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduce) return;

  var css =
    ".ic-dot,.ic-ring{position:fixed;top:0;left:0;pointer-events:none;z-index:2147483647;border-radius:50%;mix-blend-mode:difference;opacity:0;transition:opacity .25s ease}" +
    ".ic-dot{width:8px;height:8px;margin:-4px 0 0 -4px;background:#fff}" +
    ".ic-ring{width:38px;height:38px;margin:-19px 0 0 -19px;border:1.5px solid #fff;background:transparent;transition:opacity .25s ease,width .3s cubic-bezier(.2,.8,.2,1),height .3s cubic-bezier(.2,.8,.2,1),margin .3s cubic-bezier(.2,.8,.2,1),background-color .3s ease}" +
    ".ic-ring.ic-hover{width:68px;height:68px;margin:-34px 0 0 -34px;background:#fff}" +
    ".ic-ring.ic-down{width:26px;height:26px;margin:-13px 0 0 -13px}" +
    ".ic-visible{opacity:1}" +
    "html.ic-on,html.ic-on *{cursor:none !important}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  function start() {
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "ic-dot";
    ring.className = "ic-ring";
    document.body.appendChild(ring);
    document.body.appendChild(dot);
    document.documentElement.classList.add("ic-on");

    var tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, seen = false;
    var HOVER = "a,button,input,textarea,select,summary,label,[role='button'],[data-cursor]";

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) {
        x = tx; y = ty; seen = true;
        dot.classList.add("ic-visible");
        ring.classList.add("ic-visible");
      }
      dot.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
    }, { passive: true });

    document.addEventListener("mouseover", function (e) {
      var t = e.target;
      var hit = t && t.closest ? t.closest(HOVER) : null;
      ring.classList.toggle("ic-hover", !!hit);
    });
    document.addEventListener("mousedown", function () { ring.classList.add("ic-down"); });
    document.addEventListener("mouseup", function () { ring.classList.remove("ic-down"); });
    document.documentElement.addEventListener("mouseleave", function () {
      dot.classList.remove("ic-visible");
      ring.classList.remove("ic-visible");
      seen = false;
    });

    function frame() {
      vx = (vx + (tx - x) * 0.16) * 0.78;
      vy = (vy + (ty - y) * 0.16) * 0.78;
      x += vx;
      y += vy;
      var speed = Math.sqrt(vx * vx + vy * vy);
      var stretch = 1 + Math.min(speed * 0.012, 0.35);
      var angle = Math.atan2(vy, vx) * 180 / Math.PI;
      ring.style.transform = "translate3d(" + x + "px," + y + "px,0) rotate(" + angle + "deg) scale(" + stretch + "," + (1 / stretch) + ")";
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();