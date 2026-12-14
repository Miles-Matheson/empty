(function () {
  const NAV_INTENT_KEY = "kz-nav-transition-intent";
  const PRIMARY_SUFFIXES = [
    "/index.html",
    "/pages/new-home.html",
    "/pages/market.html",
    "/pages/agent.html",
    "/pages/mine.html"
  ];
  let nativeTransitionEventSeen = false;

  function normalizedPath(url) {
    const path = new URL(url, window.location.href).pathname.replace(/\/+$/, "");
    return path || "/index.html";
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

  function clearIntentAfterTransition(direction) {
    if (direction !== "push" && direction !== "pop") {
      clearIntent();
      return;
    }

    // Keep the click intent alive until pagereveal has had a chance to apply
    // the transition. Some pages do not expose navigation.activation on the
    // first frame, which would otherwise overwrite push with "none".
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

  function recordLinkIntent(event) {
    // Record before another click handler can prevent the default navigation.
    // Pointer events also cover touch-style activation where `button` may be
    // omitted by the host browser.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const eventTarget = event.target instanceof Element ? event.target : null;
    const anchor = eventTarget?.closest("a[href]");
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

    const rawHref = anchor.getAttribute("href") || "";
    if (anchor.classList.contains("back-btn") || rawHref.includes("history.back")) {
      rememberIntent("pop");
      applyDirection(null, "pop", "intent");
      return;
    }
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:") || rawHref.startsWith("javascript:")) return;

    const target = new URL(anchor.href, window.location.href);
    if (target.origin !== window.location.origin) return;
    if (target.pathname === window.location.pathname && target.search === window.location.search) return;

    const direction = intentForTarget(target);
    rememberIntent(direction);
    applyDirection(null, direction, "intent");
  }

  function runFallbackEntry() {
    if (nativeTransitionEventSeen) return;

    const storedIntent = readIntent();
    const direction = storedIntent || document.documentElement.dataset.navTransition || inferredDirection() || "none";
    applyDirection(null, direction || "none", "fallback");
    if (direction !== "push" && direction !== "pop") {
      clearIntent();
      return;
    }

    document.documentElement.classList.add(`nav-fallback-${direction}`);
    window.setTimeout(() => {
      document.documentElement.classList.remove(`nav-fallback-${direction}`);
    }, 320);
    clearIntentAfterTransition(direction);
  }

  document.addEventListener("pointerdown", recordLinkIntent, true);
  document.addEventListener("click", recordLinkIntent, true);

  window.addEventListener("pageswap", (event) => {
    nativeTransitionEventSeen = true;
    const direction = directionFromActivation(event.activation);
    applyDirection(event.viewTransition, direction, "pageswap");
  });

  window.addEventListener("pagereveal", (event) => {
    nativeTransitionEventSeen = true;
    document.documentElement.classList.remove("nav-fallback-push", "nav-fallback-pop");
    const direction = directionFromActivation(window.navigation?.activation);
    applyDirection(event.viewTransition, direction, "pagereveal");
    clearIntentAfterTransition(direction);
  });

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    const activatedDirection = directionFromActivation(window.navigation?.activation);
    const direction = activatedDirection === "none"
      ? (readIntent() || document.documentElement.dataset.navTransition || inferredDirection() || "pop")
      : activatedDirection;
    applyDirection(null, direction, "pageshow");
    clearIntentAfterTransition(direction);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      window.requestAnimationFrame(runFallbackEntry);
    }, { once: true });
  } else {
    window.requestAnimationFrame(runFallbackEntry);
  }

  window.KZNavigation = {
    navigate,
    rememberIntent
  };
})();
