(function () {
  const state = window.KZState;

  function toast(message) {
    const box = document.getElementById("toast");
    if (!box) return;
    box.textContent = message;
    box.classList.remove("hidden");
    window.clearTimeout(window.__kzToastTimer);
    window.__kzToastTimer = window.setTimeout(() => box.classList.add("hidden"), 1800);
  }

  function navigate(url, direction = "push") {
    if (window.KZNavigation) {
      window.KZNavigation.navigate(url, direction);
      return;
    }
    window.location.href = url;
  }

  function reloadUi() {
    const oldToast = document.getElementById("toast");
    const toastMessage = oldToast && !oldToast.classList.contains("hidden") ? oldToast.textContent : "";
    window.KZUI.render();
    bind();
    window.KZEnhance?.sync?.();
    if (toastMessage) toast(toastMessage);
  }

  const PRIMARY_TAB_PAGES = new Set(["newHome", "home", "market", "agent", "mine"]);
  const tabScrollMemory = {};

  function performTabSwitch(targetPage, rawHref, opts = {}) {
    if (!PRIMARY_TAB_PAGES.has(targetPage) || !window.KZUI?.switchTab) {
      if (rawHref) navigate(rawHref, "none");
      return;
    }

    const currentPage = document.body.dataset.page || "";
    const appScreen = document.querySelector("main.app-screen");

    if (targetPage === currentPage && !opts.modeSwitch) {
      const activeTab = document.querySelector(".bottom-tabs a.tab.active");
      if (activeTab) {
        activeTab.classList.remove("is-tapping");
        void activeTab.offsetWidth;
        activeTab.classList.add("is-tapping");
        window.clearTimeout(activeTab.__kzTapTimer);
        activeTab.__kzTapTimer = window.setTimeout(() => activeTab.classList.remove("is-tapping"), 260);
      }
      if (appScreen && appScreen.scrollTop > 0) {
        appScreen.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (currentPage && appScreen) {
      tabScrollMemory[currentPage] = appScreen.scrollTop;
    }

    if (!opts.skipHistory) {
      const resolvedHref = rawHref || window.KZUI.href(targetPage);
      if (resolvedHref) {
        try {
          window.history.replaceState({ kzTab: targetPage }, "", new URL(resolvedHref, window.location.href).href);
        } catch (_) {
          try {
            const fb = new URL(window.location.href);
            fb.searchParams.set("tab", targetPage);
            window.history.replaceState({ kzTab: targetPage }, "", fb.search);
          } catch (__) {}
        }
        window.KZNavigation?.syncCurrentPage?.();
      }
    }

    if (targetPage === "home" && !state.read()?.selectedIndustry) {
      state.update({ selectedIndustry: "电子信息" });
    }

    window.KZUI.switchTab(targetPage, { fromPage: currentPage, modeSwitch: Boolean(opts.modeSwitch) });

    const nextScreen = document.querySelector("main.app-screen");
    if (nextScreen) {
      nextScreen.scrollTop = opts.modeSwitch ? 0 : (tabScrollMemory[targetPage] || 0);
    }

    bind();
    window.KZEnhance?.sync?.();
    if (targetPage === "agent") startReportProgressTicker();
  }

  function showPanel(id, button) {
    document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.add("hidden"));
    document.getElementById(id)?.classList.remove("hidden");
    const group = button.closest("[data-tab-group], .segment");
    group?.querySelectorAll("button").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-selected", "true");
  }

  function toggleAiResultDetail(detailId) {
    const panel = document.getElementById(detailId);
    if (!panel) return;
    const willOpen = panel.classList.contains("hidden");
    panel.classList.toggle("hidden");
    document.querySelectorAll(`[data-detail-id="${CSS.escape(detailId)}"]`).forEach((control) => {
      control.setAttribute("aria-expanded", String(willOpen));
    });
    toast(willOpen ? "详情已展开。" : "详情已收起。");
  }

  function bindAiServiceCarousel() {
    const carousel = document.querySelector("[data-ai-carousel]");
    if (window.__kzAiServiceCarouselCleanup) {
      window.__kzAiServiceCarouselCleanup();
      window.__kzAiServiceCarouselCleanup = null;
    }
    if (!carousel || carousel.__boundCarousel) return;

    const track = carousel.querySelector("[data-carousel-track]");
    const slides = Array.from(carousel.querySelectorAll("[data-carousel-slide]"));
    const dots = Array.from(carousel.querySelectorAll("[data-carousel-dot]"));
    const status = carousel.querySelector("[data-carousel-status]");
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeIndex = 0;
    let timer = null;
    let isPaused = false;

    if (!track || slides.length < 2) return;

    const stopTimer = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const startTimer = () => {
      stopTimer();
      if (!reduceMotionQuery.matches && !isPaused) {
        timer = window.setInterval(() => {
          setActiveSlide(activeIndex + 1, false);
        }, 5000);
      }
    };

    const setActiveSlide = (nextIndex, resetTimer = true) => {
      activeIndex = (nextIndex + slides.length) % slides.length;
      track.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;

      slides.forEach((slide, index) => {
        const isActive = index === activeIndex;
        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", String(!isActive));
        if (isActive) slide.removeAttribute("tabindex");
        else slide.setAttribute("tabindex", "-1");
      });

      dots.forEach((dot, index) => {
        const isActive = index === activeIndex;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-selected", String(isActive));
        if (isActive) dot.removeAttribute("tabindex");
        else dot.setAttribute("tabindex", "-1");
      });

      if (status) status.textContent = `当前：${slides[activeIndex].querySelector("img")?.alt || "AI业务"}`;
      if (resetTimer) startTimer();
    };

    const pause = () => {
      isPaused = true;
      stopTimer();
    };

    const resume = () => {
      isPaused = false;
      startTimer();
    };

    const handleClick = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const dot = target?.closest("[data-carousel-dot]");
      if (dot) {
        event.preventDefault();
        setActiveSlide(Number(dot.dataset.carouselDot));
      }
    };

    const handleKeydown = (event) => {
      if (!carousel.contains(document.activeElement)) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveSlide(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveSlide(activeIndex + 1);
      }
    };

    const handleReducedMotionChange = () => {
      if (reduceMotionQuery.matches) stopTimer();
      else startTimer();
    };

    carousel.__boundCarousel = true;
    carousel.addEventListener("click", handleClick);
    carousel.addEventListener("keydown", handleKeydown);
    carousel.addEventListener("pointerenter", pause);
    carousel.addEventListener("pointerleave", resume);
    carousel.addEventListener("touchstart", pause, { passive: true });
    carousel.addEventListener("touchend", resume, { passive: true });
    carousel.addEventListener("touchcancel", resume, { passive: true });
    if (typeof reduceMotionQuery.addEventListener === "function") {
      reduceMotionQuery.addEventListener("change", handleReducedMotionChange);
    } else if (typeof reduceMotionQuery.addListener === "function") {
      reduceMotionQuery.addListener(handleReducedMotionChange);
    }

    setActiveSlide(0, false);
    startTimer();

    window.__kzAiServiceCarouselCleanup = () => {
      stopTimer();
      carousel.removeEventListener("click", handleClick);
      carousel.removeEventListener("keydown", handleKeydown);
      carousel.removeEventListener("pointerenter", pause);
      carousel.removeEventListener("pointerleave", resume);
      carousel.removeEventListener("touchstart", pause);
      carousel.removeEventListener("touchend", resume);
      carousel.removeEventListener("touchcancel", resume);
      if (typeof reduceMotionQuery.removeEventListener === "function") {
        reduceMotionQuery.removeEventListener("change", handleReducedMotionChange);
      } else if (typeof reduceMotionQuery.removeListener === "function") {
        reduceMotionQuery.removeListener(handleReducedMotionChange);
      }
      carousel.__boundCarousel = false;
    };
  }

  function bindHomeProjectRadar() {
    const radar = document.querySelector("[data-project-radar]");
    if (window.__kzHomeProjectRadarCleanup) {
      window.__kzHomeProjectRadarCleanup();
      window.__kzHomeProjectRadarCleanup = null;
    }
    if (!radar || radar.__boundProjectRadar) return;

    const track = radar.querySelector("[data-project-radar-track]");
    const projectRows = Array.from(radar.querySelectorAll(".home-project-radar__row"));
    const projectCount = Number(radar.dataset.projectCount || 0);
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const visibleRows = 3;
    const measureStep = () => {
      if (projectRows.length > 1) {
        const step = projectRows[1].offsetTop - projectRows[0].offsetTop;
        if (step > 0) return step;
      }
      return projectRows[0]?.getBoundingClientRect().height || 64;
    };
    let rowHeight = measureStep();
    let activeIndex = 0;
    let timer = null;
    let isPaused = false;
    let isLoopTransition = false;
    let isDestroyed = false;

    if (!track || projectRows.length <= visibleRows || projectCount <= visibleRows) return;

    const stopTimer = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const setIndex = (nextIndex, animate = true) => {
      activeIndex = nextIndex;
      track.style.transition = animate ? "" : "none";
      track.style.transform = `translate3d(0, -${activeIndex * rowHeight}px, 0)`;
    };

    const resetToStart = () => {
      isLoopTransition = false;
      rowHeight = measureStep();
      setIndex(0, false);
      window.requestAnimationFrame(() => {
        if (!isDestroyed) track.style.removeProperty("transition");
      });
    };

    const handleTransitionEnd = (event) => {
      if (event.propertyName !== "transform" || !isLoopTransition) return;
      isLoopTransition = false;
      if (!isPaused && !reduceMotionQuery.matches && !isDestroyed) resetToStart();
    };

    const advance = () => {
      if (activeIndex >= projectCount - 1) {
        isLoopTransition = true;
        setIndex(projectCount, true);
      } else {
        setIndex(activeIndex + 1, true);
      }
    };

    const startTimer = () => {
      stopTimer();
      if (!reduceMotionQuery.matches && !isPaused) {
        timer = window.setInterval(advance, 2000);
      }
    };

    const pause = () => {
      isPaused = true;
      stopTimer();
    };

    const resume = () => {
      isPaused = false;
      if (activeIndex >= projectCount) resetToStart();
      startTimer();
    };

    const handleReducedMotionChange = () => {
      if (reduceMotionQuery.matches) {
        stopTimer();
        resetToStart();
      } else if (!isPaused) {
        startTimer();
      }
    };

    const handleResize = () => {
      rowHeight = measureStep();
      setIndex(activeIndex, false);
    };

    radar.__boundProjectRadar = true;
    radar.addEventListener("pointerenter", pause);
    radar.addEventListener("pointerleave", resume);
    radar.addEventListener("touchstart", pause, { passive: true });
    radar.addEventListener("touchend", resume, { passive: true });
    radar.addEventListener("touchcancel", resume, { passive: true });
    track.addEventListener("transitionend", handleTransitionEnd);
    window.addEventListener("resize", handleResize);
    if (typeof reduceMotionQuery.addEventListener === "function") {
      reduceMotionQuery.addEventListener("change", handleReducedMotionChange);
    } else if (typeof reduceMotionQuery.addListener === "function") {
      reduceMotionQuery.addListener(handleReducedMotionChange);
    }

    setIndex(0, false);
    startTimer();

    window.__kzHomeProjectRadarCleanup = () => {
      isDestroyed = true;
      stopTimer();
      radar.removeEventListener("pointerenter", pause);
      radar.removeEventListener("pointerleave", resume);
      radar.removeEventListener("touchstart", pause);
      radar.removeEventListener("touchend", resume);
      radar.removeEventListener("touchcancel", resume);
      track.removeEventListener("transitionend", handleTransitionEnd);
      window.removeEventListener("resize", handleResize);
      if (typeof reduceMotionQuery.removeEventListener === "function") {
        reduceMotionQuery.removeEventListener("change", handleReducedMotionChange);
      } else if (typeof reduceMotionQuery.removeListener === "function") {
        reduceMotionQuery.removeListener(handleReducedMotionChange);
      }
      radar.__boundProjectRadar = false;
    };
  }

  function syncExpertResultUrl({ query = "", category = "", tag = "全部", desc = "" } = {}) {
    if (document.body.dataset.page !== "expertMatchResult") return;
    const nextUrl = new URL(window.location.href);
    ["q", "cat", "tag", "desc", "descRef", "run"].forEach((k) => nextUrl.searchParams.delete(k));
    const q = String(query || "").trim();
    const cat = String(category || "").trim();
    const t = String(tag || "全部").trim() || "全部";
    const d = String(desc || "").trim();
    if (q) nextUrl.searchParams.set("q", q);
    if (cat) nextUrl.searchParams.set("cat", cat);
    if (t && t !== "全部") nextUrl.searchParams.set("tag", t);
    if (d) {
      if (d.length <= 300) nextUrl.searchParams.set("desc", d);
      else nextUrl.searchParams.set("descRef", "1");
    }
    window.history.replaceState({}, "", nextUrl);
  }

  function refreshExpertResultPage({ query = "", category = "", tag = "全部", desc = "", withThinking = false, searchBtn = null } = {}) {
    if (document.body.dataset.page !== "expertMatchResult" || !window.KZUI) return;
    const slotEl = document.getElementById("expert-result-thinking-slot");
    const container = document.getElementById("expert-results-container");
    const metaEl = document.getElementById("expert-match-result-meta");
    if (!container) return;

    const q = String(query || "").trim();
    const cat = String(category || "").trim();
    const t = String(tag || "全部").trim() || "全部";
    const d = String(desc || "").trim();

    if (metaEl) {
      metaEl.dataset.query = q;
      metaEl.dataset.cat = cat;
      metaEl.dataset.tag = t;
      metaEl.dataset.desc = d;
    }

    const thinkingLines = window.KZUI.buildExpertThinkingLines
      ? window.KZUI.buildExpertThinkingLines({ query: q, category: cat, tag: t, desc: d })
      : [];

    if (!withThinking) {
      window.clearTimeout(window.__kzExpertSearchTimer);
      if (window.__kzThinkingCleanup) {
        window.__kzThinkingCleanup();
        window.__kzThinkingCleanup = null;
      }
      if (slotEl && window.KZUI.renderCollapsedThinkingHtml) {
        slotEl.innerHTML = window.KZUI.renderCollapsedThinkingHtml(thinkingLines, "1.6 秒");
        slotEl.dataset.runThinking = "0";
        slotEl.classList.remove("hidden");
      }
      container.innerHTML = window.KZUI.renderExpertListHtml(q, t, cat, d, true);
      container.classList.remove("hidden");
      syncExpertResultUrl({ query: q, category: cat, tag: t, desc: d });
      bind();
      return;
    }

    window.clearTimeout(window.__kzExpertSearchTimer);
    let originalHtml = "";
    if (searchBtn) {
      originalHtml = searchBtn.innerHTML;
      searchBtn.disabled = true;
      searchBtn.style.opacity = "0.75";
      searchBtn.textContent = "正在深度思考中...";
    }

    if (slotEl) {
      slotEl.classList.remove("hidden");
      slotEl.dataset.runThinking = "1";
    }
    container.classList.add("hidden");

    playAiThinking({
      container: slotEl,
      lines: thinkingLines,
      onComplete: ({ durationLabel }) => {
        if (slotEl && window.KZUI.renderCollapsedThinkingHtml) {
          slotEl.innerHTML = window.KZUI.renderCollapsedThinkingHtml(thinkingLines, durationLabel);
          slotEl.dataset.runThinking = "0";
        }
        container.innerHTML = window.KZUI.renderExpertListHtml(q, t, cat, d, true);
        container.classList.remove("hidden");
        if (searchBtn) {
          searchBtn.disabled = false;
          searchBtn.style.opacity = "";
          searchBtn.innerHTML = originalHtml;
        }
        syncExpertResultUrl({ query: q, category: cat, tag: t, desc: d });
        bind();
        toast("AI 人才匹配研判已完成，匹配结果已生成。");
      }
    });
  }

  function syncAgentComboResultUrl({ query = "", activeTab = "all" } = {}) {
    if (document.body.dataset.page !== "agentComboResult") return;
    const nextUrl = new URL(window.location.href);
    ["q", "tab", "run"].forEach((k) => nextUrl.searchParams.delete(k));
    const q = String(query || "").trim();
    const tab = ["all", "experts", "achievements", "policies"].includes(activeTab) ? activeTab : "all";
    if (q) nextUrl.searchParams.set("q", q);
    if (tab && tab !== "all") nextUrl.searchParams.set("tab", tab);
    window.history.replaceState({}, "", nextUrl);
  }

  function refreshAgentComboResultPage({ query = "", activeTab = "all", withThinking = false, searchBtn = null } = {}) {
    if (document.body.dataset.page !== "agentComboResult" || !window.KZUI) return;
    const slotEl = document.getElementById("agent-result-thinking-slot");
    const container = document.getElementById("agent-combo-results-container");
    const metaEl = document.getElementById("agent-combo-result-meta");
    const inputEl = document.getElementById("agentResultInput");
    if (!container) return;

    const q = String(query || "").trim();
    const tab = ["all", "experts", "achievements", "policies"].includes(activeTab) ? activeTab : "all";
    state.update({ agentQuery: q });

    if (inputEl && inputEl.value !== q) inputEl.value = q;
    if (metaEl) {
      metaEl.dataset.query = q;
      metaEl.dataset.tab = tab;
    }
    document.querySelectorAll(".ag-result-prompt-scroll .ag-combo-chip").forEach((chip) => {
      chip.classList.toggle("active", (chip.dataset.prompt || "") === q);
    });

    const thinkingLines = q && window.KZUI.buildAgentComboThinkingLines
      ? window.KZUI.buildAgentComboThinkingLines(q)
      : [];

    if (!withThinking || !q) {
      if (window.__kzThinkingCleanup) {
        window.__kzThinkingCleanup();
        window.__kzThinkingCleanup = null;
      }
      if (slotEl) {
        slotEl.innerHTML = thinkingLines.length && window.KZUI.renderCollapsedThinkingHtml
          ? window.KZUI.renderCollapsedThinkingHtml(thinkingLines, "2.1 秒")
          : "";
        slotEl.dataset.runThinking = "0";
      }
      container.innerHTML = window.KZUI.renderAgentComboResultBodyHtml(q, tab);
      container.classList.remove("hidden");
      syncAgentComboResultUrl({ query: q, activeTab: tab });
      bind();
      window.KZEnhance?.sync?.();
      return;
    }

    const triggerBtn = searchBtn || document.querySelector('[data-action="rerun-agent-combo"]');
    let originalHtml = "";
    if (triggerBtn) {
      originalHtml = triggerBtn.innerHTML;
      triggerBtn.disabled = true;
      triggerBtn.style.opacity = "0.75";
      triggerBtn.textContent = "思考中…";
    }
    if (slotEl) {
      slotEl.classList.remove("hidden");
      slotEl.dataset.runThinking = "1";
    }
    container.classList.add("hidden");

    playAiThinking({
      container: slotEl,
      lines: thinkingLines,
      onComplete: ({ durationLabel }) => {
        if (slotEl && window.KZUI.renderCollapsedThinkingHtml) {
          slotEl.innerHTML = window.KZUI.renderCollapsedThinkingHtml(thinkingLines, durationLabel);
          slotEl.dataset.runThinking = "0";
        }
        container.innerHTML = window.KZUI.renderAgentComboResultBodyHtml(q, tab);
        container.classList.remove("hidden");
        if (triggerBtn) {
          triggerBtn.disabled = false;
          triggerBtn.style.opacity = "";
          triggerBtn.innerHTML = originalHtml;
        }
        syncAgentComboResultUrl({ query: q, activeTab: tab });
        bind();
        window.KZEnhance?.sync?.();
        toast("AI 智链联合匹配完成，已生成专家/成果/政策方案。");
      }
    });
  }

  function bind() {
    bindAiServiceCarousel();
    bindHomeProjectRadar();
    const expertInput = document.getElementById("expertSearchInput");
    if (expertInput && !expertInput.__boundInput) {
      expertInput.__boundInput = true;
      expertInput.addEventListener("input", (e) => {
        const query = e.target.value;
        const catEl = document.getElementById("expertSearchCatFilter");
        const descEl = document.getElementById("expertDemandDesc");
        const category = catEl ? (catEl.value || "") : "";
        const desc = descEl ? descEl.value : "";
        const activeChip = document.querySelector("#expertSearchTagRow .chip.active") || document.querySelector(".chip-row .chip.active");
        const currentTag = activeChip ? activeChip.dataset.tag : "全部";
        state.update({
          expertSearchQuery: query,
          expertSearchCategory: category,
          expertSearchTag: currentTag,
          expertSearchDesc: desc
        });
        if (document.body.dataset.page !== "expertMatchResult") return;
        const container = document.getElementById("expert-results-container");
        if (container && window.KZUI) {
          container.innerHTML = window.KZUI.renderExpertLoadingHtml(query || category || currentTag);
          window.clearTimeout(window.__kzExpertSearchTimer);
          window.__kzExpertSearchTimer = window.setTimeout(() => {
            refreshExpertResultPage({ query, category, tag: currentTag, desc, withThinking: false });
          }, 400);
        }
      });
    }

    const agentComboInput = document.getElementById("agentComboInput");
    if (agentComboInput && !agentComboInput.__boundComboEnter) {
      agentComboInput.__boundComboEnter = true;
      agentComboInput.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        const query = (agentComboInput.value || "").trim();
        if (!query) {
          toast("请输入您想查询的技术问题、专家方向或政策需求。");
          return;
        }
        state.update({ agentQuery: query });
        navigate(window.KZUI.href("agentComboResult", { q: query, run: "1" }));
      });
    }

    const agentResultInput = document.getElementById("agentResultInput");
    if (agentResultInput && !agentResultInput.__boundResultEnter) {
      agentResultInput.__boundResultEnter = true;
      agentResultInput.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        const query = (agentResultInput.value || "").trim();
        if (!query) {
          toast("请输入您想查询的技术问题、专家方向或政策需求。");
          return;
        }
        const metaEl = document.getElementById("agent-combo-result-meta");
        const activeTab = (metaEl && metaEl.dataset.tab) || "all";
        refreshAgentComboResultPage({ query, activeTab, withThinking: true });
      });
    }

    const searchInputs = [
      { id: "expertListSearchInput", stateKey: "expertListQuery" },
      { id: "policySearchInput", stateKey: "policyQuery" },
      { id: "achievementSearchInput", stateKey: "achievementQuery" },
      { id: "orgSearchInput", stateKey: "orgQuery" },
      { id: "marketSearchInput", stateKey: "marketQuery" },
      { id: "capitalSearchInput", stateKey: "capitalQuery" },
      { id: "reportSearchInput", stateKey: "reportQuery" },
      { id: "newHomeSearchInput", stateKey: "newHomeQuery" }
    ];

    searchInputs.forEach(({ id, stateKey }) => {
      const inputEl = document.getElementById(id);
      if (inputEl && !inputEl.__boundInput) {
        inputEl.__boundInput = true;
        
        function triggerSearch(val) {
          window.clearTimeout(window[`__kz${id}Timer`]);
          const toolbar = inputEl.closest(".mk-toolbar");
          if (toolbar) toolbar.setAttribute("data-loading", "1");
          window[`__kz${id}Timer`] = window.setTimeout(() => {
            state.update({ [stateKey]: val });
            if (window.KZUI) {
              window.KZUI.render();
              bind();
              const newEl = document.getElementById(id);
              if (newEl) {
                newEl.focus();
                const v = newEl.value;
                newEl.value = "";
                newEl.value = v;
              }
            }
          }, 300);
        }

        inputEl.addEventListener("compositionstart", () => {
          inputEl.__isComposing = true;
        });
        
        inputEl.addEventListener("compositionend", (e) => {
          inputEl.__isComposing = false;
          triggerSearch(e.target.value);
        });
        
        inputEl.addEventListener("input", (e) => {
          if (inputEl.__isComposing) return;
          triggerSearch(e.target.value);
        });
      }
    });

    // 机构区域筛选按钮
    document.querySelectorAll(".filter-region-btn").forEach((button) => {
      if (button.__boundRegion) return;
      button.__boundRegion = true;
      button.addEventListener("click", (e) => {
        e.preventDefault();
        const region = button.dataset.region;
        state.update({ orgRegion: region });
        reloadUi();
        toast(`已切换到${region === "全部" ? "全部区域" : region + "地区"}`);
      });
    });

    // 筛选下拉框：监听 change 而不是 click，否则键盘选择和系统选择器都不会触发。
    const poolInputEl = document.getElementById("talentPoolSearchInput");
    if (poolInputEl && !poolInputEl.__boundPoolInput) {
      poolInputEl.__boundPoolInput = true;
      poolInputEl.addEventListener("input", () => {
        const catEl = document.getElementById("talentPoolCatFilter");
        const poolContainer = document.getElementById("talent-pool-container");
        if (poolContainer && window.KZUI?.renderTalentPoolListHtml) {
          poolContainer.innerHTML = window.KZUI.renderTalentPoolListHtml(catEl ? catEl.value : "", poolInputEl.value);
        }
      });
    }

    const selectFilterStateKeys = {
      "filter-achievement-cat": "achievementCategory",
      "filter-expert-cat": "expertListCategory",
      "filter-expert-search-cat": "expertSearchCategory",
      "filter-talent-pool-cat": "talentPoolCategory",
      "filter-demand-type": "demandType",
      "filter-org-region": "orgRegion",
      "filter-capital-cat": "capitalCategory"
    };

    document.querySelectorAll("select[data-action]").forEach((element) => {
      if (element.__boundChange) return;
      const stateKey = selectFilterStateKeys[element.dataset.action];
      if (!stateKey) return;
      element.__boundChange = true;
      element.addEventListener("change", (event) => {
        const val = event.target.value || "";
        if (element.dataset.action === "filter-expert-search-cat") {
          const inputEl = document.getElementById("expertSearchInput");
          const descEl = document.getElementById("expertDemandDesc");
          const nextTag = "全部";
          const query = inputEl ? inputEl.value : "";
          const desc = descEl ? descEl.value : "";
          state.update({
            expertSearchCategory: val,
            expertSearchTag: nextTag,
            expertSearchQuery: query,
            expertSearchDesc: desc
          });
          const root = element.closest("[data-filter-select]");
          const selectedOpt = element.options[element.selectedIndex];
          const valueSpan = root?.querySelector(".filter-select-value");
          if (valueSpan && selectedOpt) valueSpan.textContent = selectedOpt.textContent;
          root?.querySelectorAll("[data-filter-select-option]").forEach((optBtn) => {
            const isMatch = (optBtn.dataset.filterValue || "") === val;
            optBtn.classList.toggle("is-selected", isMatch);
            optBtn.setAttribute("aria-selected", String(isMatch));
          });
          const tagRow = document.getElementById("expertSearchTagRow");
          if (tagRow && window.KZUI?.renderExpertDirectionTagsHtml) {
            tagRow.innerHTML = window.KZUI.renderExpertDirectionTagsHtml(val, nextTag);
            tagRow.scrollLeft = 0;
            bind();
          }
          if (descEl && window.KZUI?.expertDemandPlaceholder) {
            descEl.placeholder = window.KZUI.expertDemandPlaceholder(val, nextTag);
          }
          if (document.body.dataset.page === "expertMatchResult") {
            refreshExpertResultPage({ query, category: val, tag: nextTag, desc, withThinking: false });
          }
          return;
        }
        if (element.dataset.action === "filter-talent-pool-cat") {
          const poolInput = document.getElementById("talentPoolSearchInput");
          const poolQuery = poolInput ? poolInput.value : "";
          const root = element.closest("[data-filter-select]");
          const selectedOpt = element.options[element.selectedIndex];
          const valueSpan = root?.querySelector(".filter-select-value");
          if (valueSpan && selectedOpt) valueSpan.textContent = selectedOpt.textContent;
          root?.querySelectorAll("[data-filter-select-option]").forEach((optBtn) => {
            const isMatch = (optBtn.dataset.filterValue || "") === val;
            optBtn.classList.toggle("is-selected", isMatch);
            optBtn.setAttribute("aria-selected", String(isMatch));
          });
          const poolContainer = document.getElementById("talent-pool-container");
          if (poolContainer && window.KZUI?.renderTalentPoolListHtml) {
            poolContainer.innerHTML = window.KZUI.renderTalentPoolListHtml(val, poolQuery);
          }
          return;
        }
        const patch = {};
        patch[stateKey] = val;
        // 需求类型筛选在需求广场面板内，重新渲染后要留在该面板。
        if (element.dataset.action === "filter-demand-type") patch.marketPanel = "demand";
        state.update(patch);
        reloadUi();
      });
    });

    const closeFilterSelect = (root, restoreFocus = false) => {
      if (!root) return;
      root.classList.remove("is-open");
      root.querySelector("[data-filter-select-toggle]")?.setAttribute("aria-expanded", "false");
      if (restoreFocus) root.querySelector("[data-filter-select-toggle]")?.focus();
    };

    document.querySelectorAll("[data-filter-select-toggle]").forEach((button) => {
      if (button.__boundFilterToggle) return;
      button.__boundFilterToggle = true;
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const root = button.closest("[data-filter-select]");
        const willOpen = !root?.classList.contains("is-open");
        document.querySelectorAll("[data-filter-select].is-open").forEach((openRoot) => closeFilterSelect(openRoot));
        if (root && willOpen) {
          root.classList.add("is-open");
          button.setAttribute("aria-expanded", "true");
        }
      });
    });

    document.querySelectorAll("[data-filter-select-option]").forEach((option) => {
      if (option.__boundFilterOption) return;
      option.__boundFilterOption = true;
      option.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const root = option.closest("[data-filter-select]");
        const select = root?.querySelector("select[data-action]");
        if (!select) return;
        closeFilterSelect(root);
        select.value = option.dataset.filterValue || "";
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
    });

    if (!window.__kzFilterSelectDocumentBound) {
      window.__kzFilterSelectDocumentBound = true;
      document.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest("[data-filter-select]")) return;
        document.querySelectorAll("[data-filter-select].is-open").forEach((root) => closeFilterSelect(root));
      });
      document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        document.querySelectorAll("[data-filter-select].is-open").forEach((root) => closeFilterSelect(root, true));
      });
    }

    document.querySelectorAll("[data-action]").forEach((element) => {
      if (element.tagName === "SELECT") return;
      if (element.__boundAction) return;
      element.__boundAction = true;
      if (element.tagName === "INPUT" && element.dataset.action === "filter-expert-history") {
        element.addEventListener("input", (event) => {
          const term = event.target.value.toLowerCase();
          document.querySelectorAll(".history-item").forEach(item => {
            if (item.dataset.query.toLowerCase().includes(term)) {
              item.style.display = "block";
            } else {
              item.style.display = "none";
            }
          });
        });
        return;
      }

      if (element.dataset.action === "select-policy-node") {
        element.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            element.click();
          }
        });
      }

      element.addEventListener("click", (event) => {
        const action = element.dataset.action;
        if (action !== "toast") event.preventDefault();

        if (action === "switch-tab") {
          performTabSwitch(element.dataset.tabPage, element.getAttribute("href"));
          return;
        }

        if (action === "switch-ai-case" || action === "switch-need-case") {
          const rawHref = element.getAttribute("href");
          if (rawHref) {
            const targetUrl = new URL(rawHref, window.location.href);
            const scrollBox = document.querySelector(".need-match-case-switch");
            const savedScrollLeft = scrollBox ? scrollBox.scrollLeft : 0;
            try {
              window.history.replaceState({}, "", targetUrl.href);
            } catch (_) {
              window.location.replace(targetUrl.href);
              return;
            }
            reloadUi();
            const nextScrollBox = document.querySelector(".need-match-case-switch");
            if (nextScrollBox && savedScrollLeft) nextScrollBox.scrollLeft = savedScrollLeft;
          }
          return;
        }

        if (action === "go-back") {
          const fallback = element.getAttribute("href");
          if (window.KZNavigation?.safeBack) {
            window.KZNavigation.safeBack(fallback);
          } else if (window.history.length > 1) {
            window.history.back();
          } else {
            navigate(fallback, "pop");
          }
          return;
        }

        if (action === "expand") {
          element.classList.toggle("expanded");
          const statusEl = element.querySelector('.status');
          if (statusEl) {
            statusEl.textContent = element.classList.contains("expanded") ? "收起" : "展开";
          }
          return;
        }

        if (action === "toast") {
          toast(element.dataset.message || "操作成功");
          element.classList.toggle("active");
          return;
        }

        if (action === "switch-industry") {
          state.setIndustry(element.dataset.value);
          toast(`已切换为${element.dataset.value}产业链，相关图表和推荐已刷新。`);
          reloadUi();
        }

        if (action === "apply-region") {
          const current = state.read();
          state.update({ filters: { ...current.filters, region: element.dataset.value } });
          toast(`${element.dataset.value}已加入筛选条件。`);
          reloadUi();
        }

        if (action === "apply-time") {
          const current = state.read();
          state.update({ filters: { ...current.filters, time: element.dataset.value } });
          toast(`统计周期已切换为${element.dataset.value}。`);
          reloadUi();
        }

        if (action === "apply-enterprise-type") {
          const current = state.read();
          state.update({ filters: { ...current.filters, enterpriseType: element.dataset.value } });
          toast(`企业口径已切换为${element.dataset.value}。`);
          reloadUi();
        }

        if (action === "filter-policy-level") {
          const currentLevel = state.read().policyLevelFilter || "";
          const nextLevel = currentLevel === element.dataset.level ? "" : element.dataset.level;
          state.update({ policyLevelFilter: nextLevel });
          toast(nextLevel ? `已筛选「${nextLevel}」政策。` : "已显示全部层级政策。");
          reloadUi();
        }

        if (action === "filter-innovation-region") {
          const region = element.dataset.value || "全部";
          state.update({ innovationRegion: region });
          toast(region === "全部" ? "已展示全国全部挂链成果。" : `已筛选「${region}」挂链成果。`);
          reloadUi();
        }

        if (action === "save-filter") {
          const current = state.read();
          const filter = `${current.filters.industry} / ${current.filters.region} / ${current.filters.time} / ${current.filters.enterpriseType}`;
          state.saveFilter(filter);
          toast("筛选方案已保存到「我的 / 常用筛选」。");
          reloadUi();
        }

        if (action === "confirm-filter") {
          toast("筛选已应用，驾驶舱图表和列表已刷新。");
          window.setTimeout(() => navigate(window.KZUI.href("dashboard")), 450);
        }

        if (action === "select-policy-node") {
          const stepper = element.closest("[data-policy-stepper]");
          const idx = element.dataset.nodeIndex;
          if (stepper && idx !== undefined) {
            stepper.querySelectorAll("[data-action='select-policy-node']").forEach((nodeEl) => {
              const on = nodeEl.dataset.nodeIndex === idx;
              nodeEl.classList.toggle("is-selected", on);
              nodeEl.setAttribute("aria-selected", String(on));
            });
            stepper.querySelectorAll("[data-node-panel]").forEach((panelEl) => {
              panelEl.classList.toggle("hidden", panelEl.dataset.nodePanel !== idx);
            });
          }
          return;
        }

        if (action === "toggle-basis-item") {
          const itemEl = element.closest("[data-basis-item]");
          if (itemEl) {
            const isOpen = itemEl.classList.toggle("is-open");
            element.setAttribute("aria-expanded", String(isOpen));
            const accordion = element.closest("[data-basis-accordion]");
            const allBtn = accordion?.querySelector("[data-action='toggle-all-basis']");
            if (accordion && allBtn) {
              const items = Array.from(accordion.querySelectorAll("[data-basis-item]"));
              const allOpen = items.every((el) => el.classList.contains("is-open"));
              allBtn.textContent = allOpen ? "收起全部" : "展开全部";
            }
          }
          return;
        }

        if (action === "toggle-all-basis") {
          const accordion = element.closest("[data-basis-accordion]");
          if (accordion) {
            const items = Array.from(accordion.querySelectorAll("[data-basis-item]"));
            const shouldOpen = !items.every((el) => el.classList.contains("is-open"));
            items.forEach((el) => {
              el.classList.toggle("is-open", shouldOpen);
              el.querySelector("[data-action='toggle-basis-item']")?.setAttribute("aria-expanded", String(shouldOpen));
            });
            element.textContent = shouldOpen ? "收起全部" : "展开全部";
          }
          return;
        }

        if (action === "toggle-hero-fact") {
          const valEl = element.previousElementSibling;
          if (valEl) {
            const clamped = valEl.classList.toggle("is-clamped");
            element.textContent = clamped ? "展开全部 ▾" : "收起 ▴";
          }
          return;
        }

        if (action === "toggle-collected-section") {
          const article = element.closest(".collected-data-section");
          const body = article?.querySelector(".collected-data-section-body");
          if (body) {
            const collapsed = body.classList.toggle("is-collapsed");
            element.setAttribute("aria-expanded", String(!collapsed));
            element.innerHTML = collapsed ? "<span>展开全部内容</span> ▾" : "<span>收起内容</span> ▴";
          }
          return;
        }

        if (action === "switch-talent-tab") {
          const targetTab = element.dataset.tab === "pool" ? "pool" : "match";
          state.update({ talentMatchTab: targetTab });
          element.closest(".segment")?.querySelectorAll("button").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.tab === targetTab);
          });
          document.getElementById("talent-tab-match")?.classList.toggle("hidden", targetTab !== "match");
          document.getElementById("talent-tab-pool")?.classList.toggle("hidden", targetTab !== "pool");
          return;
        }

        if (action === "do-expert-search" || action === "filter-expert-tag") {
          const inputEl = document.getElementById("expertSearchInput");
          const catEl = document.getElementById("expertSearchCatFilter");
          const descEl = document.getElementById("expertDemandDesc");
          const activeChip = document.querySelector("#expertSearchTagRow .chip.active") || document.querySelector(".chip-row .chip.active");
          let currentTag = activeChip ? activeChip.dataset.tag : "全部";

          if (action === "filter-expert-tag") {
            currentTag = element.dataset.tag;
            element.closest(".chip-row")?.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
            element.classList.add("active");
          }

          const query = (inputEl ? inputEl.value : "").trim();
          const category = catEl ? (catEl.value || "") : "";
          const desc = (descEl ? descEl.value : "").trim();
          if (action === "filter-expert-tag" && descEl && window.KZUI?.expertDemandPlaceholder) {
            descEl.placeholder = window.KZUI.expertDemandPlaceholder(category, currentTag);
          }
          state.update({
            expertSearchQuery: query,
            expertSearchCategory: category,
            expertSearchTag: currentTag,
            expertSearchDesc: desc
          });
          const container = document.getElementById("expert-results-container");
          const slotEl = document.getElementById("expert-thinking-slot");

          if (action === "do-expert-search" && window.KZUI) {
            if (document.body.dataset.page === "expertMatchResult") {
              refreshExpertResultPage({
                query,
                category,
                tag: currentTag,
                desc,
                withThinking: true,
                searchBtn: element
              });
              return;
            }
            const params = { run: "1" };
            if (query) params.q = query;
            if (category) params.cat = category;
            if (currentTag && currentTag !== "全部") params.tag = currentTag;
            if (desc) {
              if (desc.length <= 300) params.desc = desc;
              else params.descRef = "1";
            }
            navigate(window.KZUI.href("expertMatchResult", params));
            return;
          }

          if (action === "filter-expert-tag" && document.body.dataset.page === "expertMatchResult") {
            refreshExpertResultPage({ query, category, tag: currentTag, desc, withThinking: false });
          }
        }

        if (action === "filter-capital-cat") {
          state.update({ capitalCategory: element.dataset.value });
          reloadUi();
        }

        if (action === "reset-filter") {
          const current = state.read();
          state.update({
            filters: {
              ...current.filters,
              region: "福建省",
              time: "近一年",
              enterpriseType: "高新技术企业",
              field: "集成电路"
            }
          });
          toast("非默认筛选已重置。");
          reloadUi();
        }

        if (action === "apply-filter") {
          const applied = state.applySavedFilter(element.dataset.filterId);
          toast(applied ? `已应用「${applied.title}」，正在返回对应业务页。` : "常用筛选已应用，正在返回对应业务页。");
          const targetPage = applied && applied.page === "market" ? "market" : "dashboard";
          window.setTimeout(() => navigate(window.KZUI.href(targetPage)), 450);
        }

        if (action === "delete-filter") {
          const id = element.dataset.filterId;
          if (id) {
            state.deleteFilter(id);
            toast("筛选方案已删除。");
            reloadUi();
          }
        }

        if (action === "delete-first-filter") {
          const first = state.read().savedFilters[0];
          if (first) {
            state.deleteFilter(first.id);
            toast("筛选方案已删除。");
            reloadUi();
          } else {
            toast("暂无可删除筛选方案。");
          }
        }

        if (action === "favorite") {
          const added = state.toggleFavorite({
            id: element.dataset.entityId,
            type: element.dataset.type || "关注对象",
            title: element.dataset.title || "关注对象"
          });
          toast(added ? "已加入我的关注，后续动态会进入消息中心。" : "已取消关注。");
          reloadUi();
        }

        if (action === "unfavorite") {
          const entityId = element.dataset.entityId;
          if (entityId) {
            state.removeFavorite(entityId);
            toast("已取消关注。");
            reloadUi();
          }
        }

        if (action === "regenerate-report") {
          const reportId = element.dataset.reportId;
          const updated = state.regenerateReport(reportId);
          toast(updated ? "报告已按最新数据重新生成。" : "报告已刷新。");
          reloadUi();
        }

        if (action === "delete-report") {
          const reportId = element.dataset.reportId;
          if (reportId) {
            openConfirmModal({
              title: "确认删除报告",
              message: "删除后将无法恢复该条本地研判记录，确定继续吗？",
              confirmText: "确认删除",
              onConfirm: () => {
                state.deleteReport(reportId);
                toast("报告已删除，正在返回报告列表...");
                window.setTimeout(() => navigate(window.KZUI.href("reports")), 450);
              }
            });
          }
          return;
        }

        if (action === "open-enterprise-profile") {
          openEnterpriseProfileModal();
          return;
        }

        if (action === "open-publish-demand") {
          openPublishDemandModal();
          return;
        }

        if (action === "calc-policy-fit") {
          const box = document.getElementById("policy-calc-box");
          const resultEl = document.getElementById("policy-calc-result");
          if (!box || !resultEl) return;
          const inFujian = document.getElementById("calc-in-fujian")?.checked;
          const highTech = document.getElementById("calc-high-tech")?.checked;
          const rdOk = document.getElementById("calc-rd-ratio")?.checked;
          const score = (inFujian ? 40 : 10) + (highTech ? 35 : 15) + (rdOk ? 25 : 10);
          const subsidy = box.dataset.policySubsidy || "最高50-200万元";
          const level = score >= 85 ? "high" : score >= 60 ? "mid" : "low";
          const levelText = score >= 85 ? "高度符合申报条件，建议立即准备材料" : score >= 60 ? "基本符合条件，建议补充佐证材料后申报" : "当前条件匹配偏低，建议先培育高企/研发资质";
          resultEl.removeAttribute("style");
          resultEl.className = `pc-result is-${level}`;
          resultEl.innerHTML = `<strong>测算匹配度：${score}分</strong><span>结论：${levelText}</span><span>参考扶持力度：${subsidy}</span>`;
          toast(`测算完成：匹配度 ${score} 分。`);
          return;
        }

        if (action === "toggle-thinking") {
          const box = element.closest("[data-thinking-box]");
          if (!box) return;
          const willCollapse = !box.classList.contains("is-collapsed");
          box.classList.toggle("is-collapsed", willCollapse);
          element.setAttribute("aria-expanded", String(!willCollapse));
          const toggleLabel = box.querySelector("[data-thinking-toggle-text]");
          if (toggleLabel) toggleLabel.textContent = willCollapse ? "查看推理过程 ▾" : "收起推理过程 ▴";
          return;
        }

        if (action === "run-agent-combo") {
          const inputEl = document.getElementById("agentComboInput");
          const query = (inputEl?.value || "").trim();
          if (!query) {
            toast("请输入您想查询的技术问题、专家方向或政策需求。");
            return;
          }
          state.update({ agentQuery: query });
          navigate(window.KZUI.href("agentComboResult", { q: query, run: "1" }));
          return;
        }

        if (action === "pick-agent-prompt") {
          const promptText = (element.dataset.prompt || "").trim();
          if (!promptText) return;
          state.update({ agentQuery: promptText });
          navigate(window.KZUI.href("agentComboResult", { q: promptText, run: "1" }));
          return;
        }

        if (action === "rerun-agent-combo") {
          const inputEl = document.getElementById("agentResultInput");
          const query = (inputEl?.value || "").trim();
          if (!query) {
            toast("请输入您想查询的技术问题、专家方向或政策需求。");
            return;
          }
          const metaEl = document.getElementById("agent-combo-result-meta");
          const activeTab = (metaEl && metaEl.dataset.tab) || "all";
          refreshAgentComboResultPage({ query, activeTab, withThinking: true, searchBtn: element });
          return;
        }

        if (action === "switch-agent-combo-prompt") {
          const promptText = (element.dataset.prompt || "").trim();
          if (!promptText) return;
          refreshAgentComboResultPage({ query: promptText, activeTab: "all", withThinking: true });
          return;
        }

        if (action === "filter-agent-combo-tab") {
          const nextTab = element.dataset.tab || "all";
          const metaEl = document.getElementById("agent-combo-result-meta");
          const inputEl = document.getElementById("agentResultInput");
          const query = ((inputEl ? inputEl.value : (metaEl?.dataset.query || "")) || "").trim();
          refreshAgentComboResultPage({ query, activeTab: nextTab, withThinking: false });
          return;
        }

        if (action === "open-booking") {
          openBookingModal({
            targetType: element.dataset.targetType || "合作对象",
            targetId: element.dataset.targetId || "",
            targetTitle: element.dataset.targetTitle || "目标项目",
            targetRoute: element.dataset.targetRoute || "mine"
          });
          return;
        }

        if (action === "toggle-subscription") {
          const sub = state.toggleSubscription(element.dataset.subId);
          toast(`${sub.title}已${sub.on ? "开启" : "关闭"}提醒。`);
          reloadUi();
        }

        if (action === "add-report") {
          const title = element.dataset.title || "AI 研判结果报告";
          const report = state.addReport(title);
          toast("报告已生成，正在为您打开...");
          window.setTimeout(() => navigate(window.KZUI.href("reportView", { id: report.id })), 600);
        }

        if (action === "add-reminder") {
          state.addNotification("政策提醒", "已创建政策/任务提醒，后续动态会进入消息中心。");
          toast("提醒已同步到消息中心。");
        }

        if (action === "open-ai-result-detail") {
          toggleAiResultDetail(element.dataset.detailId);
          return;
        }

        if (action === "export-need-match-pdf") {
          handleExportNeedMatchPdf();
          return;
        }

        if (action === "run-ai") {
          const btn = document.getElementById("run-ai-btn");
          if (btn) {
            btn.innerText = "正在深度思考中...";
            btn.style.opacity = "0.7";
            btn.style.pointerEvents = "none";
          }
          const valInput = document.getElementById("ai-input-val");
          const textInput = document.getElementById("ai-textarea-val");
          const inputVal = (valInput?.value || "").trim() || "当前目标";
          const textVal = (textInput?.value || "").trim();
          if (valInput) valInput.setAttribute("readonly", "true");
          if (textInput) textInput.setAttribute("readonly", "true");

          const page = document.body.dataset.page;
          const profile = state.read().enterpriseProfile || {};
          const processingEl = document.getElementById("ai-processing");
          const slotEl = document.getElementById("ai-thinking-slot");
          processingEl?.classList.remove("hidden");

          let thinkingLines = [];
          let dynamicAchRes = null;
          if (page === "achievementMatch") {
            dynamicAchRes = window.KZUI?.computeDynamicAchievementMatches
              ? window.KZUI.computeDynamicAchievementMatches(inputVal, textVal)
              : { total: 245, matchedCount: 5, top: [], terms: [] };
            const hitWords = dynamicAchRes.terms.slice(0, 4).join(" / ") || inputVal;
            thinkingLines = [
              `正在解析成果检索需求「${inputVal}」，提取核心技术特征：${hitWords}…`,
              `检索高校科技成果库（${dynamicAchRes.total} 项），过滤年份与产业化成熟度…`,
              `初筛命中 ${dynamicAchRes.matchedCount || dynamicAchRes.top.length} 项相关成果，结合应用场景交叉评估转化可行性…`,
              `完成技术契合度重排，输出 Top ${dynamicAchRes.top.length || 5} 推荐成果及对接依据。`
            ];
          } else if (page === "policyMatch") {
            thinkingLines = [
              `读取企业主体「${inputVal}」画像（${profile.region || "福建省"} · ${profile.qualification || "高新技术企业"}）…`,
              `提取政策匹配标签：${(textVal || "研发补贴、专精特新").slice(0, 28)}…`,
              `扫描国家 / 省 / 市 / 区四级科技政策库，核验注册地与研发投入门槛…`,
              `完成申报适配度打分与扶持额度测算，生成高优先级政策清单。`
            ];
          } else {
            thinkingLines = [
              `正在解析主体「${inputVal}」的供需特征与行业背景…`,
              `关联福建省重点产业链上下游知识图谱，识别潜在承接能力与技术互补点…`,
              `并发检索供需案例库与合作企业池，过滤地域与行业约束…`,
              `完成双向契合度加权排序，生成精准供需对接方案。`
            ];
          }

          playAiThinking({
            container: slotEl,
            lines: thinkingLines,
            onComplete: ({ durationLabel }) => {
              const resultEl = document.getElementById("ai-result");
              if (page === "achievementMatch" && !new URLSearchParams(window.location.search).has("case") && window.KZUI?.renderDynamicAchievementResultsHtml) {
                if (resultEl) resultEl.innerHTML = window.KZUI.renderDynamicAchievementResultsHtml(inputVal, textVal);
              } else if (page === "policyMatch" && !new URLSearchParams(window.location.search).has("case")) {
                if (resultEl && window.KZUI?.renderDynamicPolicyResultsHtml) {
                  resultEl.innerHTML = window.KZUI.renderDynamicPolicyResultsHtml(inputVal, textVal);
                }
                // 保持动态思考胶囊，并将当前输入的企业名称透传到政策解读链接
                document.querySelectorAll('a[data-policy-interpret="true"]').forEach((link) => {
                  const pid = link.dataset.policyId || "";
                  if (window.KZUI?.href) {
                    link.setAttribute("href", window.KZUI.href("policyInterpret", { id: pid, enterprise: inputVal }));
                  }
                });
              }
              if (slotEl && window.KZUI?.renderCollapsedThinkingHtml) {
                slotEl.innerHTML = window.KZUI.renderCollapsedThinkingHtml(thinkingLines, durationLabel);
              }
              resultEl?.classList.remove("hidden");
              document.getElementById("ai-initial")?.classList.add("hidden");
              bind();
              toast("AI 深度研判已完成，匹配结果已生成。");

              if (page === "needMatch") {
                const exportBtn = document.getElementById("need-match-export-btn");
                const payload = window.KZUI?.getNeedMatchExportPayload?.();
                const hasResults = Boolean(payload && Array.isArray(payload.items) && payload.items.length > 0);
                exportBtn?.classList.toggle("hidden", !hasResults);
                const resultUrl = new URL(window.location.href);
                resultUrl.searchParams.set("view", "results");
                window.history.replaceState({}, "", resultUrl);
              }

              const screen = document.querySelector(".app-screen");
              if (processingEl && screen) {
                const targetTop = processingEl.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop - 12;
                screen.scrollTop = Math.max(0, targetTop);
              }
            }
          });
        }

        if (action === "predict-enterprise") {
          const value = document.getElementById("enterpriseInput")?.value.trim();
          if (!value) {
            toast("请输入企业名称后再预测。");
            return;
          }
          const btn = document.getElementById("predict-btn");
          if (btn) {
            btn.innerText = "正在深度推演...";
            btn.style.opacity = "0.7";
            btn.style.pointerEvents = "none";
          }
          const input = document.getElementById("enterpriseInput");
          if (input) input.setAttribute("readonly", "true");

          const profile = state.read().enterpriseProfile || {};
          const processingEl = document.getElementById("predict-processing");
          const slotEl = document.getElementById("predict-thinking-slot");
          processingEl?.classList.remove("hidden");

          const predictLines = [
            `正在拉取「${value}」企业主体画像（${profile.industry || "重点产业"} · 研发投入占比 ${profile.rdRatio || "6.5%"}）…`,
            `分析近 3 年专利布局趋势与所在产业链上下游技术瓶颈…`,
            `关联全国高校院所科研团队库，推演未来 12–18 个月高优先级技术攻关需求…`,
            `已完成技术需求优先级排序与高校团队契合度预评估。`
          ];

          playAiThinking({
            container: slotEl,
            lines: predictLines,
            onComplete: ({ durationLabel }) => {
              if (slotEl && window.KZUI?.renderCollapsedThinkingHtml) {
                slotEl.innerHTML = window.KZUI.renderCollapsedThinkingHtml(predictLines, durationLabel);
              }
              document.getElementById("predict-result")?.classList.remove("hidden");
              document.getElementById("predict-initial")?.classList.add("hidden");
              const enterpriseLabel = document.getElementById("predict-enterprise-label");
              if (enterpriseLabel) enterpriseLabel.textContent = value;
              document.querySelectorAll('[data-action="generate-prediction-report"]').forEach((reportBtn) => {
                const suffix = reportBtn.dataset.reportSuffix || "技术预测报告";
                reportBtn.dataset.title = `${value}${suffix}`;
              });
              bind();
              toast(`已为「${value}」生成技术需求预测。`);

              const screen = document.querySelector(".app-screen");
              if (processingEl && screen) {
                const targetTop = processingEl.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop - 12;
                screen.scrollTop = Math.max(0, targetTop);
              }
            }
          });
        }

        if (action === "show-teams") {
          document.getElementById("team-result")?.classList.remove("hidden");
          document.getElementById("prediction-sticky")?.classList.remove("hidden");
          toast("全国高校团队匹配结果已刷新。");
        }

        if (action === "show-report-choice") {
          document.getElementById("report-choice")?.classList.remove("hidden");
          document.getElementById("prediction-sticky")?.classList.add("hidden");
          toast("请选择报告版本。");
        }

        if (action === "generate-prediction-report") {
          const report = state.addReport(element.dataset.title || "企业需求预测报告", "深度预测报告");
          toast("报告已生成，正在为您打开...");
          window.setTimeout(() => navigate(window.KZUI.href("reportView", { id: report.id })), 600);
        }

        if (action === "run-expert-search") {
          const queryInput = document.getElementById("expert-query");
          const query = queryInput.value.trim();
          if (!query) return toast("请输入有效关键词");
          
          state.update({ expertSearchStatus: true, expertQuery: query });
          
          queryInput.setAttribute("readonly", "true");
          element.innerText = "匹配引擎处理中...";
          element.style.opacity = "0.7";
          element.style.pointerEvents = "none";
          
          document.getElementById("expert-search-processing").classList.remove("hidden");
          setTimeout(() => {
            document.getElementById("expert-search-step1").classList.remove("hidden");
            setTimeout(() => {
              document.getElementById("expert-search-step2").classList.remove("hidden");
              setTimeout(() => {
                window.KZUI.render();
                bind();
                toast("智寻匹配完成，列表已生成。");
              }, 1500);
            }, 1200);
          }, 800);
        }

        if (action === "analyze-expert") {
           const cardId = element.dataset.id;
           const panel = document.getElementById(`expert-analysis-${cardId}`);
           if (panel.classList.contains("hidden")) {
             panel.classList.remove("hidden");
             element.textContent = "收起分析";
           } else {
             panel.classList.add("hidden");
             element.textContent = "查看依据";
           }
        }

        if (action === "save-expert-search") {
          const resultContainer = document.getElementById("expert-results-container");
          if (resultContainer?.classList.contains("hidden")) {
            toast("匹配结果正在生成，请稍候保存。");
            return;
          }
          const metaEl = document.getElementById("expert-match-result-meta");
          const inputEl = document.getElementById("expertSearchInput") || document.getElementById("expert-query");
          const catEl = document.getElementById("expertSearchCatFilter");
          const descEl = document.getElementById("expertDemandDesc");
          const activeChip = document.querySelector("#expertSearchTagRow .chip.active") || document.querySelector(".chip-row .chip.active");
          const tagLabel = activeChip
            ? (activeChip.dataset.tag && activeChip.dataset.tag !== "全部" ? activeChip.dataset.tag : "")
            : (metaEl?.dataset.tag && metaEl.dataset.tag !== "全部" ? metaEl.dataset.tag : "");
          const catLabel = catEl ? (catEl.value || "") : (metaEl?.dataset.cat || "");
          const descRaw = descEl ? (descEl.value || "") : (metaEl?.dataset.desc || "");
          const descLabel = descRaw.trim().slice(0, 18);
          const queryRaw = inputEl ? (inputEl.value || "") : (metaEl?.dataset.query || "");
          const query = queryRaw.trim() || [catLabel, descLabel, tagLabel].filter(Boolean).join(" · ") || "全部领域专家";
          let titleNodes = document.querySelectorAll("#expert-results-container .row-title-text");
          if (!titleNodes.length) {
            titleNodes = document.querySelectorAll(".expert-card[data-expert-id]");
          }
          let results = Array.from(titleNodes)
            .map((node) => node.dataset?.expertName || node.textContent?.trim())
            .filter(Boolean);
          results = Array.from(new Set(results)).slice(0, 6);
          if (!results.length) {
            toast("当前暂无可保存的检索结果。");
            return;
          }
          state.addExpertHistory(query, results);
          toast("检索结果已保存，正在进入回溯库...");
          setTimeout(() => navigate(window.KZUI.href("expertHistory")), 800);
        }

        if (action === "clear-new-home-search") {
          state.update({ newHomeQuery: "" });
          reloadUi();
          return;
        }

        if (action === "back-expert-search") {
          if (document.referrer && document.referrer.includes("expert-search.html") && window.history.length > 1) {
            window.KZNavigation?.rememberIntent?.("pop");
            window.history.back();
          } else {
            navigate(window.KZUI.href("expertSearch"), "pop");
          }
          return;
        }

        if (action === "nav-expert-search") {
          state.update({ expertSearchStatus: false });
          navigate(window.KZUI.href("expertSearch"));
        }

        if (action === "run-node-report") {
          const title = element.dataset.title || "核心节点研判简报";
          state.update({ pendingReportTitle: title });
          navigate(window.KZUI.href("nodeReportGenerating"));
        }

        // 三个筛选项已改为 <select>，由上面的 change 监听处理。

        if (action === "show-panel") {
          // 持久化分段选择：reloadUi() 会按模板重新渲染，不记住面板就会退回默认页。
          state.update({ marketPanel: element.dataset.target || "supply" });
          showPanel(element.dataset.target, element);
        }

        if (action === "select-collected-module") {
          const index = element.dataset.moduleIndex;
          document.querySelectorAll("[data-collected-module-tab]").forEach((tab) => {
            const active = tab.dataset.moduleIndex === index;
            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", String(active));
          });
          document.querySelectorAll("[data-collected-module-panel]").forEach((panel) => {
            panel.classList.toggle("hidden", panel.dataset.collectedModulePanel !== index);
          });
          return;
        }
      }, { once: false });
    });

    document.querySelectorAll(".result-preview[data-result-href], .result-preview[data-result-detail-id]").forEach((card) => {
      if (card.__boundResultClick) return;
      card.__boundResultClick = true;
      card.addEventListener("click", (event) => {
        if (event.target.closest("a, button")) return;
        if (card.dataset.resultHref) {
          navigate(card.dataset.resultHref);
          return;
        }
        if (card.dataset.resultDetailId) {
          toggleAiResultDetail(card.dataset.resultDetailId);
        }
      });
    });

    const toggleHomeBtn = document.getElementById("toggle-home-mode");
    if (toggleHomeBtn && !toggleHomeBtn.__boundToggle) {
      toggleHomeBtn.__boundToggle = true;
      toggleHomeBtn.addEventListener("click", () => {
        const isCurrentlyNew = document.body.dataset.page === "newHome";
        const newMode = isCurrentlyNew ? "classic" : "new";
        localStorage.setItem("kz-home-mode", newMode);
        const targetPage = newMode === "new" ? "newHome" : "home";
        const inPages = window.location.pathname.includes("/pages/");
        const targetUrl = newMode === "new"
          ? (inPages ? "../pages/new-home.html" : "pages/new-home.html")
          : (inPages ? "../index.html" : "index.html");
        performTabSwitch(targetPage, targetUrl, { modeSwitch: true });
        toast(newMode === "new" ? "已切换到企业服务端首页" : "已切换到产业分析端首页");
      });
    }
    try { mountDemandFab(); } catch (e) { /* 运行时不支持 DOM 挂载时忽略 */ }
  }

  function playAiThinking({ container, lines = [], stepMs = 520, onComplete }) {
    if (window.__kzThinkingCleanup) {
      window.__kzThinkingCleanup();
      window.__kzThinkingCleanup = null;
    }
    if (!container || !lines.length) {
      if (typeof onComplete === "function") onComplete({ durationLabel: "0.8 秒" });
      return;
    }

    const startTime = Date.now();
    const timers = [];
    let finished = false;

    container.innerHTML = `
      <div class="ai-thinking-box" data-thinking-box>
        <div class="ai-thinking-head" style="cursor:default;">
          <span class="ai-thinking-head-left">
            <span class="ai-thinking-dot"></span>
            <span data-thinking-status>科创智链 AI 正在深度思考（0.1 秒）…</span>
          </span>
          <span class="ai-thinking-toggle">推理中</span>
        </div>
        <div class="ai-thinking-body">
          <div class="ai-thinking-lines" data-thinking-lines></div>
        </div>
      </div>
    `;

    const statusEl = container.querySelector("[data-thinking-status]");
    const linesEl = container.querySelector("[data-thinking-lines]");

    const tickInterval = window.setInterval(() => {
      if (finished) return;
      const elapsed = Math.max(0.1, (Date.now() - startTime) / 1000).toFixed(1);
      if (statusEl) statusEl.textContent = `科创智链 AI 正在深度思考（${elapsed} 秒）…`;
    }, 100);

    const cleanup = () => {
      finished = true;
      window.clearInterval(tickInterval);
      timers.forEach((t) => window.clearTimeout(t));
    };
    window.__kzThinkingCleanup = cleanup;

    const streamLine = (index) => {
      if (finished) return;
      if (index >= lines.length) {
        const doneTimer = window.setTimeout(() => {
          if (finished) return;
          const durationLabel = `${Math.max(1.2, (Date.now() - startTime) / 1000).toFixed(1)} 秒`;
          cleanup();
          window.__kzThinkingCleanup = null;
          if (typeof onComplete === "function") onComplete({ durationLabel });
        }, 260);
        timers.push(doneTimer);
        return;
      }

      const fullText = String(lines[index] || "");
      const lineNode = document.createElement("div");
      lineNode.className = "ai-thinking-line";
      const textSpan = document.createElement("span");
      const cursorSpan = document.createElement("span");
      cursorSpan.className = "ai-thinking-cursor";
      lineNode.appendChild(textSpan);
      lineNode.appendChild(cursorSpan);
      linesEl.appendChild(lineNode);

      const chars = Array.from(fullText);
      const chunks = Math.min(10, Math.max(4, Math.ceil(chars.length / 4)));
      const chunkSize = Math.ceil(chars.length / chunks);
      const charDelay = Math.max(24, Math.floor((stepMs - 90) / chunks));
      let pos = 0;

      const stepChar = () => {
        if (finished) return;
        pos = Math.min(chars.length, pos + chunkSize);
        textSpan.textContent = chars.slice(0, pos).join("");
        if (pos < chars.length) {
          timers.push(window.setTimeout(stepChar, charDelay));
        } else {
          cursorSpan.remove();
          timers.push(window.setTimeout(() => streamLine(index + 1), 90));
        }
      };
      stepChar();
    };

    streamLine(0);
  }

  function openConfirmModal({ title, message, confirmText = "确认", onConfirm }) {
    document.getElementById("kz-confirm-modal")?.remove();
    const shell = document.querySelector(".phone-shell") || document.body;
    const isScoped = shell !== document.body;
    const overlay = document.createElement("div");
    overlay.id = "kz-confirm-modal";
    overlay.style.cssText = `position:${isScoped ? "absolute" : "fixed"};inset:0;z-index:9999;background:rgba(15,23,42,0.52);display:flex;align-items:center;justify-content:center;padding:20px;`;
    overlay.innerHTML = `
      <div style="width:100%;max-width:340px;background:#fff;border-radius:14px;padding:18px;box-shadow:0 20px 45px rgba(15,23,42,0.22);">
        <div id="kz-confirm-title" style="font-size:16px;font-weight:700;color:#0f172a;margin-bottom:8px;"></div>
        <div id="kz-confirm-msg" style="font-size:13px;color:#475569;line-height:1.5;margin-bottom:16px;"></div>
        <div style="display:flex;gap:8px;">
          <button type="button" id="kz-confirm-cancel" class="ghost-btn" style="flex:1;">取消</button>
          <button type="button" id="kz-confirm-ok" class="danger-btn" style="flex:1;"></button>
        </div>
      </div>
    `;
    shell.appendChild(overlay);
    overlay.querySelector("#kz-confirm-title").textContent = title;
    overlay.querySelector("#kz-confirm-msg").textContent = message;
    overlay.querySelector("#kz-confirm-ok").textContent = confirmText;
    const close = () => overlay.remove();
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    overlay.querySelector("#kz-confirm-cancel")?.addEventListener("click", close);
    overlay.querySelector("#kz-confirm-ok")?.addEventListener("click", () => {
      close();
      if (typeof onConfirm === "function") onConfirm();
    });
  }

  function openEnterpriseProfileModal() {
    document.getElementById("kz-profile-modal")?.remove();
    const profile = (state.read() && state.read().enterpriseProfile) || {};
    const overlay = document.createElement("div");
    overlay.id = "kz-profile-modal";
    overlay.className = "kz-modal";
    overlay.innerHTML = `
      <div class="kz-profile" role="dialog" aria-label="编辑我的企业档案">
        <div class="kz-profile__head">
          <div class="kz-profile__head-copy">
            <div class="kz-profile__title">编辑我的企业档案</div>
            <div class="kz-profile__sub">保存后将自动联动政策测算、需求预测与对接预约</div>
          </div>
          <button type="button" id="kz-profile-close" class="kz-profile__close" aria-label="关闭">×</button>
        </div>
        <form id="kz-profile-form" class="kz-profile__form">
          <label class="kz-profile__field"><span>企业名称 *</span><input name="name" required /></label>
          <div class="kz-profile__grid">
            <label class="kz-profile__field"><span>所属行业</span><input name="industry" /></label>
            <label class="kz-profile__field"><span>所在设区市</span><input name="region" /></label>
          </div>
          <div class="kz-profile__grid">
            <label class="kz-profile__field"><span>企业资质</span><input name="qualification" /></label>
            <label class="kz-profile__field"><span>研发投入占比</span><input name="rdRatio" /></label>
          </div>
          <div class="kz-profile__grid">
            <label class="kz-profile__field"><span>联系人</span><input name="contactName" required /></label>
            <label class="kz-profile__field"><span>联系电话</span><input name="phone" required /></label>
          </div>
          <div class="kz-profile__actions">
            <button type="button" id="kz-profile-cancel" class="ghost-btn">取消</button>
            <button type="submit" class="action-btn">保存企业档案</button>
          </div>
        </form>
      </div>
    `;
    const shell = document.querySelector(".phone-shell");
    (shell || document.body).appendChild(overlay);
    const form = overlay.querySelector("#kz-profile-form");
    ["name", "industry", "region", "qualification", "rdRatio", "contactName", "phone"].forEach((k) => {
      if (form.elements && form.elements[k]) form.elements[k].value = profile[k] || "";
    });
    const close = () => overlay.remove();
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    overlay.querySelector("#kz-profile-close")?.addEventListener("click", close);
    overlay.querySelector("#kz-profile-cancel")?.addEventListener("click", close);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      state.updateEnterpriseProfile({
        name: String(fd.get("name") || "").trim(),
        industry: String(fd.get("industry") || "").trim() || "电子信息",
        region: String(fd.get("region") || "").trim() || "福州市",
        qualification: String(fd.get("qualification") || "").trim() || "高新技术企业",
        rdRatio: String(fd.get("rdRatio") || "").trim() || "5%",
        contactName: String(fd.get("contactName") || "").trim() || "张明",
        phone: String(fd.get("phone") || "").trim() || "138-0000-8888"
      });
      close();
      toast("企业档案已更新并同步至全站匹配引擎。");
      reloadUi();
    });
  }

  function openPublishDemandModal() {
    document.getElementById("kz-demand-modal")?.remove();
    const profile = state.read().enterpriseProfile || {};
    const shell = document.querySelector(".phone-shell") || document.body;
    const isScoped = shell !== document.body;
    const overlay = document.createElement("div");
    overlay.id = "kz-demand-modal";
    overlay.style.cssText = `position:${isScoped ? "absolute" : "fixed"};inset:0;z-index:9999;background:rgba(15,23,42,0.52);display:flex;align-items:flex-end;justify-content:center;padding:16px;`;
    overlay.innerHTML = `
      <div style="width:100%;max-width:420px;background:#fff;border-radius:16px;padding:18px;box-shadow:0 20px 45px rgba(15,23,42,0.22);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div style="font-size:16px;font-weight:700;color:#0f172a;">发布企业科创需求</div>
            <div style="font-size:12px;color:#64748b;margin-top:2px;">发布后立即上线需求广场并触发智能匹配</div>
          </div>
          <button type="button" id="kz-demand-close" style="border:none;background:#f1f5f9;color:#475569;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:16px;">×</button>
        </div>
        <form id="kz-demand-form" style="display:flex;flex-direction:column;gap:10px;">
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>需求标题 *</span><input name="title" required placeholder="例如：高导热碳化硅功率模块封装工艺攻关" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>需求类型</span><select name="demandType" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;"><option value="技术需求">技术需求</option><option value="人才需求">人才需求</option><option value="成果需求">成果需求</option><option value="产学研">产学研</option><option value="资金需求">资金需求</option></select></label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>紧急程度</span><select name="urgency" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;"><option value="紧急">紧急</option><option value="高优先">高优先</option><option value="常规">常规</option></select></label>
          </div>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>所属领域</span><input name="field" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>技术难点与合作要求</span><textarea name="difficulty" rows="3" placeholder="简述关键技术指标、中试条件或预算区间..." style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:none;"></textarea></label>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button type="button" id="kz-demand-cancel" class="ghost-btn" style="flex:1;">取消</button>
            <button type="submit" class="action-btn" style="flex:1;">立即发布</button>
          </div>
        </form>
      </div>
    `;
    shell.appendChild(overlay);
    const form = overlay.querySelector("#kz-demand-form");
    if (form.elements.field) form.elements.field.value = profile.industry || "电子信息";
    const close = () => overlay.remove();
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    overlay.querySelector("#kz-demand-close")?.addEventListener("click", close);
    overlay.querySelector("#kz-demand-cancel")?.addEventListener("click", close);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const title = String(fd.get("title") || "").trim();
      if (!title) {
        toast("请填写需求标题。");
        return;
      }
      state.addDemand({
        title,
        demandType: String(fd.get("demandType") || "技术需求"),
        urgency: String(fd.get("urgency") || "紧急"),
        field: String(fd.get("field") || profile.industry || "电子信息").trim(),
        difficulty: String(fd.get("difficulty") || "").trim() || "寻求省内外高校及科研团队联合技术攻关。"
      });
      close();
      toast("需求发布成功！已置顶展示在「需求广场」。");
      reloadUi();
    });
  }

  function openBookingModal(target) {
    document.getElementById("kz-booking-modal")?.remove();
    const profile = state.read().enterpriseProfile || {};
    const shell = document.querySelector(".phone-shell") || document.body;
    const isScoped = shell !== document.body;
    const overlay = document.createElement("div");
    overlay.id = "kz-booking-modal";
    overlay.style.cssText = `position:${isScoped ? "absolute" : "fixed"};inset:0;z-index:9999;background:rgba(15,23,42,0.52);display:flex;align-items:flex-end;justify-content:center;padding:16px;`;
    const actionName = target.targetType === "金融产品" ? "金融咨询预约" : "产学研对接预约";
    overlay.innerHTML = `
      <div style="width:100%;max-width:420px;background:#fff;border-radius:16px;padding:18px;box-shadow:0 20px 45px rgba(15,23,42,0.22);font-family:inherit;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div style="font-size:16px;font-weight:700;color:#0f172a;">${actionName}</div>
            <div id="kz-booking-target-title" style="font-size:12px;color:#64748b;margin-top:2px;"></div>
          </div>
          <button type="button" id="kz-booking-close" style="border:none;background:#f1f5f9;color:#475569;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:16px;line-height:1;">×</button>
        </div>
        <form id="kz-booking-form" style="display:flex;flex-direction:column;gap:10px;">
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;">
            <span>联系人姓名 *</span>
            <input name="contactName" required style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;">
            <span>所属企业/单位 *</span>
            <input name="orgName" required style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;">
            <span>联系电话 *</span>
            <input name="phone" required placeholder="请输入手机号或固话" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />
          </label>
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;">
            <span>对接需求简述</span>
            <textarea name="note" rows="3" placeholder="简述合作意向、期望沟通时间或技术指标..." style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;resize:none;"></textarea>
          </label>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button type="button" id="kz-booking-cancel" class="ghost-btn" style="flex:1;">取消</button>
            <button type="submit" class="action-btn" style="flex:1;">提交预约</button>
          </div>
        </form>
      </div>
    `;
    shell.appendChild(overlay);
    const bForm = overlay.querySelector("#kz-booking-form");
    if (bForm) {
      bForm.elements.contactName.value = profile.contactName || "张明";
      bForm.elements.orgName.value = profile.name || "福建智链微电子科技有限公司";
      bForm.elements.phone.value = profile.phone || "138-0000-8888";
    }
    const titleEl = overlay.querySelector("#kz-booking-target-title");
    if (titleEl) titleEl.textContent = `对象：${target.targetTitle || ""}`;
    const close = () => overlay.remove();
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) close();
    });
    overlay.querySelector("#kz-booking-close")?.addEventListener("click", close);
    overlay.querySelector("#kz-booking-cancel")?.addEventListener("click", close);
    overlay.querySelector("#kz-booking-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const contactName = String(formData.get("contactName") || "").trim();
      const orgName = String(formData.get("orgName") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const note = String(formData.get("note") || "").trim();
      if (!contactName || !phone) {
        toast("请填写联系人和联系电话。");
        return;
      }
      state.addAppointment({
        ...target,
        contactName,
        orgName,
        phone,
        note
      });
      close();
      toast("预约已提交，可在「我的工作台」和「消息中心」查看进度。");
    });
  }

  function buildPdfFromJpegPages(pages) {
    const encoder = new TextEncoder();
    const chunks = [];
    let offset = 0;
    const offsets = {};

    const pushBytes = (u8) => {
      chunks.push(u8);
      offset += u8.length;
    };
    const pushStr = (str) => pushBytes(encoder.encode(str));

    pushStr("%PDF-1.4\n");
    pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

    const pageCount = pages.length;
    const totalObjs = 2 + pageCount * 3;
    const kidsRefs = pages.map((_, idx) => `${3 + idx * 3} 0 R`).join(" ");

    offsets[1] = offset;
    pushStr(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);

    offsets[2] = offset;
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [ ${kidsRefs} ] /Count ${pageCount} >>\nendobj\n`);

    pages.forEach((page, idx) => {
      const pageId = 3 + idx * 3;
      const imgId = 4 + idx * 3;
      const contentId = 5 + idx * 3;
      const streamStr = "q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n";
      const streamBytes = encoder.encode(streamStr);

      offsets[pageId] = offset;
      pushStr(
        `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 595.28 841.89 ] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
      );

      offsets[imgId] = offset;
      pushStr(
        `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.width} /Height ${page.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.bytes.length} >>\nstream\n`
      );
      pushBytes(page.bytes);
      pushStr(`\nendstream\nendobj\n`);

      offsets[contentId] = offset;
      pushStr(`${contentId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
      pushBytes(streamBytes);
      pushStr(`endstream\nendobj\n`);
    });

    const xrefOffset = offset;
    pushStr(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`);
    for (let id = 1; id <= totalObjs; id += 1) {
      pushStr(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
    }
    pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

    const totalLength = chunks.reduce((sum, part) => sum + part.length, 0);
    const out = new Uint8Array(totalLength);
    let cursor = 0;
    chunks.forEach((part) => {
      out.set(part, cursor);
      cursor += part.length;
    });
    return out;
  }

  function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(",")[1] || "";
    const binary = window.atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function renderNeedMatchPdfPages(payload) {
    const W = 1240;
    const H = 1754;
    const M = 68;
    const CW = W - M * 2;
    const FONT = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
    const canvases = [];

    const drawRoundRect = (ctx, x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const wrapLines = (ctx, text, maxWidth) => {
      const str = String(text || "").replace(/\r/g, "");
      const lines = [];
      str.split("\n").forEach((para) => {
        let line = "";
        for (const ch of para) {
          const test = line + ch;
          if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = ch;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
      });
      return lines.length ? lines : [""];
    };

    const createPage = () => {
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);
      canvases.push(canvas);
      return { canvas, ctx };
    };

    let { ctx } = createPage();
    let y = 0;

    // 顶部品牌页眉
    const grad = ctx.createLinearGradient(0, 0, W, 190);
    grad.addColorStop(0, "#165dff");
    grad.addColorStop(1, "#0f3fb8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 196);

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText("科创智链AI · 福建省科技资源研判平台", M, 60);

    ctx.fillStyle = "#ffffff";
    ctx.font = `700 42px ${FONT}`;
    ctx.fillText("企业需求匹配资源清单", M, 118);

    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = `400 22px ${FONT}`;
    ctx.fillText(`匹配模式：${payload.modeLabel}   |   匹配资源数：${payload.items.length} 项   |   导出时间：${stamp}`, M, 162);

    y = 228;

    // 输入企业主体信息卡片
    const inputName = payload.input.name || "目标企业";
    const inputMeta = `${payload.input.region || "福建省"} · ${payload.input.industry || "重点产业链"}${payload.input.phone ? ` · 电话：${payload.input.phone}` : ""}`;
    ctx.font = `400 22px ${FONT}`;
    const profileLines = wrapLines(ctx, `${payload.input.profileLabel || "企业画像"}：${payload.input.profile || "—"}`, CW - 56);
    const introH = 114 + profileLines.length * 32;

    drawRoundRect(ctx, M, y, CW, introH, 16);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#165dff";
    ctx.fillRect(M, y + 20, 6, introH - 40);

    ctx.fillStyle = "#0f172a";
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText(`输入主体：${inputName}`, M + 28, y + 48);

    ctx.fillStyle = "#475569";
    ctx.font = `500 21px ${FONT}`;
    ctx.fillText(inputMeta, M + 28, y + 84);

    ctx.fillStyle = "#334155";
    ctx.font = `400 22px ${FONT}`;
    profileLines.forEach((line, i) => {
      ctx.fillText(line, M + 28, y + 122 + i * 32);
    });

    y += introH + 34;

    // 清单标题
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 28px ${FONT}`;
    ctx.fillText("标准化匹配资源清单与匹配依据", M, y);
    ctx.fillStyle = "#64748b";
    ctx.font = `400 20px ${FONT}`;
    ctx.fillText("综合技术适配性（45%）、合作可行性（35%）、地域匹配度（20%）加权计算", M, y + 32);
    y += 56;

    payload.items.forEach((item, idx) => {
      const m = item.metrics || { score: 92, tech: 94, coop: 91, region: 90 };
      const summaryLabel = payload.mode === "requester" ? "承接关系 / 核心能力" : "核心能力 / 匹配依据";
      const summaryText = payload.mode === "requester"
        ? `${item.provider}可承接${inputName}提出的该项需求。${item.reason || ""}`
        : (item.reason || "");

      ctx.font = `400 21px ${FONT}`;
      const reasonLines = wrapLines(ctx, summaryText, CW - 56);
      const cardH = 266 + reasonLines.length * 30;

      if (y + cardH > H - 110) {
        ({ ctx } = createPage());
        y = 76;
        ctx.fillStyle = "#64748b";
        ctx.font = `500 20px ${FONT}`;
        ctx.fillText(`企业需求匹配资源清单（续） · ${inputName}`, M, y);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(M, y + 16);
        ctx.lineTo(W - M, y + 16);
        ctx.stroke();
        y += 44;
      }

      drawRoundRect(ctx, M, y, CW, cardH, 16);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#dbe4f0";
      ctx.lineWidth = 2;
      ctx.stroke();

      // 序号徽章
      drawRoundRect(ctx, M + 24, y + 24, 42, 42, 10);
      ctx.fillStyle = "#eff6ff";
      ctx.fill();
      ctx.fillStyle = "#165dff";
      ctx.font = `700 22px ${FONT}`;
      ctx.fillText(String(idx + 1).padStart(2, "0"), M + 32, y + 53);

      // 标题与领域
      ctx.fillStyle = "#0f172a";
      ctx.font = `700 26px ${FONT}`;
      const titleText = String(item.name || "");
      const clippedTitle = titleText.length > 26 ? `${titleText.slice(0, 26)}…` : titleText;
      ctx.fillText(clippedTitle, M + 80, y + 48);

      ctx.fillStyle = "#64748b";
      ctx.font = `500 20px ${FONT}`;
      ctx.fillText(`细分领域：${item.field || "重点产业"}`, M + 80, y + 78);

      // 右上角匹配度得分
      drawRoundRect(ctx, W - M - 164, y + 20, 140, 62, 12);
      ctx.fillStyle = "#eff6ff";
      ctx.fill();
      ctx.fillStyle = "#64748b";
      ctx.font = `500 17px ${FONT}`;
      ctx.fillText("综合匹配度", W - M - 140, y + 43);
      ctx.fillStyle = "#165dff";
      ctx.font = `700 28px ${FONT}`;
      ctx.fillText(`${m.score} 分`, W - M - 134, y + 74);

      // 三个维度进度条
      const dims = [
        { label: "技术适配性", val: m.tech },
        { label: "合作可行性", val: m.coop },
        { label: "地域匹配度", val: m.region }
      ];
      const colW = (CW - 56 - 40) / 3;
      const barY = y + 108;
      dims.forEach((d, di) => {
        const bx = M + 28 + di * (colW + 20);
        ctx.fillStyle = "#475569";
        ctx.font = `500 19px ${FONT}`;
        ctx.fillText(d.label, bx, barY);
        ctx.fillStyle = "#165dff";
        ctx.font = `700 19px ${FONT}`;
        ctx.fillText(`${d.val}%`, bx + colW - 48, barY);

        drawRoundRect(ctx, bx, barY + 10, colW, 12, 6);
        ctx.fillStyle = "#e2e8f0";
        ctx.fill();

        drawRoundRect(ctx, bx, barY + 10, Math.max(12, (colW * d.val) / 100), 12, 6);
        ctx.fillStyle = "#165dff";
        ctx.fill();
      });

      // 供需主体信息
      const partyY = y + 166;
      ctx.fillStyle = "#334155";
      ctx.font = `600 20px ${FONT}`;
      ctx.fillText(`需求方：${item.requester || "—"}${item.requesterPhone ? `（${item.requesterPhone}）` : ""}`, M + 28, partyY);
      ctx.fillText(`承接方：${item.provider || "—"}${item.providerPhone ? `（${item.providerPhone}）` : ""}`, M + 28, partyY + 32);

      // 匹配依据 / 核心能力
      ctx.fillStyle = "#64748b";
      ctx.font = `600 19px ${FONT}`;
      ctx.fillText(`${summaryLabel}：`, M + 28, partyY + 68);

      ctx.fillStyle = "#334155";
      ctx.font = `400 21px ${FONT}`;
      reasonLines.forEach((line, li) => {
        ctx.fillText(line, M + 28, partyY + 98 + li * 30);
      });

      y += cardH + 24;
    });

    // 页脚页码
    canvases.forEach((canvas, idx) => {
      const fctx = canvas.getContext("2d");
      fctx.strokeStyle = "#e2e8f0";
      fctx.lineWidth = 1.5;
      fctx.beginPath();
      fctx.moveTo(M, H - 72);
      fctx.lineTo(W - M, H - 72);
      fctx.stroke();

      fctx.fillStyle = "#94a3b8";
      fctx.font = `400 19px ${FONT}`;
      fctx.fillText("科创智链AI · 需求匹配标准化结构化导出文件", M, H - 40);
      const pageLabel = `第 ${idx + 1} 页 / 共 ${canvases.length} 页`;
      const labelW = fctx.measureText(pageLabel).width;
      fctx.fillText(pageLabel, W - M - labelW, H - 40);
    });

    return canvases.map((canvas) => ({
      width: canvas.width,
      height: canvas.height,
      bytes: dataUrlToUint8Array(canvas.toDataURL("image/jpeg", 0.92))
    }));
  }

  function handleExportNeedMatchPdf() {
    if (window.__kzExportingPdf) return;
    const payload = window.KZUI?.getNeedMatchExportPayload?.();
    if (!payload || !payload.items.length) {
      toast("暂无可导出的匹配资源清单。");
      return;
    }

    window.__kzExportingPdf = true;
    const mountHost = document.querySelector(".phone-shell") || document.body;
    const isScoped = mountHost !== document.body;
    const overlay = document.createElement("div");
    overlay.id = "pdf-export-overlay";
    overlay.style.cssText = `position:${isScoped ? "absolute" : "fixed"};inset:0;z-index:999;background:rgba(15,23,42,0.52);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:24px;`;
    overlay.innerHTML = `
      <div style="width:100%;max-width:270px;background:#fff;border-radius:16px;padding:22px 18px;box-shadow:0 20px 45px rgba(15,23,42,0.22);text-align:center;">
        <div style="width:42px;height:42px;margin:0 auto 12px;border-radius:50%;border:3px solid #dbeafe;border-top-color:#165dff;animation:kz-spin 0.85s linear infinite;"></div>
        <div style="font-size:15px;font-weight:700;color:#0f172a;margin-bottom:6px;">正在导出 PDF 文件</div>
        <div id="pdf-export-step" style="font-size:12px;color:#64748b;line-height:1.5;">1/3 正在整合匹配资源清单与多维匹配依据...</div>
      </div>
    `;
    if (!document.getElementById("kz-spin-style")) {
      const styleEl = document.createElement("style");
      styleEl.id = "kz-spin-style";
      styleEl.textContent = "@keyframes kz-spin { to { transform: rotate(360deg); } }";
      document.head.appendChild(styleEl);
    }
    mountHost.appendChild(overlay);

    const stepEl = overlay.querySelector("#pdf-export-step");
    window.setTimeout(() => {
      if (stepEl) stepEl.textContent = "2/3 正在进行结构化排版并渲染 PDF 页面...";
    }, 650);

    window.setTimeout(() => {
      if (stepEl) stepEl.textContent = "3/3 正在生成可查看 PDF 文档并触发下载...";
      try {
        const jpegPages = renderNeedMatchPdfPages(payload);
        const pdfBytes = buildPdfFromJpegPages(jpegPages);
        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const safeName = String(payload.input.name || "企业需求").replace(/[\\/:*?"<>|\s]+/g, "").slice(0, 18);
        const now = new Date();
        const dateTag = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
        const a = document.createElement("a");
        a.href = url;
        a.download = `需求匹配资源清单_${safeName}_${dateTag}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 10000);
        window.setTimeout(() => {
          overlay.remove();
          window.__kzExportingPdf = false;
          toast(`PDF 导出成功（共 ${jpegPages.length} 页），已开始下载。`);
        }, 550);
      } catch (err) {
        console.error("PDF export failed:", err);
        overlay.remove();
        window.__kzExportingPdf = false;
        toast("PDF 导出失败，请重试。");
      }
    }, 1500);
  }

  function runNodeReportProgress() {
    if (document.body.dataset.page !== "nodeReportGenerating" || window.__kzNodeReportRunning) return;
    window.__kzNodeReportRunning = true;
    window.setTimeout(() => {
      const step2 = document.getElementById("node-report-step2");
      step2?.classList.remove("hidden");
      step2?.classList.add("active");
      window.setTimeout(() => {
        const step3 = document.getElementById("node-report-step3");
        step3?.classList.remove("hidden");
        step3?.classList.add("active");
        window.setTimeout(() => {
          const finalTitle = state.read().pendingReportTitle || "核心节点研判简报";
          const report = state.addReport(finalTitle, "产业链预警与研判");
          toast("报告已生成，正在为您打开...");
          window.setTimeout(() => navigate(window.KZUI.href("reportView", { id: report.id })), 800);
        }, 900);
      }, 1100);
    }, 600);
  }

  function runExpertMatchResultThinking() {
    if (document.body.dataset.page !== "expertMatchResult" || window.__kzExpertResultThinkingRunning) return;
    const slotEl = document.getElementById("expert-result-thinking-slot");
    const container = document.getElementById("expert-results-container");
    const metaEl = document.getElementById("expert-match-result-meta");
    if (!slotEl || !container || slotEl.dataset.runThinking !== "1") return;

    window.__kzExpertResultThinkingRunning = true;
    const inputEl = document.getElementById("expertSearchInput");
    const catEl = document.getElementById("expertSearchCatFilter");
    const descEl = document.getElementById("expertDemandDesc");
    const activeChip = document.querySelector("#expertSearchTagRow .chip.active");
    const query = (inputEl ? inputEl.value : (metaEl?.dataset.query || "")).trim();
    const category = (catEl ? (catEl.value || "") : (metaEl?.dataset.cat || "")).trim();
    const tag = (activeChip ? activeChip.dataset.tag : (metaEl?.dataset.tag || "全部")) || "全部";
    const desc = (descEl ? descEl.value : (metaEl?.dataset.desc || "")).trim();
    refreshExpertResultPage({ query, category, tag, desc, withThinking: true });
  }

  function runAgentComboResultThinking() {
    if (document.body.dataset.page !== "agentComboResult" || window.__kzAgentResultThinkingRunning) return;
    const slotEl = document.getElementById("agent-result-thinking-slot");
    const container = document.getElementById("agent-combo-results-container");
    const metaEl = document.getElementById("agent-combo-result-meta");
    if (!slotEl || !container || slotEl.dataset.runThinking !== "1") return;

    window.__kzAgentResultThinkingRunning = true;
    const inputEl = document.getElementById("agentResultInput");
    const query = (inputEl ? inputEl.value : (metaEl?.dataset.query || "")).trim();
    const activeTab = (metaEl?.dataset.tab || "all").trim() || "all";
    refreshAgentComboResultPage({ query, activeTab, withThinking: true });
  }

  // 找服务「发需求」：右下角圆形悬浮按钮，可按住拖动，松手吸附最近的左/右边缘并记忆位置。
  function mountDemandFab() {
    if (window.__kzSvFabResizeCleanup) {
      window.__kzSvFabResizeCleanup();
      window.__kzSvFabResizeCleanup = null;
    }
    const shell = document.querySelector(".phone-shell");
    shell?.querySelector(".sv-fab")?.remove();
    if (!shell || document.body.dataset.page !== "market") return;
    const STORE = "kz.svFabPos";
    const SIZE = 56, MARGIN = 12, TOP_SAFE = 54, TAB_H = 84;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) { saved = null; }
    if (!saved || saved.v !== 2) saved = null;

    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "sv-fab";
    fab.setAttribute("aria-label", "发需求");
    fab.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span class="sv-fab__text">发需求</span>';
    shell.appendChild(fab);

    const bounds = () => {
      const r = shell.getBoundingClientRect();
      const minX = MARGIN, maxX = Math.max(MARGIN, r.width - SIZE - MARGIN);
      const minY = TOP_SAFE, maxY = Math.max(TOP_SAFE, r.height - TAB_H - SIZE - MARGIN);
      return { minX, maxX, minY, maxY, w: r.width };
    };
    const place = (x, y, animate) => {
      const b = bounds();
      const nx = Math.min(b.maxX, Math.max(b.minX, x));
      const ny = Math.min(b.maxY, Math.max(b.minY, y));
      if (animate) {
        fab.classList.remove("is-drag");
        requestAnimationFrame(() => { fab.style.left = nx + "px"; fab.style.top = ny + "px"; });
      } else {
        fab.style.left = nx + "px"; fab.style.top = ny + "px";
      }
      return { x: nx, y: ny, b };
    };

    if (saved && (saved.side === "left" || saved.side === "right") && Number.isFinite(saved.fy)) {
      const b = bounds();
      const x = saved.side === "left" ? b.minX : b.maxX;
      place(x, b.minY + saved.fy * (b.maxY - b.minY), false);
    } else {
      place(bounds().maxX, bounds().maxY, false);
    }

    let dragging = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0;
    fab.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      const r = fab.getBoundingClientRect(), sh = shell.getBoundingClientRect();
      ox = r.left - sh.left; oy = r.top - sh.top;
      try { fab.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      fab.classList.add("is-hold");
    });
    fab.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) > 6) { moved = true; fab.classList.add("is-drag"); }
      if (moved) place(ox + dx, oy + dy, false);
    });
    const finish = (e) => {
      if (!dragging) return;
      dragging = false;
      fab.classList.remove("is-hold");
      if (!moved) return;
      try { fab.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const r = fab.getBoundingClientRect(), sh = shell.getBoundingClientRect();
      const b = bounds();
      const side = (r.left - sh.left + SIZE / 2) < sh.width / 2 ? "left" : "right";
      const y = r.top - sh.top;
      place(side === "left" ? b.minX : b.maxX, y, true);
      try { localStorage.setItem(STORE, JSON.stringify({ v: 2, side, fy: (y - b.minY) / Math.max(1, b.maxY - b.minY) })); } catch (err) { /* ignore */ }
      fab.addEventListener("click", (ev) => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    };
    fab.addEventListener("click", (e) => { e.preventDefault(); openPublishDemandModal(); });
    fab.addEventListener("pointerup", finish);
    fab.addEventListener("pointercancel", finish);
    const onFabResize = () => {
      if (dragging) return;
      const r = fab.getBoundingClientRect(), sh = shell.getBoundingClientRect();
      place(r.left - sh.left, r.top - sh.top, false);
    };
    window.addEventListener("resize", onFabResize);
    window.__kzSvFabResizeCleanup = () => window.removeEventListener("resize", onFabResize);
  }

  function startReportProgressTicker() {
    if (window.__kzReportTicker) return;
    window.__kzReportTicker = window.setInterval(() => {
      if (document.hidden) return;
      const st = window.KZState;
      if (!st || typeof st.advanceReportProgress !== "function") return;
      const result = st.advanceReportProgress(2);
      if (!result) return;
      if (result.completed) {
        window.KZUI.render();
        bind();
        return;
      }
      const ring = document.querySelector(`[data-report-progress="${result.id}"]`);
      if (ring) {
        ring.style.setProperty("--p", String(result.progress));
        ring.dataset.progress = String(result.progress);
        const num = ring.querySelector("b");
        if (num) num.textContent = `${result.progress}%`;
      }
    }, 2500);
  }

  const initialBodyPage = document.body.dataset.page || "";
  const urlTabParam = new URLSearchParams(window.location.search).get("tab") || "";
  if (PRIMARY_TAB_PAGES.has(initialBodyPage) && PRIMARY_TAB_PAGES.has(urlTabParam) && urlTabParam !== initialBodyPage) {
    document.body.dataset.page = urlTabParam;
    document.body.classList.toggle("gg-inner", urlTabParam === "home");
    document.body.classList.remove("gg-drill");
    if (urlTabParam === "home" || urlTabParam === "newHome") {
      try { localStorage.setItem("kz-home-mode", urlTabParam === "home" ? "classic" : "new"); } catch (_) {}
    }
  }

  window.addEventListener("popstate", (event) => {
    const currentPage = document.body.dataset.page || "";
    const nextTab = (event.state && event.state.kzTab) || new URLSearchParams(window.location.search).get("tab") || "";
    if (PRIMARY_TAB_PAGES.has(currentPage) && PRIMARY_TAB_PAGES.has(nextTab) && nextTab !== currentPage) {
      performTabSwitch(nextTab, window.location.href, { skipHistory: true });
    }
  });

  if (document.body.dataset.page === "home" && !window.location.search.includes("industry")) {
    state.update({ selectedIndustry: "电子信息" });
  }
  window.KZUI.render();
  bind();
  runNodeReportProgress();
  runExpertMatchResultThinking();
  runAgentComboResultThinking();
  if (document.body.dataset.page === "agent") startReportProgressTicker();
})();
