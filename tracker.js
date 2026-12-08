(function () {
  "use strict";

  const S = window.PanelTechShared;
  const CLIENT_STATUS_CACHE_KEY = "panel_tech_client_cache_v1";
  const MAX_IMPORT_BYTES = 512 * 1024;

  const WORKSTREAMS = [
    { id: "Governance", label: "Onboarding & Governance", icon: "📋" },
    { id: "LinkedIn", label: "LinkedIn Management", icon: "💼" },
    { id: "Google", label: "Google Business Profile", icon: "📍" },
    { id: "WhatsApp", label: "WhatsApp & Automation", icon: "💬" },
    { id: "Search & AI", label: "Search & AI Visibility", icon: "🔍" }
  ];

  const BAR_TRACKS = [
    { label: "LinkedIn Management", tag: "LinkedIn" },
    { label: "Google Business Profile", tag: "Google" },
    { label: "WhatsApp & Automation", tag: "WhatsApp" },
    { label: "Search & AI Visibility", tag: "Search & AI" },
    { label: "Onboarding & Blockers", tag: "Governance" }
  ];

  const STAGES_CONFIG = [
    { index: 0, level: "Stage 0 · Days 1 to 3", title: "Foundational Prerequisites", meta: "Commercial Registration, Barka capacity verification, live domain confirmation, dedicated WhatsApp line, Google access." },
    { index: 1, level: "Stage 1 · Week 1", title: "Onboarding & Access Delegation", meta: "Project kickoff call, 20-min access setup, Meta business verification submission, Search Console integration." },
    { index: 2, level: "Stage 2 · Week 2", title: "Profile Build & Technical Fixes", meta: "LinkedIn profile copywriting, developer SEO fix list handover, Google profile enrichment, WhatsApp catalog upload." },
    { index: 3, level: "Stage 3 · Week 3", title: "Verification & Chatbot Testing", meta: "150-200 decision-maker target list, WhatsApp chatbot testing & CRM routing, Google verification completion, Oman directory citations." },
    { index: 4, level: "Stage 4 · Week 4", title: "Deployment & Project Handover", meta: "Turn on live WhatsApp routing, schedule LinkedIn content cadence, execute 15-query AI search audit, deliver final report & invoice." }
  ];

  const PACING_MESSAGES = {
    zero: "Pacing: Initializing foundational prerequisites.",
    early: "Pacing: Resolving onboarding and account delegation.",
    mid: "Pacing: Profile build and developer fix list active.",
    late: "Pacing: Approaching final verification and go-live.",
    complete: "Pacing: All 21 deliverables successfully fulfilled."
  };

  let appState = {
    steps: [],
    guardrails: [],
    commercials: null,
    activeTab: "home",
    filterDeliverable: "all",
    selectedStepId: null
  };

  const supabaseClient = S.createSupabaseClient();
  let currentUser = null;
  let syncBroadcastClientChannel = null;
  let syncBroadcastOpsChannel = null;
  let realtimeOpsChannel = null;
  let realtimePublicChannel = null;
  let heartbeatTimer = null;
  let focusListenersBound = false;
  let syncStarted = false;
  let verifyingPromise = null;
  let toastTimer = null;

  function opsCacheKey() {
    return currentUser ? `panel_tech_ops_cache_${currentUser.id}` : null;
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    const m = document.getElementById("toastMsg");
    if (!t || !m) return;
    m.textContent = msg;
    t.classList.add("vis");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("vis"), 2600);
  }

  function setAuthMessage(text, isError) {
    const el = document.getElementById("authMessage");
    if (!el) return;
    if (!text) {
      el.classList.add("hidden");
      el.textContent = "";
      return;
    }
    el.textContent = text;
    el.className = `auth-msg ${isError ? "auth-error" : "auth-info"}`;
  }

  function showAuthGate(message, isError) {
    document.getElementById("appShell").classList.add("hidden");
    document.getElementById("authGate").classList.remove("hidden");
    if (message) setAuthMessage(message, isError);
  }

  function showAppShell() {
    document.getElementById("authGate").classList.add("hidden");
    document.getElementById("appShell").classList.remove("hidden");
    setAuthMessage("", false);
  }

  function mapMilestoneRow(row) {
    const checklist = Array.isArray(row.checklist)
      ? row.checklist
          .filter((c) => c && typeof c.id === "string" && typeof c.text === "string")
          .map((c) => ({
            id: c.id,
            text: c.text,
            done: Boolean(c.done)
          }))
      : [];

    return {
      id: String(row.id || ""),
      stepNum: Number(row.step_num || 0),
      week: String(row.week || ""),
      weekIndex: Number(row.week_index || 0),
      deliverable: String(row.deliverable || ""),
      tag: String(row.tag || ""),
      title: String(row.title || ""),
      shortDesc: String(row.short_desc || ""),
      status: S.sanitizeStatus(row.status),
      humanRationale: String(row.human_rationale || ""),
      actionGuide: Array.isArray(row.action_guide) ? row.action_guide.map(String) : [],
      copyTemplates: Array.isArray(row.copy_templates)
        ? row.copy_templates
            .filter((t) => t && typeof t.label === "string" && typeof t.content === "string")
            .map((t) => ({ label: t.label, content: t.content }))
        : [],
      claudeInstructions: String(row.claude_instructions || ""),
      links: Array.isArray(row.links)
        ? row.links
            .filter((l) => l && typeof l.label === "string")
            .map((l) => ({ label: l.label, url: S.sanitizeUrl(l.url) }))
        : [],
      checklist
    };
  }

  function persistClientStatusCache() {
    try {
      const compact = appState.steps.map((s) => ({
        id: s.id,
        status: S.sanitizeStatus(s.status)
      }));
      localStorage.setItem(CLIENT_STATUS_CACHE_KEY, JSON.stringify({ steps: compact }));
    } catch (_) {}
  }

  function persistOpsCache() {
    const key = opsCacheKey();
    if (!key) return;
    try {
      localStorage.setItem(
        key,
        JSON.stringify({
          steps: appState.steps,
          guardrails: appState.guardrails,
          commercials: appState.commercials
        })
      );
    } catch (_) {}
  }

  function clearOpsCache(userId) {
    try {
      if (userId) localStorage.removeItem(`panel_tech_ops_cache_${userId}`);
      localStorage.removeItem("panel_tech_tracker_v5_pro");
    } catch (_) {}
  }

  function broadcastLocalUpdate(step) {
    if (syncBroadcastClientChannel) {
      try {
        syncBroadcastClientChannel.postMessage({
          type: "MILESTONE_UPDATED",
          stepId: step.id,
          status: S.sanitizeStatus(step.status)
        });
      } catch (_) {}
    }
    if (syncBroadcastOpsChannel) {
      try {
        syncBroadcastOpsChannel.postMessage({
          type: "OPS_MILESTONE_UPDATED",
          stepId: step.id,
          status: S.sanitizeStatus(step.status),
          checklist: step.checklist
        });
      } catch (_) {}
    }
  }

  function refreshOpenModalIfNeeded(stepId) {
    if (appState.selectedStepId && (!stepId || appState.selectedStepId === stepId)) {
      openModal(appState.selectedStepId);
    }
  }

  async function pushStepToSupabase(stepId) {
    const step = appState.steps.find((s) => s.id === stepId);
    if (!step) return false;

    broadcastLocalUpdate(step);
    persistClientStatusCache();
    persistOpsCache();

    if (!supabaseClient || !currentUser) {
      S.updateSyncUI("error", "Not Connected");
      return false;
    }

    S.updateSyncUI("connecting", "Saving to Cloud...");
    try {
      const { data, error } = await supabaseClient
        .from("project_milestones")
        .update({
          status: S.sanitizeStatus(step.status),
          checklist: step.checklist,
          updated_at: new Date().toISOString()
        })
        .eq("id", stepId)
        .select("id,status,checklist,updated_at")
        .single();

      if (error || !data) {
        console.warn("Supabase update failed:", error ? error.message : "No row updated");
        S.updateSyncUI("error", "Sync Failed");
        showToast("Cloud sync failed — check authorization");
        return false;
      }

      if (realtimePublicChannel) {
        try {
          await realtimePublicChannel.send({
            type: "broadcast",
            event: "milestone_changed",
            payload: { stepId: step.id }
          });
        } catch (broadcastErr) {
          console.warn("Public portal notify warning:", broadcastErr);
        }
      }

      S.updateSyncUI("connected", "Saved to Cloud");
      setTimeout(() => {
        if (currentUser) S.updateSyncUI("connected", "Supabase Live");
      }, 2000);
      return true;
    } catch (err) {
      console.warn("Supabase network error:", err);
      S.updateSyncUI("error", "Sync Error");
      showToast("Network error saving to cloud");
      return false;
    }
  }

  function commitStepChange(step) {
    persistClientStatusCache();
    persistOpsCache();
    updateAll();
    refreshOpenModalIfNeeded(step.id);
    pushStepToSupabase(step.id);
  }

  async function fetchSupabaseLiveState() {
    if (!supabaseClient || !currentUser) return false;
    S.updateSyncUI("connecting", "Syncing Cloud...");
    try {
      const { data, error } = await supabaseClient
        .from("project_milestones")
        .select("*")
        .order("step_num", { ascending: true });

      if (error) {
        console.warn("Supabase milestones query error:", error.message);
        S.updateSyncUI("error", "Sync Error");
        return false;
      }

      if (!Array.isArray(data) || data.length === 0) {
        return false;
      }

      appState.steps = data.map(mapMilestoneRow);
      persistClientStatusCache();
      persistOpsCache();
      updateAll();
      refreshOpenModalIfNeeded();
      S.updateSyncUI("connected", "Supabase Live");
      return true;
    } catch (err) {
      console.warn("Supabase fetch exception:", err);
      S.updateSyncUI("error", "Offline / Unreachable");
      return false;
    }
  }

  async function fetchInternalExtras() {
    if (!supabaseClient || !currentUser) return;
    try {
      const [guardrailsRes, metaRes] = await Promise.all([
        supabaseClient.from("project_guardrails").select("*").order("sort_order", { ascending: true }),
        supabaseClient.from("project_meta").select("key,value")
      ]);

      if (!guardrailsRes.error && Array.isArray(guardrailsRes.data)) {
        appState.guardrails = guardrailsRes.data;
        renderGuardrails();
      }
      if (!metaRes.error && Array.isArray(metaRes.data)) {
        const comm = metaRes.data.find((r) => r.key === "commercials");
        if (comm && comm.value) {
          appState.commercials = comm.value;
          renderCommercials();
        }
      }
      persistOpsCache();
    } catch (err) {
      console.warn("Internal extras fetch warning:", err);
    }
  }

  function initSyncLayers() {
    if (syncStarted) return;
    syncStarted = true;

    if (typeof BroadcastChannel !== "undefined") {
      try {
        syncBroadcastClientChannel = new BroadcastChannel("panel_tech_a1_sync");
        syncBroadcastOpsChannel = new BroadcastChannel("panel_tech_ops_sync");
        syncBroadcastOpsChannel.onmessage = (e) => {
          if (!currentUser) return;
          if (e.data && e.data.type === "OPS_MILESTONE_UPDATED" && typeof e.data.stepId === "string") {
            const s = appState.steps.find((x) => x.id === e.data.stepId);
            if (s) {
              s.status = S.sanitizeStatus(e.data.status);
              if (Array.isArray(e.data.checklist)) {
                const map = new Map(e.data.checklist.map((c) => [c.id, Boolean(c.done)]));
                s.checklist = s.checklist.map((c) => ({
                  ...c,
                  done: map.has(c.id) ? map.get(c.id) : c.done
                }));
              }
              persistClientStatusCache();
              persistOpsCache();
              updateAll();
              refreshOpenModalIfNeeded(s.id);
              S.updateSyncUI("connected", "Live Synced");
              setTimeout(() => {
                if (currentUser) S.updateSyncUI("connected", "Supabase Live");
              }, 2000);
            }
          }
        };
      } catch (err) {
        console.warn("BroadcastChannel error:", err);
      }
    }

    if (supabaseClient) {
      try {
        realtimePublicChannel = supabaseClient.channel("portal_public_sync", {
          config: { broadcast: { self: false } }
        });
        realtimePublicChannel.subscribe();

        realtimeOpsChannel = supabaseClient.channel("ops_tracker_realtime", {
          config: { broadcast: { self: false } }
        });

        realtimeOpsChannel
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "project_milestones" },
            (payload) => {
              if (!currentUser || !payload.new || !payload.new.id) return;
              const live = payload.new;
              const s = appState.steps.find((x) => x.id === live.id);
              if (s) {
                s.status = S.sanitizeStatus(live.status || s.status);
                if (Array.isArray(live.checklist)) {
                  const map = new Map(live.checklist.map((c) => [c.id, Boolean(c.done)]));
                  s.checklist = s.checklist.map((c) => ({
                    ...c,
                    done: map.has(c.id) ? map.get(c.id) : c.done
                  }));
                }
                persistClientStatusCache();
                persistOpsCache();
                updateAll();
                refreshOpenModalIfNeeded(s.id);
                S.updateSyncUI("connected", "Live Synced");
                setTimeout(() => {
                  if (currentUser) S.updateSyncUI("connected", "Supabase Live");
                }, 2000);
              }
            }
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") {
              S.updateSyncUI("connected", "Supabase Live");
            } else if (status === "CLOSED" || status === "CHANNEL_ERROR") {
              S.updateSyncUI("connecting", "Reconnecting...");
            }
          });
      } catch (err) {
        console.warn("Realtime subscription error:", err);
      }
    }

    if (!focusListenersBound) {
      focusListenersBound = true;
      window.addEventListener("focus", () => {
        if (currentUser) fetchSupabaseLiveState();
      });
      document.addEventListener("visibilitychange", () => {
        if (currentUser && document.visibilityState === "visible") {
          fetchSupabaseLiveState();
        }
      });
    }

    if (heartbeatTimer) clearInterval(heartbeatTimer);
    heartbeatTimer = setInterval(() => {
      if (currentUser) fetchSupabaseLiveState();
    }, 20000);
  }

  function teardownSyncLayers() {
    syncStarted = false;
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    if (supabaseClient) {
      if (realtimeOpsChannel) {
        supabaseClient.removeChannel(realtimeOpsChannel);
        realtimeOpsChannel = null;
      }
      if (realtimePublicChannel) {
        supabaseClient.removeChannel(realtimePublicChannel);
        realtimePublicChannel = null;
      }
    }
    if (syncBroadcastClientChannel) {
      syncBroadcastClientChannel.close();
      syncBroadcastClientChannel = null;
    }
    if (syncBroadcastOpsChannel) {
      syncBroadcastOpsChannel.close();
      syncBroadcastOpsChannel = null;
    }
  }

  async function verifyAndLoadSession(session) {
    if (verifyingPromise) return verifyingPromise;
    verifyingPromise = (async () => {
      if (!supabaseClient || !session || !session.user) {
        teardownSyncLayers();
        currentUser = null;
        showAuthGate();
        return;
      }

      try {
        const { data: member, error: memberErr } = await supabaseClient
          .from("agency_members")
          .select("user_id,role")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (memberErr) {
          const msg = memberErr.message || "Unable to verify operator authorization.";
          showAuthGate(`Authentication check failed: ${msg}`, true);
          return;
        }

        if (!member) {
          await supabaseClient.auth.signOut();
          currentUser = null;
          showAuthGate("Access denied: this account is not listed in agency_members.", true);
          return;
        }

        currentUser = session.user;
        const loaded = await fetchSupabaseLiveState();
        if (!loaded) {
          showAuthGate("Unable to load project milestones from Supabase. Check database seeding and permissions.", true);
          return;
        }

        await fetchInternalExtras();
        showAppShell();
        initSyncLayers();
      } catch (err) {
        console.warn("Session verification error:", err);
        showAuthGate("Unable to reach Supabase backend. Verify config.js and ensure your Supabase project is active.", true);
      }
    })();

    try {
      await verifyingPromise;
    } finally {
      verifyingPromise = null;
    }
  }

  function renderCommercials() {
    const badgeEl = document.getElementById("commercialsBadge");
    const summaryEl = document.getElementById("commercialsSummary");
    if (!badgeEl || !summaryEl) return;
    if (!appState.commercials) {
      badgeEl.textContent = "—";
      summaryEl.textContent = "Commercials unavailable.";
      return;
    }
    badgeEl.textContent = String(appState.commercials.badge || "—");
    summaryEl.textContent = String(appState.commercials.summary || "");
  }

  function renderGuardrails() {
    const tbody = document.getElementById("guardrailsBody");
    if (!tbody) return;
    tbody.innerHTML = "";

    appState.guardrails.forEach((g) => {
      const sev = S.sanitizeSeverity(g.severity);
      let badgeClass = "wr";
      if (sev === "critical") badgeClass = "cr2";
      else if (sev === "safe") badgeClass = "st2";

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td data-label="Risk / Guardrail"><strong>${S.escapeHtml(g.title)}</strong></td>
        <td data-label="Context & Background">${S.escapeHtml(g.context)}</td>
        <td data-label="Operating Procedure">${S.escapeHtml(g.operating_procedure)}</td>
        <td data-label="Status"><span class="rb ${badgeClass}">${S.escapeHtml(g.status_label)}</span></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function updateAll() {
    if (!currentUser) return;
    const m = S.calculateMetrics(appState.steps);

    document.getElementById("hStatusText").textContent = `${m.completedSteps} / ${m.totalSteps} Milestones (${m.milestonePct}%)`;
    document.getElementById("hStage").textContent = `Stage ${m.currentStageIndex + 1} of 5 · ${STAGES_CONFIG[m.currentStageIndex].title}`;
    document.getElementById("completionBadgeText").textContent = `${m.milestonePct}% Complete`;
    document.getElementById("milestoneSummary").textContent = `${m.completedSteps} of ${m.totalSteps}`;
    document.getElementById("greetLine").textContent = `${S.getTimeGreeting()} · Executive Briefing`;

    const nextStep = appState.steps.find((s) => s.status !== "completed");
    const briefEl = document.getElementById("briefText");
    if (!nextStep) {
      briefEl.innerHTML =
        "<strong>Delivery Complete:</strong> All 21 deliverables across LinkedIn, Google Business Profile, WhatsApp Automation, and Search Visibility have been successfully deployed. Ready to transition into ongoing monthly management.";
    } else {
      briefEl.innerHTML =
        `Phase 1 delivery is currently at <strong>${S.escapeHtml(STAGES_CONFIG[m.currentStageIndex].level)} (${m.milestonePct}% complete)</strong>. ` +
        `<strong>${m.completedSteps} of ${m.totalSteps}</strong> deliverables completed. Immediate action required: ` +
        `<strong>${S.escapeHtml(nextStep.title)}</strong>.`;
    }

    S.renderRingsAndVelocity(m, m.subtaskPct, PACING_MESSAGES);
    S.renderDeliverableBars("barStack", appState.steps, BAR_TRACKS);
    S.renderWorkstreamCards("wsCardsContainer", appState.steps, WORKSTREAMS, "Done");
    renderRoadmap(m);
    renderWeeklyProgress(m);
    renderKanban();
    renderChecklists();
    renderCommercials();
    renderGuardrails();
  }

  function renderRoadmap(m) {
    const box = document.getElementById("stairBox");
    if (!box) return;
    box.innerHTML = "";

    STAGES_CONFIG.forEach((st) => {
      const allInStage = appState.steps.filter((s) => s.weekIndex === st.index);
      const isDone = allInStage.length > 0 && allInStage.every((s) => s.status === "completed");
      const isActive = st.index === m.currentStageIndex && !isDone;

      const filtered = allInStage.filter(
        (s) => appState.filterDeliverable === "all" || s.tag === appState.filterDeliverable
      );
      if (filtered.length === 0 && appState.filterDeliverable !== "all") return;

      const stageEl = document.createElement("div");
      stageEl.className = `sf ${isDone ? "fd" : ""} ${isActive ? "at" : ""}`;
      const completedInStage = allInStage.filter((s) => s.status === "completed").length;

      stageEl.innerHTML = `
        <div class="fp2">
          <div>
            ${isActive ? '<div class="cp"><span class="pd"></span> Active Stage</div>' : ""}
            <div class="lv">${S.escapeHtml(st.level)}</div>
            <h3>${S.escapeHtml(st.title)}</h3>
            <p class="pm">${S.escapeHtml(st.meta)}</p>
          </div>
          <div class="fsb ${isDone ? "dn" : ""}">
            ${isDone ? "✓ Stage Completed" : `${completedInStage} of ${allInStage.length} Completed`}
          </div>
        </div>
        <div class="fg"></div>
      `;

      const grid = stageEl.querySelector(".fg");
      filtered.forEach((step) => {
        const safeStatus = S.sanitizeStatus(step.status);
        const card = document.createElement("div");
        card.className = "sc";
        card.addEventListener("click", () => openModal(step.id));

        const doneSub = (step.checklist || []).filter((c) => c.done).length;
        const totalSub = (step.checklist || []).length;

        card.innerHTML = `
          <div>
            <div class="sch">
              <span class="tg">${S.escapeHtml(step.tag)}</span>
              <span class="sd ${safeStatus}"></span>
            </div>
            <h4>${S.escapeHtml(step.title)}</h4>
            <p>${S.escapeHtml(step.shortDesc)}</p>
          </div>
          <div class="scf">
            <span class="si">${doneSub}/${totalSub} items verified</span>
            <span class="ar">→</span>
          </div>
        `;
        grid.appendChild(card);
      });

      box.appendChild(stageEl);
    });
  }

  function renderWeeklyProgress(m) {
    const container = document.getElementById("weeklyBox");
    if (!container) return;
    container.innerHTML = "";

    STAGES_CONFIG.forEach((st) => {
      const stageSteps = appState.steps.filter((s) => s.weekIndex === st.index);
      const completedCount = stageSteps.filter((s) => s.status === "completed").length;
      const totalCount = stageSteps.length;
      const pct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
      const isDone = totalCount > 0 && completedCount === totalCount;
      const isActive = st.index === m.currentStageIndex && !isDone;

      const lane = document.createElement("div");
      lane.className = "wl";
      lane.innerHTML = `
        <div class="wl-h">
          <div>
            <h3>
              ${isActive ? '<span class="pd pd-inline"></span>' : ""}
              ${S.escapeHtml(st.level)}: ${S.escapeHtml(st.title)}
            </h3>
            <p class="stage-meta-sub">${S.escapeHtml(st.meta)}</p>
          </div>
          <div class="wp"><div class="wpf"></div></div>
          <div class="wpt">${pct}% (${completedCount}/${totalCount})</div>
        </div>
        <div class="wl-body"></div>
      `;
      const bar = lane.querySelector(".wpf");
      if (bar) bar.style.width = `${pct}%`;

      const body = lane.querySelector(".wl-body");
      stageSteps.forEach((step) => {
        const doneSub = (step.checklist || []).filter((c) => c.done).length;
        const totalSub = (step.checklist || []).length;
        const safeStatus = S.sanitizeStatus(step.status);
        let iconClass = "";
        if (safeStatus === "completed") iconClass = "done";
        else if (safeStatus === "in-progress") iconClass = "prog";
        else if (safeStatus === "in-review") iconClass = "rev";

        const row = document.createElement("div");
        row.className = "ws";
        row.addEventListener("click", () => openModal(step.id));
        row.innerHTML = `
          <div class="wsi ${iconClass}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div class="ws-info">
            <h4>${S.escapeHtml(step.title)}</h4>
            <p>${S.escapeHtml(step.shortDesc)}</p>
          </div>
          <div class="ws-meta">
            <span class="wstg">${S.escapeHtml(step.tag)}</span>
            <span class="wsc">${doneSub}/${totalSub} verified</span>
          </div>
        `;
        body.appendChild(row);
      });

      container.appendChild(lane);
    });
  }

  function renderKanban() {
    const cols = ["not-started", "in-progress", "in-review", "completed"];
    cols.forEach((st, i) => {
      const stack = document.getElementById(`kc${i}`);
      if (stack) stack.innerHTML = "";
      const n = document.getElementById(`kn${i}`);
      if (n) n.textContent = String(appState.steps.filter((s) => s.status === st).length);
    });

    appState.steps.forEach((step) => {
      const idx = cols.indexOf(S.sanitizeStatus(step.status));
      if (idx === -1) return;
      const stack = document.getElementById(`kc${idx}`);
      if (!stack) return;

      const card = document.createElement("div");
      card.className = "sc";
      card.addEventListener("click", () => openModal(step.id));

      const doneSub = (step.checklist || []).filter((c) => c.done).length;
      const totalSub = (step.checklist || []).length;

      card.innerHTML = `
        <div>
          <div class="sch">
            <span class="tg">${S.escapeHtml(step.tag)}</span>
            <span class="kanban-week">${S.escapeHtml(step.week)}</span>
          </div>
          <h4>${S.escapeHtml(step.title)}</h4>
          <p>${S.escapeHtml(step.shortDesc)}</p>
        </div>
        <div class="scf">
          <span class="si">${doneSub}/${totalSub} verified</span>
          <span class="ar">→</span>
        </div>
      `;
      stack.appendChild(card);
    });
  }

  function checkAutoComplete(step) {
    const list = step.checklist || [];
    const all = list.length > 0 && list.every((c) => c.done);
    const any = list.some((c) => c.done);
    if (all && step.status !== "completed") {
      step.status = "completed";
      showToast(`${step.title} marked as Completed`);
    } else if (!all && any && step.status === "not-started") {
      step.status = "in-progress";
    } else if (!any && step.status === "completed") {
      step.status = "in-progress";
    }
  }

  function renderChecklists() {
    const box = document.getElementById("checkBox");
    if (!box) return;
    box.innerHTML = "";

    const groups = [
      { tag: "Governance", label: "Days 1 to 3 · Foundational Setup & Blockers" },
      { tag: "LinkedIn", label: "LinkedIn · Company Page & Leadership Presence" },
      { tag: "Google", label: "Google · Business Profile & Local Search" },
      { tag: "WhatsApp", label: "WhatsApp · Business Profile & Chatbot Routing" },
      { tag: "Search & AI", label: "Search & AI · Website Fixes & Content Visibility" }
    ];

    groups.forEach((grp) => {
      const stepsInGrp = appState.steps.filter((s) => s.tag === grp.tag);
      if (stepsInGrp.length === 0) return;

      let tot = 0;
      let don = 0;
      stepsInGrp.forEach((s) =>
        (s.checklist || []).forEach((c) => {
          tot++;
          if (c.done) don++;
        })
      );

      const el = document.createElement("div");
      el.className = "cg";
      el.innerHTML = `
        <div class="cg-h">
          <h3>${S.escapeHtml(grp.label)}</h3>
          <span class="pm">${don} of ${tot} items verified</span>
        </div>
        <div class="gl"></div>
      `;

      const list = el.querySelector(".gl");
      stepsInGrp.forEach((step) => {
        (step.checklist || []).forEach((chk) => {
          const row = document.createElement("div");
          row.className = "cr";

          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "cb";
          cb.checked = Boolean(chk.done);
          cb.addEventListener("change", (e) => {
            chk.done = e.target.checked;
            checkAutoComplete(step);
            commitStepChange(step);
          });

          const textWrap = document.createElement("div");
          textWrap.className = `cl ${chk.done ? "ck" : ""}`;
          textWrap.appendChild(document.createTextNode(`${chk.text} `));

          const inspectBtn = document.createElement("button");
          inspectBtn.type = "button";
          inspectBtn.className = "vl";
          inspectBtn.textContent = `Inspect [${step.id}]`;
          inspectBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            openModal(step.id);
          });
          textWrap.appendChild(inspectBtn);

          row.appendChild(cb);
          row.appendChild(textWrap);
          list.appendChild(row);
        });
      });

      box.appendChild(el);
    });
  }

  function openModal(stepId) {
    const step = appState.steps.find((s) => s.id === stepId);
    if (!step) return;

    appState.selectedStepId = stepId;
    const mo = document.getElementById("modal");
    const body = document.getElementById("mBody");

    document.getElementById("mTag").textContent = `${step.id} · ${step.deliverable}`;
    const sel = document.getElementById("mSel");
    sel.value = S.sanitizeStatus(step.status);

    sel.onchange = (e) => {
      step.status = S.sanitizeStatus(e.target.value);
      if (step.status === "completed") {
        (step.checklist || []).forEach((c) => {
          c.done = true;
        });
        showToast(`${step.title} marked as Completed`);
      }
      commitStepChange(step);
    };

    const actionHtml = (step.actionGuide || [])
      .map(
        (g, i) => `
      <div class="ai">
        <div class="an">${i + 1}</div>
        <div>${S.escapeHtml(g)}</div>
      </div>
    `
      )
      .join("");

    const templates = step.copyTemplates || [];
    const templatesHtml = templates
      .map(
        (tpl, i) => `
      <div class="tb">
        <div class="th">
          <span class="tt">${S.escapeHtml(tpl.label)}</span>
          <button type="button" class="cpb" data-copy-idx="${i}">Copy Message</button>
        </div>
        <div class="tx">${S.escapeHtml(tpl.content)}</div>
      </div>
    `
      )
      .join("");

    const checkHtml = (step.checklist || [])
      .map(
        (chk) => `
      <div class="cr cr-compact">
        <input type="checkbox" class="cb" ${chk.done ? "checked" : ""} data-chk-id="${S.escapeHtml(chk.id)}">
        <label class="cl ${chk.done ? "ck" : ""}">${S.escapeHtml(chk.text)}</label>
      </div>
    `
      )
      .join("");

    const linksHtml = (step.links || [])
      .map(
        (l) => `
      <a href="${S.escapeHtml(S.sanitizeUrl(l.url))}" target="_blank" rel="noopener noreferrer" class="ref-link">↗ ${S.escapeHtml(l.label)}</a>
    `
      )
      .join("");

    body.innerHTML = `
      <div>
        <span class="modal-eyebrow">${S.escapeHtml(step.week)}</span>
        <h2 class="modal-heading">${S.escapeHtml(step.title)}</h2>
      </div>

      <div class="rc2">
        <strong>Business Context &amp; Rationale</strong>
        ${S.escapeHtml(step.humanRationale)}
      </div>

      <div class="sb">
        <h3>Operational Implementation Guide</h3>
        <div class="as">${actionHtml}</div>
      </div>

      ${
        templatesHtml
          ? `
      <div class="sb">
        <h3>Client Communication Templates</h3>
        ${templatesHtml}
      </div>`
          : ""
      }

      ${
        step.claudeInstructions
          ? `
      <div class="sb">
        <h3>AI Optimization Directives (Claude)</h3>
        <div class="pb">
          <strong>Operating Instructions</strong>
          ${S.escapeHtml(step.claudeInstructions)}
        </div>
      </div>`
          : ""
      }

      <div class="sb">
        <h3>Verification Checklist</h3>
        <div class="dc">${checkHtml}</div>
      </div>

      ${
        linksHtml
          ? `
      <div class="sb">
        <h3>Reference Documents &amp; Links</h3>
        <div>${linksHtml}</div>
      </div>`
          : ""
      }
    `;

    body.querySelectorAll(".cpb").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-copy-idx"));
        const tpl = templates[idx];
        if (!tpl || !navigator.clipboard) return;
        navigator.clipboard
          .writeText(tpl.content)
          .then(() => showToast("Message copied to clipboard"))
          .catch(() => showToast("Clipboard permission denied"));
      });
    });

    body.querySelectorAll("[data-chk-id]").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const chkId = cb.getAttribute("data-chk-id");
        const chk = (step.checklist || []).find((c) => c.id === chkId);
        if (!chk) return;
        chk.done = e.target.checked;
        checkAutoComplete(step);
        commitStepChange(step);
      });
    });

    mo.classList.add("open");
  }

  function closeModal() {
    document.getElementById("modal").classList.remove("open");
    appState.selectedStepId = null;
  }

  function switchTab(t) {
    appState.activeTab = t;
    document.querySelectorAll(".seg button").forEach((b) => {
      const isMatch = b.getAttribute("data-tab") === t;
      b.classList.toggle("on", isMatch);
      if (isMatch && typeof b.scrollIntoView === "function") {
        b.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    });
    document.querySelectorAll(".tab").forEach((s) => s.classList.remove("show"));
    const target = document.getElementById(`v-${t}`);
    if (target) target.classList.add("show");
    updateAll();
  }

  function replayBrief() {
    const h = document.getElementById("briefHero");
    if (!h) return;
    h.querySelectorAll(".sl").forEach((l) => {
      l.style.animation = "none";
      void l.offsetHeight;
      l.style.animation = "";
    });
    showToast("Briefing replayed");
  }

  async function handleImportJson(file) {
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      alert("Import rejected: JSON file exceeds 512 KB safety limit.");
      return;
    }
    try {
      const text = await file.text();
      const imported = JSON.parse(text);
      if (!Array.isArray(imported)) {
        alert("Invalid file format: expected a JSON array.");
        return;
      }

      const importMap = new Map();
      imported.forEach((item) => {
        if (item && typeof item.id === "string") {
          importMap.set(item.id, item);
        }
      });

      const changedIds = [];
      appState.steps.forEach((step) => {
        const src = importMap.get(step.id);
        if (!src) return;
        let changed = false;

        if (typeof src.status === "string" && S.ALLOWED_STATUSES.has(src.status) && src.status !== step.status) {
          step.status = src.status;
          changed = true;
        }
        if (Array.isArray(src.checklist)) {
          const chkMap = new Map();
          src.checklist.forEach((c) => {
            if (c && typeof c.id === "string" && typeof c.done === "boolean") {
              chkMap.set(c.id, c.done);
            }
          });
          step.checklist.forEach((c) => {
            if (chkMap.has(c.id) && chkMap.get(c.id) !== c.done) {
              c.done = chkMap.get(c.id);
              changed = true;
            }
          });
        }

        if (changed) changedIds.push(step.id);
      });

      persistClientStatusCache();
      persistOpsCache();
      updateAll();

      for (const id of changedIds) {
        await pushStepToSupabase(id);
      }
      showToast(changedIds.length ? `Imported & synced ${changedIds.length} milestones` : "No changes in imported file");
    } catch (_) {
      alert("Invalid JSON file format");
    }
  }

  function bindUiEvents() {
    document.getElementById("brandHomeBtn").addEventListener("click", () => switchTab("home"));
    document.getElementById("viewStagesBtn").addEventListener("click", () => S.scrollToSelector("#roadmap", true));
    document.getElementById("replayBriefBtn").addEventListener("click", replayBrief);

    S.renderFilterPills("filterPills", appState.filterDeliverable, (id) => {
      appState.filterDeliverable = id;
      renderRoadmap(S.calculateMetrics(appState.steps));
    });

    document.getElementById("mClose").addEventListener("click", closeModal);
    document.getElementById("modal").addEventListener("click", (e) => {
      if (e.target.id === "modal") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    document.querySelectorAll(".seg button").forEach((b) => {
      b.addEventListener("click", () => switchTab(b.getAttribute("data-tab")));
    });

    document.getElementById("nextBtn").addEventListener("click", () => {
      const n = appState.steps.find((s) => s.status !== "completed");
      if (n) openModal(n.id);
      else showToast("All deliverables completed");
    });

    document.getElementById("expBtn").addEventListener("click", () => {
      const compact = appState.steps.map((s) => ({
        id: s.id,
        status: s.status,
        checklist: s.checklist.map((c) => ({ id: c.id, done: c.done }))
      }));
      const blob = new Blob([JSON.stringify(compact, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = u;
      a.download = `Panel_Tech_Operations_Progress_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(u);
      showToast("Progress exported to JSON");
    });

    const fileInput = document.getElementById("impFile");
    document.getElementById("impBtn").addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      handleImportJson(file);
      fileInput.value = "";
    });

    document.getElementById("signOutBtn").addEventListener("click", async () => {
      const prevUserId = currentUser ? currentUser.id : null;
      teardownSyncLayers();
      currentUser = null;
      appState.steps = [];
      appState.guardrails = [];
      appState.commercials = null;
      closeModal();
      clearOpsCache(prevUserId);
      if (supabaseClient) {
        try {
          await supabaseClient.auth.signOut();
        } catch (_) {}
      }
      showAuthGate("Signed out successfully.", false);
    });
  }

  function bindAuthEvents() {
    const form = document.getElementById("authForm");
    const emailInput = document.getElementById("authEmail");
    const passwordInput = document.getElementById("authPassword");
    const submitBtn = document.getElementById("authSubmitBtn");
    const magicBtn = document.getElementById("magicLinkBtn");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!supabaseClient) {
        setAuthMessage("Supabase client unavailable. Check config.js.", true);
        return;
      }
      const email = emailInput.value.trim();
      const password = passwordInput.value;
      if (!email || !password) {
        setAuthMessage("Please enter both your operator email and password.", true);
        return;
      }
      submitBtn.disabled = true;
      setAuthMessage("Signing in...", false);
      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
          setAuthMessage(error.message || "Sign-in failed.", true);
          return;
        }
        await verifyAndLoadSession(data.session);
      } catch (err) {
        setAuthMessage("Unable to reach Supabase Auth. Verify config.js and active project status.", true);
      } finally {
        submitBtn.disabled = false;
      }
    });

    magicBtn.addEventListener("click", async () => {
      if (!supabaseClient) {
        setAuthMessage("Supabase client unavailable. Check config.js.", true);
        return;
      }
      const email = emailInput.value.trim();
      if (!email) {
        setAuthMessage("Enter your operator email first to receive a one-time link.", true);
        return;
      }
      magicBtn.disabled = true;
      setAuthMessage("Sending one-time sign-in link...", false);
      try {
        const redirectTo = window.location.href.split("#")[0].split("?")[0];
        const { error } = await supabaseClient.auth.signInWithOtp({
          email,
          options: {
            shouldCreateUser: false,
            emailRedirectTo: redirectTo
          }
        });
        if (error) {
          setAuthMessage(error.message || "Could not send magic link.", true);
          return;
        }
        setAuthMessage("Check your inbox for a one-time sign-in link (authorized operators only).", false);
      } catch (_) {
        setAuthMessage("Unable to reach Supabase Auth. Verify config.js and active project status.", true);
      } finally {
        magicBtn.disabled = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    bindUiEvents();
    bindAuthEvents();

    if (!supabaseClient) {
      showAuthGate("Supabase client is not configured. Check config.js.", true);
      return;
    }

    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        const prevUserId = currentUser ? currentUser.id : null;
        teardownSyncLayers();
        currentUser = null;
        appState.steps = [];
        appState.guardrails = [];
        appState.commercials = null;
        clearOpsCache(prevUserId);
        showAuthGate();
      } else if (event === "SIGNED_IN" && session && !currentUser) {
        verifyAndLoadSession(session);
      }
    });

    try {
      const { data } = await supabaseClient.auth.getSession();
      if (data && data.session) {
        await verifyAndLoadSession(data.session);
      } else {
        showAuthGate();
      }
    } catch (_) {
      showAuthGate("Unable to reach Supabase backend. Verify config.js and active project status.", true);
    }
  });
})();
