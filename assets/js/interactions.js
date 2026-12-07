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
    if (toastMessage) toast(toastMessage);
  }

  function showPanel(id, button) {
    document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.add("hidden"));
    document.getElementById(id)?.classList.remove("hidden");
    button.closest(".segment")?.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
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
    let rowHeight = projectRows[0]?.getBoundingClientRect().height || 64;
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
      rowHeight = projectRows[0]?.getBoundingClientRect().height || 64;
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
      rowHeight = projectRows[0]?.getBoundingClientRect().height || 64;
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

  function bind() {
    bindAiServiceCarousel();
    bindHomeProjectRadar();
    const expertInput = document.getElementById("expertSearchInput");
    if (expertInput && !expertInput.__boundInput) {
      expertInput.__boundInput = true;
      expertInput.addEventListener("input", (e) => {
        const query = e.target.value;
        const activeChip = document.querySelector(".chip-row .chip.active");
        const currentTag = activeChip ? activeChip.dataset.tag : "全部";
        const container = document.getElementById("expert-results-container");
        if (container && window.KZUI) {
          container.innerHTML = window.KZUI.renderExpertLoadingHtml(query || currentTag);
          window.clearTimeout(window.__kzExpertSearchTimer);
          window.__kzExpertSearchTimer = window.setTimeout(() => {
            container.innerHTML = window.KZUI.renderExpertListHtml(query, currentTag);
          }, 450);
        }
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
    const selectFilterStateKeys = {
      "filter-achievement-cat": "achievementCategory",
      "filter-expert-cat": "expertListCategory",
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
        const patch = {};
        patch[stateKey] = event.target.value || "";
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

      element.addEventListener("click", (event) => {
        const action = element.dataset.action;
        if (action !== "toast") event.preventDefault();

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

        if (action === "do-expert-search" || action === "filter-expert-tag") {
          const inputEl = document.getElementById("expertSearchInput");
          const activeChip = document.querySelector(".chip-row .chip.active");
          let currentTag = activeChip ? activeChip.dataset.tag : "全部";

          if (action === "filter-expert-tag") {
            currentTag = element.dataset.tag;
            element.closest(".chip-row")?.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
            element.classList.add("active");
          }

          const query = inputEl ? inputEl.value : "";
          const container = document.getElementById("expert-results-container");

          if (container && window.KZUI) {
            container.innerHTML = window.KZUI.renderExpertLoadingHtml(query || currentTag);
            window.clearTimeout(window.__kzExpertSearchTimer);
            window.__kzExpertSearchTimer = window.setTimeout(() => {
              container.innerHTML = window.KZUI.renderExpertListHtml(query, currentTag);
            }, 450);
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
          const levelText = score >= 85 ? "高度符合申报条件，建议立即准备材料" : score >= 60 ? "基本符合条件，建议补充佐证材料后申报" : "当前条件匹配偏低，建议先培育高企/研发资质";
          resultEl.style.background = score >= 85 ? "#f0fdf4" : score >= 60 ? "#fffbeb" : "#fef2f2";
          resultEl.style.borderColor = score >= 85 ? "#bbf7d0" : score >= 60 ? "#fde68a" : "#fecaca";
          resultEl.style.color = score >= 85 ? "#166534" : score >= 60 ? "#92400e" : "#991b1b";
          resultEl.innerHTML = `<strong>测算匹配度：${score}分</strong><br/>结论：${levelText}。<br/>参考扶持力度：${subsidy}`;
          resultEl.classList.remove("hidden");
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
          runAgentComboWithThinking(query);
          return;
        }

        if (action === "pick-agent-prompt") {
          const promptText = element.dataset.prompt || "";
          const inputEl = document.getElementById("agentComboInput");
          if (inputEl) inputEl.value = promptText;
          runAgentComboWithThinking(promptText);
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
              : { total: 219, matchedCount: 5, top: [], terms: [] };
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
                // 保持动态思考胶囊，直接展示政策匹配结果
              }
              if (slotEl && window.KZUI?.renderCollapsedThinkingHtml) {
                slotEl.innerHTML = window.KZUI.renderCollapsedThinkingHtml(thinkingLines, durationLabel);
              }
              resultEl?.classList.remove("hidden");
              document.getElementById("ai-initial")?.classList.add("hidden");
              bind();
              toast("AI 深度研判已完成，匹配结果已生成。");

              if (page === "needMatch") {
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
          const inputEl = document.getElementById("expertSearchInput") || document.getElementById("expert-query");
          const activeChip = document.querySelector(".chip-row .chip.active");
          const tagLabel = activeChip && activeChip.dataset.tag && activeChip.dataset.tag !== "全部" ? activeChip.dataset.tag : "";
          const query = (inputEl?.value || "").trim() || tagLabel || "全部领域专家";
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
        const inPages = window.location.pathname.includes("/pages/");
        const targetUrl = newMode === "new"
          ? (inPages ? "../pages/new-home.html" : "pages/new-home.html")
          : (inPages ? "../index.html" : "index.html");
        toast(newMode === "new" ? "已切换到企业服务端首页" : "已切换到产业分析端首页");
        setTimeout(() => {
          window.location.href = targetUrl;
        }, 300);
      });
    }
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

  function runAgentComboWithThinking(query) {
    state.update({ agentQuery: query });
    const container = document.getElementById("agent-combo-result");
    if (!container || !window.KZUI || typeof window.KZUI.computeAgentComboData !== "function") return;
    const combo = window.KZUI.computeAgentComboData(query);
    const domainText = combo.domainLabels.length ? combo.domainLabels.join(" / ") : query.slice(0, 14);
    const enterpriseName = (combo.profile && combo.profile.name) || "当前企业主体";
    const thinkingLines = [
      `正在解析用户意图「${query}」及企业画像（${enterpriseName}）…`,
      `提取核心技术语义：${domainText}，自动扩展同义技术图谱…`,
      `并发检索高校专家库（${combo.teacherTotal} 位）与科技成果库（${combo.achievementTotal} 项），初筛命中 ${combo.experts.length} 位高契合专家、${combo.achievements.length} 项相关成果…`,
      `结合福建省四级政策库（${combo.policyTotal} 项）交叉校验申报门槛，正在生成四链组合对接方案。`
    ];

    playAiThinking({
      container,
      lines: thinkingLines,
      onComplete: ({ durationLabel }) => {
        container.innerHTML = window.KZUI.renderAgentComboResultHtml(query, {
          thinkingLines,
          durationLabel
        });
        bind();
        toast("AI 深度思考完成，已生成专家/成果/政策组合方案。");
      }
    });
  }

  function openConfirmModal({ title, message, confirmText = "确认", onConfirm }) {
    document.getElementById("kz-confirm-modal")?.remove();
    const shell = document.querySelector(".phone-shell") || document.body;
    const overlay = document.createElement("div");
    overlay.id = "kz-confirm-modal";
    overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.52);display:flex;align-items:center;justify-content:center;padding:20px;";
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
    const profile = state.read().enterpriseProfile || {};
    const shell = document.querySelector(".phone-shell") || document.body;
    const overlay = document.createElement("div");
    overlay.id = "kz-profile-modal";
    overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.52);display:flex;align-items:flex-end;justify-content:center;padding:16px;";
    overlay.innerHTML = `
      <div style="width:100%;max-width:420px;background:#fff;border-radius:16px;padding:18px;box-shadow:0 20px 45px rgba(15,23,42,0.22);max-height:85vh;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div style="font-size:16px;font-weight:700;color:#0f172a;">编辑我的企业档案</div>
            <div style="font-size:12px;color:#64748b;margin-top:2px;">保存后将自动联动政策测算、需求预测与对接预约</div>
          </div>
          <button type="button" id="kz-profile-close" style="border:none;background:#f1f5f9;color:#475569;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:16px;">×</button>
        </div>
        <form id="kz-profile-form" style="display:flex;flex-direction:column;gap:10px;">
          <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>企业名称 *</span><input name="name" required style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>所属行业</span><input name="industry" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>所在设区市</span><input name="region" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>企业资质</span><input name="qualification" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>研发投入占比</span><input name="rdRatio" style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>联系人</span><input name="contactName" required style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
            <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#334155;"><span>联系电话</span><input name="phone" required style="padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" /></label>
          </div>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button type="button" id="kz-profile-cancel" class="ghost-btn" style="flex:1;">取消</button>
            <button type="submit" class="action-btn" style="flex:1;">保存企业档案</button>
          </div>
        </form>
      </div>
    `;
    shell.appendChild(overlay);
    const form = overlay.querySelector("#kz-profile-form");
    ["name", "industry", "region", "qualification", "rdRatio", "contactName", "phone"].forEach((k) => {
      if (form.elements[k]) form.elements[k].value = profile[k] || "";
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
    const overlay = document.createElement("div");
    overlay.id = "kz-demand-modal";
    overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.52);display:flex;align-items:flex-end;justify-content:center;padding:16px;";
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
    const overlay = document.createElement("div");
    overlay.id = "kz-booking-modal";
    overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.52);display:flex;align-items:flex-end;justify-content:center;padding:16px;";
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

  if (document.body.dataset.page === "home" && !window.location.search.includes("industry")) {
    state.update({ selectedIndustry: "电子信息" });
  }
  window.KZUI.render();
  bind();
  runNodeReportProgress();
})();
