/*!
 * ShopBuddy chat widget loader
 * Usage: <script src="https://YOUR-APP/widget.js" data-key="sb_live_xxx" defer></script>
 * Optional: data-position="left" | "right" (default right)
 */
(function () {
  "use strict";
  if (window.__shopbuddyLoaded) return;
  window.__shopbuddyLoaded = true;

  var script =
    document.currentScript ||
    document.querySelector('script[src*="widget.js"][data-key]');
  if (!script) return;

  var key = script.getAttribute("data-key");
  if (!key) {
    console.warn("[ShopBuddy] Missing data-key attribute on the widget script.");
    return;
  }
  var origin = new URL(script.src).origin;
  var side = script.getAttribute("data-position") === "left" ? "left" : "right";
  var accent = "#7c3aed";
  var open = false;

  var root = document.createElement("div");
  root.id = "shopbuddy-widget";
  root.style.cssText =
    "position:fixed;bottom:20px;" + side + ":20px;z-index:2147483000;display:flex;flex-direction:column;align-items:" +
    (side === "left" ? "flex-start" : "flex-end") + ";gap:12px;font-family:system-ui,sans-serif;";

  var frameWrap = document.createElement("div");
  frameWrap.style.cssText =
    "display:none;width:min(400px,calc(100vw - 40px));height:min(640px,calc(100vh - 110px));border-radius:24px;overflow:hidden;" +
    "box-shadow:0 24px 60px -12px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.06);background:#fff;" +
    "transform-origin:bottom " + side + ";transition:opacity .2s ease,transform .2s ease;opacity:0;transform:translateY(8px) scale(.98);";

  var iframe = null;

  var button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Open chat");
  button.style.cssText =
    "width:58px;height:58px;border-radius:9999px;border:0;cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;" +
    "box-shadow:0 12px 30px -6px rgba(0,0,0,.35);transition:transform .15s ease;background:" + accent + ";";
  var ICON_CHAT =
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></svg>';
  var ICON_CLOSE =
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  button.innerHTML = ICON_CHAT;
  button.onmouseenter = function () { button.style.transform = "scale(1.06)"; };
  button.onmouseleave = function () { button.style.transform = "scale(1)"; };

  function ensureFrame() {
    if (iframe) return;
    iframe = document.createElement("iframe");
    iframe.src = origin + "/embed/" + encodeURIComponent(key);
    iframe.title = "Chat assistant";
    iframe.allow = "clipboard-write";
    iframe.style.cssText = "width:100%;height:100%;border:0;display:block;";
    frameWrap.appendChild(iframe);
  }

  function setOpen(next) {
    open = next;
    if (open) {
      ensureFrame();
      frameWrap.style.display = "block";
      requestAnimationFrame(function () {
        frameWrap.style.opacity = "1";
        frameWrap.style.transform = "translateY(0) scale(1)";
      });
    } else {
      frameWrap.style.opacity = "0";
      frameWrap.style.transform = "translateY(8px) scale(.98)";
      setTimeout(function () { if (!open) frameWrap.style.display = "none"; }, 200);
    }
    button.innerHTML = open ? ICON_CLOSE : ICON_CHAT;
    button.setAttribute("aria-label", open ? "Close chat" : "Open chat");
  }

  button.addEventListener("click", function () { setOpen(!open); });

  window.addEventListener("message", function (event) {
    if (event.origin !== origin || !event.data || typeof event.data !== "object") return;
    if (event.data.type === "shopbuddy:close") setOpen(false);
    if (event.data.type === "shopbuddy:ready" && /^#[0-9a-f]{6}$/i.test(event.data.accentColor || "")) {
      accent = event.data.accentColor;
      button.style.background = accent;
    }
  });

  // Public API: window.ShopBuddy.open() / .close() / .toggle()
  window.ShopBuddy = {
    open: function () { setOpen(true); },
    close: function () { setOpen(false); },
    toggle: function () { setOpen(!open); },
  };

  root.appendChild(frameWrap);
  root.appendChild(button);
  function mount() { document.body.appendChild(root); }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
