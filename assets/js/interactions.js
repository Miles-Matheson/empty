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

        if (action === "filter-capital-cat") {
          const category = element.dataset.value;
          store.update({ capitalCategory: category });
          render();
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
          toast("常用筛选已应用，正在返回对应业务页。");
          window.setTimeout(() => navigate(window.KZUI.href("dashboard")), 500);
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
            btn.innerText = "正在唤醒智能引擎...";
            btn.style.opacity = "0.7";
            btn.style.pointerEvents = "none";
          }
          const valInput = document.getElementById("ai-input-val");
          const textInput = document.getElementById("ai-textarea-val");
          if(valInput) valInput.setAttribute("readonly", "true");
          if(textInput) textInput.setAttribute("readonly", "true");

          document.getElementById("ai-processing")?.classList.remove("hidden");
          setTimeout(() => {
            document.getElementById("ai-step1")?.classList.remove("hidden");
            setTimeout(() => {
              document.getElementById("ai-step2")?.classList.remove("hidden");
              setTimeout(() => {
                document.getElementById("ai-step3")?.classList.remove("hidden");

                const page = document.body.dataset.page;

                // 对于成果匹配和专家智寻，如果没有case参数，通过修改URL添加case参数但不跳转
                if ((page === "achievementMatch" || page === "expertSearch" || page === "policyMatch") && !new URLSearchParams(window.location.search).has("case")) {
                  const newUrl = new URL(window.location.href);
                  newUrl.searchParams.set("case", "case-catl");
                  window.history.replaceState({}, "", newUrl.toString());
                  // 手动触发页面重新渲染
                  if (window.KZUI && typeof window.KZUI.render === 'function') {
                    window.KZUI.render();
                  }
                }

                document.getElementById("ai-result")?.classList.remove("hidden");
                document.getElementById("ai-initial")?.classList.add("hidden");
                toast("AI 研判已完成，匹配结果已生成。");

                if (document.body.dataset.page === "needMatch") {
                  const resultUrl = new URL(window.location.href);
                  resultUrl.searchParams.set("view", "results");
                  window.history.replaceState({}, "", resultUrl);
                }

                const target = document.getElementById("ai-result");
                const screen = document.querySelector(".app-screen");
                if (target && screen) {
                  const targetTop = target.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop - 14;
                  screen.scrollTop = targetTop;
                }
              }, 1500);
            }, 1200);
          }, 800);
        }

        if (action === "predict-enterprise") {
          const value = document.getElementById("enterpriseInput")?.value.trim();
          if (!value) {
            toast("请输入企业名称后再预测。");
            return;
          }
          const btn = document.getElementById("predict-btn");
          if (btn) {
            btn.innerText = "正在调用预测模型...";
            btn.style.opacity = "0.7";
            btn.style.pointerEvents = "none";
          }
          const input = document.getElementById("enterpriseInput");
          if(input) input.setAttribute("readonly", "true");

          document.getElementById("predict-processing")?.classList.remove("hidden");
          setTimeout(() => {
            document.getElementById("predict-step1")?.classList.remove("hidden");
            setTimeout(() => {
              document.getElementById("predict-step2")?.classList.remove("hidden");
              setTimeout(() => {
                document.getElementById("predict-step3")?.classList.remove("hidden");
                document.getElementById("predict-result")?.classList.remove("hidden");
                document.getElementById("predict-initial")?.classList.add("hidden");
                toast("技术需求预测已生成。");
                
                const target = document.getElementById("predict-result");
                const screen = document.querySelector(".app-screen");
                if (target && screen) {
                  const targetTop = target.getBoundingClientRect().top - screen.getBoundingClientRect().top + screen.scrollTop - 14;
                  screen.scrollTop = targetTop;
                }
              }, 1500);
            }, 1200);
          }, 800);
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
          const query = document.getElementById("expert-query").value.trim() || "新能源";
          const results = Array.from(document.querySelectorAll(".expert-card[data-expert-id]"))
            .map((card) => card.dataset.expertName)
            .filter(Boolean);
          state.addExpertHistory(query, results);
          toast("结果已持久化保存！即将进入回溯库...");
          setTimeout(() => navigate(window.KZUI.href("expertHistory")), 1500);
        }

        if (action === "nav-expert-search") {
          state.update({ expertSearchStatus: false });
          navigate(window.KZUI.href("expertSearch"));
        }

        if (action === "run-node-report") {
          const title = element.dataset.title;
          state.update({ pendingReportTitle: title });
          navigate(window.KZUI.href("nodeReportGenerating"));
          
          setTimeout(() => {
            document.getElementById("node-report-step2")?.classList.remove("hidden");
            document.getElementById("node-report-step2")?.classList.add("active");
            setTimeout(() => {
              document.getElementById("node-report-step3")?.classList.remove("hidden");
              document.getElementById("node-report-step3")?.classList.add("active");
              setTimeout(() => {
                const finalTitle = window.KZState.read().pendingReportTitle || "核心节点研判简报";
                const report = window.KZState.addReport(finalTitle, "产业链预警与研判");
                toast("报告已生成，正在为您打开...");
                setTimeout(() => navigate(window.KZUI.href("reportView", { id: report.id })), 1000);
              }, 1000);
            }, 1500);
          }, 800);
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
        const currentMode = localStorage.getItem("kz-home-mode") || "new";
        const newMode = currentMode === "new" ? "classic" : "new";
        localStorage.setItem("kz-home-mode", newMode);
        const inPages = window.location.pathname.includes("/pages/");
        const targetUrl = newMode === "new"
          ? (inPages ? "../pages/new-home.html" : "pages/new-home.html")
          : (inPages ? "../index.html" : "index.html");
        toast(newMode === "new" ? "已切换到新版首页" : "已切换到经典首页");
        setTimeout(() => {
          window.location.href = targetUrl;
        }, 300);
      });
    }
  }

  if (document.body.dataset.page === "home" && !window.location.search.includes("industry")) {
    state.update({ selectedIndustry: "电子信息" });
  }
  window.KZUI.render();
  bind();
})();
