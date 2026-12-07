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

  function bind() {
    document.querySelectorAll("[data-action]").forEach((element) => {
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
          toast(element.dataset.message || "功能开发中...");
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
                document.getElementById("ai-result")?.classList.remove("hidden");
                document.getElementById("ai-initial")?.classList.add("hidden");
                toast("AI 研判已完成，匹配结果已生成。");
                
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

        if (action === "run-ai-reset") {
           const hash = window.location.hash;
           const route = hash.replace("#", "").split("?")[0] || "home";
           navigate(window.KZUI.href(route));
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
                document.getElementById("expert-search-step3").classList.remove("hidden");
                document.getElementById("expert-search-btn-save").classList.remove("hidden");
                document.getElementById("expert-search-initial").classList.add("hidden");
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
             element.textContent = "量化分析";
           }
        }

        if (action === "save-expert-search") {
          const query = document.getElementById("expert-query").value.trim() || "固态电池 电解质";
          state.addExpertHistory(query, ["张院士 (清华大学)", "李研究员 (中科院)"]);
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

        if (action === "show-panel") {
          showPanel(element.dataset.target, element);
        }
      }, { once: false });
    });
  }

  if (document.body.dataset.page === "home" && !window.location.search.includes("industry")) {
    state.update({ selectedIndustry: "电子信息" });
  }
  window.KZUI.render();
  bind();
})();
