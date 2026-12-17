(function () {
  const NAV_INTENT_KEY = "kz-nav-transition-intent";
  const NAV_STACK_KEY = "kz-nav-page-stack";
  const PRIMARY_SUFFIXES = [
    "/index.html",
    "/pages/new-home.html",
    "/pages/market.html",
    "/pages/agent.html",
    "/pages/mine.html"
  ];

  function normalizedPath(url) {
    const path = new URL(url, window.location.href).pathname.replace(/\/+$/, "");
    return path || "/index.html";
  }

  function isSameSiteUrl(urlObj) {
    if (!urlObj || urlObj.protocol !== window.location.protocol) return false;
    if (urlObj.protocol === "file:") return true;
    return urlObj.origin === window.location.origin;
  }

  function isPrimaryUrl(url) {
    const path = normalizedPath(url);
    if (path === "/" || (!path.includes("/pages/") && !path.endsWith(".html"))) {
      return true;
    }
    return PRIMARY_SUFFIXES.some((suffix) => path.endsWith(suffix));
  }

  function rememberIntent(direction) {
    try {
      window.sessionStorage.setItem(NAV_INTENT_KEY, direction);
    } catch (_) {
      // Storage may be unavailable in restricted browser modes. Navigation still works.
    }
  }

  function readIntent() {
    try {
      return window.sessionStorage.getItem(NAV_INTENT_KEY) || "";
    } catch (_) {
      return "";
    }
  }

  function clearIntent() {
    try {
      window.sessionStorage.removeItem(NAV_INTENT_KEY);
    } catch (_) {
      // No cleanup is needed when storage is unavailable.
    }
  }

  function readPageStack() {
    try {
      const raw = window.sessionStorage.getItem(NAV_STACK_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writePageStack(stack) {
    try {
      window.sessionStorage.setItem(NAV_STACK_KEY, JSON.stringify(stack.slice(-30)));
    } catch (_) {
      // Ignore storage errors in restricted environments.
    }
  }

  function syncPageStack() {
    const currentPath = normalizedPath(window.location.href);
    const currentUrl = window.location.href;
    const stack = readPageStack();
    const isBackForward =
      window.performance?.getEntriesByType?.("navigation")?.[0]?.type === "back_forward" ||
      readIntent() === "pop";

    if (
      isBackForward &&
      stack.length >= 2 &&
      stack[stack.length - 1]?.path !== currentPath &&
      stack[stack.length - 2]?.path === currentPath
    ) {
      stack.pop();
    }

    if (stack.length && stack[stack.length - 1]?.path === currentPath) {
      stack[stack.length - 1] = { path: currentPath, url: currentUrl };
    } else {
      stack.push({ path: currentPath, url: currentUrl });
    }
    writePageStack(stack);
  }

  function clearIntentAfterTransition(direction) {
    if (direction !== "push" && direction !== "pop") {
      clearIntent();
      return;
    }

    window.setTimeout(() => {
      if (readIntent() === direction) clearIntent();
    }, 420);
  }

  function inferredDirection() {
    const navigationEntry = window.performance?.getEntriesByType?.("navigation")?.[0];
    if (navigationEntry?.type === "back_forward") return "pop";
    if (navigationEntry?.type === "navigate") {
      return isPrimaryUrl(window.location.href) ? "none" : "push";
    }
    return "";
  }

  function directionFromActivation(activation) {
    if (!activation?.from?.url || !activation?.entry?.url) {
      return readIntent() || document.documentElement.dataset.navTransition || inferredDirection() || "none";
    }

    if (normalizedPath(activation.from.url) === normalizedPath(activation.entry.url)) {
      return "none";
    }

    if (activation.navigationType === "traverse") {
      const fromIndex = activation.from.index;
      const targetIndex = activation.entry.index;
      if (Number.isInteger(fromIndex) && Number.isInteger(targetIndex)) {
        return targetIndex < fromIndex ? "pop" : "push";
      }
      return readIntent() || document.documentElement.dataset.navTransition || inferredDirection() || "pop";
    }

    if (activation.navigationType === "push") {
      return isPrimaryUrl(activation.entry.url) ? "none" : "push";
    }

    return inferredDirection() || "none";
  }

  function applyDirection(viewTransition, direction, source) {
    document.documentElement.dataset.navTransition = direction;
    document.documentElement.dataset.navTransitionSource = source;
    if (direction === "none") {
      try {
        viewTransition?.skipTransition?.();
      } catch (_) {
        // Ignore if transition is already finished or skipped.
      }
      return;
    }
    if (viewTransition?.types?.add && (direction === "push" || direction === "pop")) {
      viewTransition.types.add(direction);
    }
  }

  function intentForTarget(url, preferredDirection = "push") {
    return preferredDirection === "push" && isPrimaryUrl(url) ? "none" : preferredDirection;
  }

  function navigate(url, preferredDirection = "push") {
    const direction = intentForTarget(url, preferredDirection);
    rememberIntent(direction);
    applyDirection(null, direction, "programmatic");
    window.location.href = url;
  }

  function safeBack(fallbackUrl) {
    const currentPath = normalizedPath(window.location.href);

    if (window.navigation?.entries && window.navigation?.currentEntry) {
      const entries = window.navigation.entries();
      const currentIdx = window.navigation.currentEntry.index;
      for (let i = currentIdx - 1; i >= 0; i -= 1) {
        const entry = entries[i];
        if (!entry?.url) continue;
        try {
          const entryUrl = new URL(entry.url);
          if (isSameSiteUrl(entryUrl) && normalizedPath(entryUrl.href) !== currentPath) {
            rememberIntent("pop");
            applyDirection(null, "pop", "go-back");
            window.navigation.traverseTo(entry.key);
            return;
          }
        } catch (_) {
          // Skip malformed history entry URLs.
        }
      }
      if (fallbackUrl) {
        navigate(fallbackUrl, "pop");
        return;
      }
    }

    const stack = readPageStack();
    if (stack.length && stack[stack.length - 1]?.path === currentPath) {
      stack.pop();
      writePageStack(stack);
    }
    const prevEntry = stack.length ? stack[stack.length - 1] : null;

    let referrerDiffPath = false;
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        referrerDiffPath = isSameSiteUrl(refUrl) && normalizedPath(refUrl.href) !== currentPath;
      } catch (_) {
        referrerDiffPath = false;
      }
    }

    if (prevEntry && prevEntry.path !== currentPath && window.history.length > 1 && referrerDiffPath) {
      rememberIntent("pop");
      applyDirection(null, "pop", "go-back");
      window.history.back();
      return;
    }

    const targetUrl = (prevEntry && prevEntry.path !== currentPath ? prevEntry.url : "") || fallbackUrl;
    if (targetUrl) {
      navigate(targetUrl, "pop");
    } else if (window.history.length > 1) {
      rememberIntent("pop");
      applyDirection(null, "pop", "go-back");
      window.history.back();
    }
  }

  function recordLinkIntent(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const eventTarget = event.target instanceof Element ? event.target : null;
    const anchor = eventTarget?.closest("a[href]");
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

    const action = anchor.dataset.action || "";
    if (action && action !== "go-back") return;

    const rawHref = anchor.getAttribute("href") || "";
    if (anchor.classList.contains("back-btn") || rawHref.includes("history.back")) {
      rememberIntent("pop");
      applyDirection(null, "pop", "intent");
      return;
    }
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:") || rawHref.startsWith("javascript:")) return;

    const target = new URL(anchor.href, window.location.href);
    if (!isSameSiteUrl(target)) return;
    if (normalizedPath(target.href) === normalizedPath(window.location.href)) {
      rememberIntent("none");
      applyDirection(null, "none", "intent");
      return;
    }

    const direction = intentForTarget(target);
    rememberIntent(direction);
    applyDirection(null, direction, "intent");
  }

  syncPageStack();

  document.addEventListener("pointerdown", recordLinkIntent, true);
  document.addEventListener("click", recordLinkIntent, true);

  window.addEventListener("pageswap", (event) => {
    const direction = directionFromActivation(event.activation);
    applyDirection(event.viewTransition, direction, "pageswap");
  });

  window.addEventListener("pagereveal", (event) => {
    const direction = directionFromActivation(window.navigation?.activation);
    applyDirection(event.viewTransition, direction, "pagereveal");
    clearIntentAfterTransition(direction);
  });

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    syncPageStack();
    const activatedDirection = directionFromActivation(window.navigation?.activation);
    const direction = activatedDirection === "none"
      ? (readIntent() || document.documentElement.dataset.navTransition || inferredDirection() || "pop")
      : activatedDirection;
    applyDirection(null, direction, "pageshow");
    clearIntentAfterTransition(direction);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      clearIntentAfterTransition(readIntent() || document.documentElement.dataset.navTransition || "none");
    }, { once: true });
  } else {
    clearIntentAfterTransition(readIntent() || document.documentElement.dataset.navTransition || "none");
  }

  window.KZNavigation = {
    navigate,
    rememberIntent,
    safeBack,
    syncCurrentPage: syncPageStack
  };
})();
