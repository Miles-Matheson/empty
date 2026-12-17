/**
 * 统一增强层 —— 在 components.js / interactions.js 之后以 defer 方式加载。
 *
 * 只做运行时兜底增强，不改动任何既有渲染逻辑：
 *  1. 注入「跳到主要内容」链接，并把 <main> 设为可聚焦目标
 *  2. 把 #toast 提升为 aria-live 区域，让读屏能播报操作反馈
 *  3. 给未声明 loading 的图片补 lazy + async 解码
 *  4. 给没有可访问名的表单控件用 placeholder 兜底补 aria-label
 *  5. Esc 关闭 toast；prefers-reduced-motion 下关闭视图过渡
 */
(function () {
  "use strict";

  var doc = document;

  function addSkipLink() {
    if (doc.querySelector(".skip-link")) return;
    var main = doc.querySelector("main.app-screen") || doc.querySelector("main");
    if (!main) return;
    if (!main.id) main.id = "app-main";
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    if (!main.hasAttribute("aria-label")) main.setAttribute("aria-label", "主要内容");

    var link = doc.createElement("a");
    link.className = "skip-link";
    link.href = "#" + main.id;
    link.textContent = "跳到主要内容";
    doc.body.insertBefore(link, doc.body.firstChild);

    link.addEventListener("click", function () {
      // 焦点落到 main 上，键盘用户可从内容区继续 Tab
      window.requestAnimationFrame(function () {
        try { main.focus({ preventScroll: false }); } catch (e) { main.focus(); }
      });
    });
  }

  function enhanceToast() {
    var toast = doc.getElementById("toast");
    if (!toast) return;
    if (toast.getAttribute("aria-live")) return;
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.setAttribute("aria-atomic", "true");
  }

  function lazyImages() {
    var images = doc.querySelectorAll("img:not([loading])");
    for (var i = 0; i < images.length; i++) {
      var img = images[i];
      if (img.closest(".hero-head, .scenario-grid, .ag-tasks, .mc-tools, .portal-grid, .industry-grid, .sv-cat, .ai-service-slide.is-active")) {
        continue;
      }
      img.loading = "lazy";
      img.decoding = "async";
    }
  }

  function labelControls() {
    var controls = doc.querySelectorAll("input, select, textarea");
    for (var i = 0; i < controls.length; i++) {
      var el = controls[i];
      if (el.type === "hidden" || el.disabled) continue;
      if (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")) continue;
      if (el.id && doc.querySelector('label[for="' + CSS.escape(el.id) + '"]')) continue;
      if (el.closest("label")) continue;
      var hint = (el.getAttribute("placeholder") || el.getAttribute("title") || "").trim();
      if (hint) el.setAttribute("aria-label", hint);
    }
  }

  function bindGlobalKeys() {
    doc.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var toast = doc.getElementById("toast");
      if (toast && !toast.classList.contains("hidden")) {
        toast.classList.add("hidden");
        window.clearTimeout(window.__kzToastTimer);
      }
    });
  }

  function respectReducedMotion() {
    if (!window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    doc.documentElement.dataset.navTransition = "none";
    doc.documentElement.classList.add("reduce-motion");
  }

  /**
   * 二级页主操作栏吸底后，实测其高度写入 --gg-bar-h，
   * 让 .app-screen 底部留白刚好等于操作栏高度。
   *
   * 需要动态同步的原因：
   *  - 操作栏有单按钮 / split / three 三种形态，高度不同
   *  - 部分操作栏位于会被 JS 切换 .hidden 的容器内（如 #ai-initial、
   *    #predict-initial、#prediction-sticky），显隐变化时留白要跟着变
   *  - 窄屏下按钮可能换行
   */
  function syncActionBar() {
    var shell = doc.querySelector(".phone-shell.no-tabs");
    if (!shell) return;
    var bars = shell.querySelectorAll(".sticky-action");
    var h = 0;
    for (var i = 0; i < bars.length; i++) {
      var bar = bars[i];
      if (bar.classList.contains("hidden")) continue;
      // offsetParent 为 null 说明自身或祖先被 display:none 隐藏
      if (bar.offsetParent === null && bar.getBoundingClientRect().height === 0) continue;
      var rect = bar.getBoundingClientRect();
      if (rect.height > h) h = rect.height;
    }
    shell.style.setProperty("--gg-bar-h", Math.ceil(h ? h + 12 : 28) + "px");
  }

  function watchActionBar() {
    syncActionBar();
    var app = doc.getElementById("app");
    if (!app) return;
    if (typeof ResizeObserver !== "undefined") {
      var ro = new ResizeObserver(function () { syncActionBar(); });
      var bars = app.querySelectorAll(".sticky-action");
      for (var i = 0; i < bars.length; i++) ro.observe(bars[i]);
    }
    if (typeof MutationObserver !== "undefined") {
      // 监听 class 变化，覆盖 .hidden 切换与重新渲染
      var mo = new MutationObserver(function () { syncActionBar(); });
      mo.observe(app, { attributes: true, attributeFilter: ["class"], subtree: true });
    }
    window.addEventListener("resize", syncActionBar);
  }

  /**
   * 政策指南详情：页内导航 + 标题栏滚动状态。
   *  - 锚点只滚动 .app-screen，不写入 location.hash（不占用历史记录，返回键一次即回列表）
   *  - 滚过标题卡后：标题栏展开页内导航，标题切换为政策名称（深读时仍知道在哪条政策）
   *  - 导航高亮跟随滚动位置；只在存在 .pd-nav 的页面生效
   */
  function initPolicyDetail() {
    var head = doc.querySelector(".app-nav-layer .hero-head.pd-head");
    if (!head || head.dataset.pdBound) return;
    head.dataset.pdBound = "1";
    var nav = head.querySelector(".pd-nav");
    var title = head.querySelector(".page-title h1");
    var screen = doc.querySelector("main.app-screen");
    var hero = screen && screen.querySelector(".pd-hero");
    if (!nav || !title || !screen || !hero) return;

    var defaultTitle = title.textContent;
    var policyTitle = hero.getAttribute("data-policy-title") || defaultTitle;
    var calm = !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sections = [];
    var links = nav.querySelectorAll("a[data-pd-nav]");
    for (var i = 0; i < links.length; i++) {
      var target = doc.getElementById(String(links[i].getAttribute("href")).slice(1));
      if (target) sections.push({ link: links[i], el: target });
    }

    nav.addEventListener("click", function (event) {
      var a = event.target.closest("a[data-pd-nav]");
      if (!a) return;
      var el = doc.getElementById(String(a.getAttribute("href")).slice(1));
      if (!el) return;
      event.preventDefault();
      var top = el.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop - 8;
      screen.scrollTo({ top: Math.max(0, top), behavior: calm ? "smooth" : "auto" });
    });

    var ticking = false;
    var update = function () {
      ticking = false;
      var top = screen.getBoundingClientRect().top;
      var passed = hero.getBoundingClientRect().bottom <= top + 1;
      head.classList.toggle("is-scrolled", passed);
      var wanted = passed ? policyTitle : defaultTitle;
      if (title.textContent !== wanted) title.textContent = wanted;

      var current = -1;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].el.getBoundingClientRect().top - top <= 110) current = i;
        else break;
      }
      // 已滚到页面底部：末尾的区块无法再滚到顶部，此时以最后一个区块为当前
      if (passed && screen.scrollTop + screen.clientHeight >= screen.scrollHeight - 2) {
        current = sections.length - 1;
      }
      for (var j = 0; j < sections.length; j++) {
        if (j === current && passed) sections[j].link.setAttribute("aria-current", "true");
        else sections[j].link.removeAttribute("aria-current");
      }
      if (current >= 0 && passed) {
        var linkRect = sections[current].link.getBoundingClientRect();
        var navRect = nav.getBoundingClientRect();
        if (linkRect.left < navRect.left || linkRect.right > navRect.right) {
          nav.scrollLeft += linkRect.left - navRect.left - 12;
        }
      }
    };
    var schedule = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    screen.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  }

  function run() {
    addSkipLink();
    enhanceToast();
    lazyImages();
    labelControls();
    bindGlobalKeys();
    respectReducedMotion();
    watchActionBar();
    initPolicyDetail();
    doc.documentElement.dataset.enhanced = "1";
  }

  // render() / reloadUi() 会整体重建 #app，toast、图片与表单需要重新兜底。
  // 用 MutationObserver 解耦，避免在渲染层插入调用。
  function observeApp() {
    var app = doc.getElementById("app");
    if (!app || typeof MutationObserver === "undefined") return;
    var timer = 0;
    var observer = new MutationObserver(function () {
      syncActionBar();
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        enhanceToast();
        lazyImages();
        labelControls();
        watchActionBar();
        initPolicyDetail();
      }, 60);
    });
    observer.observe(app, { childList: true, subtree: false });
  }

  window.KZEnhance = {
    sync: function () {
      enhanceToast();
      lazyImages();
      labelControls();
      syncActionBar();
      initPolicyDetail();
    }
  };

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", function () {
      run();
      observeApp();
    });
  } else {
    run();
    observeApp();
  }
})();
