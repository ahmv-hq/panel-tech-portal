(function () {
  "use strict";

  const S = window.PanelTechShared;
  const CLIENT_STORAGE_KEY = "panel_tech_client_cache_v1";

  const CLIENT_STEPS_BASE = [
    {
      id: "STEP-01",
      week: "Days 1-3 (Immediate)",
      weekIndex: 0,
      deliverable: "Onboarding & Governance",
      tag: "Governance",
      title: "Get the Official Company Name & Registration",
      shortDesc: "Collect the Commercial Registration and lock in the correct company name everywhere.",
      status: "not-started",
      businessValue: "Ensures uniform legal naming across all search engines and directories, preventing account rejection by Google and Meta.",
      clientAction: "Share copy of Commercial Registration (CR)",
      timeline: "Target: Days 1-3 (Immediate)"
    },
    {
      id: "STEP-02",
      week: "Days 1-3 (Immediate)",
      weekIndex: 0,
      deliverable: "Onboarding & Governance",
      tag: "Governance",
      title: "Clarify the Real Factory Capacity",
      shortDesc: "The website shows two different production numbers. We need the true, provable figure before publishing anything.",
      status: "not-started",
      businessValue: "Ensures all marketing statements and engineering proposals reflect verified, legally provable factory capacity.",
      clientAction: "Confirm verified daily manufacturing capacity",
      timeline: "Target: Days 1-3 (Immediate)"
    },
    {
      id: "STEP-03",
      week: "Days 1-3 (Immediate)",
      weekIndex: 0,
      deliverable: "Onboarding & Governance",
      tag: "Governance",
      title: "Confirm the Live Website & Fix Broken Links",
      shortDesc: "Make sure the final website domain is ready and flag old test links that need removing.",
      status: "not-started",
      businessValue: "Guarantees inbound prospects land on your secure, final website domain without encountering test links.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Days 1-3 (Immediate)"
    },
    {
      id: "STEP-04",
      week: "Days 1-3 (Immediate)",
      weekIndex: 0,
      deliverable: "WhatsApp Business",
      tag: "WhatsApp",
      title: "Decide the WhatsApp Phone Number",
      shortDesc: "Choose whether to move the existing number to WhatsApp Business or get a new dedicated line.",
      status: "not-started",
      businessValue: "Establishes a dedicated, secure business communication channel while protecting personal chat histories.",
      clientAction: "Decide on WhatsApp line (New SIM vs. Migrate existing)",
      timeline: "Target: Days 1-3 (Immediate)"
    },
    {
      id: "STEP-05",
      week: "Days 1-3 (Immediate)",
      weekIndex: 0,
      deliverable: "Google Business Profile",
      tag: "Google",
      title: "Get Manager Access to Google Business Profile",
      shortDesc: "Find who owns the existing Google listing and get ourselves added as a Manager.",
      status: "not-started",
      businessValue: "Gives our team management access to improve your Google Search presence without sharing confidential passwords.",
      clientAction: "Accept/send Manager invitation in Google Business Profile",
      timeline: "Target: Days 1-3 (Immediate)"
    },
    {
      id: "STEP-06",
      week: "Week 1",
      weekIndex: 1,
      deliverable: "Onboarding & Governance",
      tag: "Governance",
      title: "Run the Kickoff Call & Set Up Access",
      shortDesc: "Hold the opening meeting, walk through the plan, and get platform access set up live on screen.",
      status: "not-started",
      businessValue: "Aligns project objectives, delivery timelines, and sets up all channel connections in a single session.",
      clientAction: "Attend 45-min kickoff and 20-min access setup session",
      timeline: "Target: Week 1"
    },
    {
      id: "STEP-07",
      week: "Week 1",
      weekIndex: 1,
      deliverable: "WhatsApp Business",
      tag: "WhatsApp",
      title: "Submit Meta/WhatsApp Business Verification",
      shortDesc: "Upload the company documents to Meta so they can verify the business. This unlocks the chatbot later.",
      status: "not-started",
      businessValue: "Unlocks official Meta Business approval, enabling automated messaging and chatbot integrations on WhatsApp.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 1"
    },
    {
      id: "STEP-08",
      week: "Week 1",
      weekIndex: 1,
      deliverable: "LinkedIn Management",
      tag: "LinkedIn",
      title: "Get LinkedIn Admin Access & Review Profiles",
      shortDesc: "Get admin access to the Company Page and decide how we'll handle the leader's personal profile.",
      status: "not-started",
      businessValue: "Establishes administrative access to optimize the Company Page and align executive thought leadership.",
      clientAction: "Grant LinkedIn Company Page admin access",
      timeline: "Target: Week 1"
    },
    {
      id: "STEP-09",
      week: "Week 1",
      weekIndex: 1,
      deliverable: "Search & AI Visibility",
      tag: "Search & AI",
      title: "Get Search Console & Analytics Access",
      shortDesc: "Get permission to see how the website performs in Google Search so we can track improvements.",
      status: "not-started",
      businessValue: "Enables performance tracking so we can monitor how many engineers and contractors find Panel Tech on Google.",
      clientAction: "Grant Search Console / Analytics permissions",
      timeline: "Target: Week 1"
    },
    {
      id: "STEP-10",
      week: "Week 2",
      weekIndex: 2,
      deliverable: "LinkedIn Management",
      tag: "LinkedIn",
      title: "Write LinkedIn Company & Leader Profile Copy",
      shortDesc: "Draft the About section, tagline, and leader headline using real company data. Keep it human and authentic.",
      status: "not-started",
      businessValue: "Presents Panel Tech with professional, authoritative profile copy tailored for Omani contractors and consultants.",
      clientAction: "Review and approve drafted LinkedIn profile copy",
      timeline: "Target: Week 2"
    },
    {
      id: "STEP-11",
      week: "Week 2",
      weekIndex: 2,
      deliverable: "Search & AI Visibility",
      tag: "Search & AI",
      title: "Send the Website Fix List to the Developer",
      shortDesc: "Give the web developer a clear, numbered list of what to fix so the site shows up better in Google and AI search.",
      status: "not-started",
      businessValue: "Guides your web developer to implement technical search fixes, structured data, and clean product descriptions.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 2"
    },
    {
      id: "STEP-12",
      week: "Week 2",
      weekIndex: 2,
      deliverable: "Google Business Profile",
      tag: "Google",
      title: "Improve Google Profile & Prepare for Verification",
      shortDesc: "Add business categories, hours, and descriptions. Brief the Barka team on how to do the video verification.",
      status: "not-started",
      businessValue: "Enriches your Google Profile with bilingual descriptions, opening hours, and verified Barka facility details.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 2"
    },
    {
      id: "STEP-13",
      week: "Week 2",
      weekIndex: 2,
      deliverable: "WhatsApp Business",
      tag: "WhatsApp",
      title: "Set Up WhatsApp Business Profile & Product Catalog",
      shortDesc: "Build a professional WhatsApp profile and upload the main products so buyers can browse them in the chat.",
      status: "not-started",
      businessValue: "Allows prospective buyers and contractors to browse sandwich panel specs directly within WhatsApp.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 2"
    },
    {
      id: "STEP-14",
      week: "Week 3",
      weekIndex: 3,
      deliverable: "LinkedIn Management",
      tag: "LinkedIn",
      title: "Get Month 1 Content Calendar Approved & Build ICP Target List",
      shortDesc: "Send the first month's posting plan for sign-off and curate a list of 150-200 ICP prospects for the client to contact.",
      status: "not-started",
      businessValue: "Secures approval on upcoming content and equips your team with 150-200 high-value B2B decision-maker contacts.",
      clientAction: "Review Month 1 posting calendar (3-day review window)",
      timeline: "Target: Week 3"
    },
    {
      id: "STEP-15",
      week: "Week 3",
      weekIndex: 3,
      deliverable: "WhatsApp Business",
      tag: "WhatsApp",
      title: "Build & Test the WhatsApp Chatbot",
      shortDesc: "Write the automated reply flows, test them ourselves, and connect leads to the client's spreadsheet or CRM.",
      status: "not-started",
      businessValue: "Pre-qualifies inbound customer inquiries 24/7 and routes technical quotation requests to your sales desk.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 3"
    },
    {
      id: "STEP-16",
      week: "Week 3",
      weekIndex: 3,
      deliverable: "Google Business Profile",
      tag: "Google",
      title: "Finish Google Verification & Add Q&A",
      shortDesc: "Confirm the Google profile is verified, upload factory photos, and add common buyer questions and answers.",
      status: "not-started",
      businessValue: "Displays high-resolution factory imagery and answers common contractor questions before they call.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 3"
    },
    {
      id: "STEP-17",
      week: "Week 3",
      weekIndex: 3,
      deliverable: "Search & AI Visibility",
      tag: "Search & AI",
      title: "Check Developer Fixes & Submit Directory Listings",
      shortDesc: "Review what the developer has fixed on the website and list the company in Oman business directories.",
      status: "not-started",
      businessValue: "Strengthens local search visibility across Oman industrial directories with 100% consistent business details.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 3"
    },
    {
      id: "STEP-18",
      week: "Week 4",
      weekIndex: 4,
      deliverable: "LinkedIn Management",
      tag: "LinkedIn",
      title: "Publish LinkedIn Profiles & Hand Over Outreach Material",
      shortDesc: "Apply approved copy to both profiles, schedule initial posts, and hand over the ICP list for client outreach.",
      status: "not-started",
      businessValue: "Launches your active LinkedIn presence and provides your sales team with the curated ICP list for direct outreach.",
      clientAction: "Sales team executes direct outreach using curated ICP list",
      timeline: "Target: Week 4"
    },
    {
      id: "STEP-19",
      week: "Week 4",
      weekIndex: 4,
      deliverable: "WhatsApp Business",
      tag: "WhatsApp",
      title: "Turn On the WhatsApp Chatbot & Train the Sales Team",
      shortDesc: "Flip the chatbot live and make sure the sales desk knows how to handle incoming leads.",
      status: "not-started",
      businessValue: "Automates initial inquiry routing on WhatsApp while keeping your sales engineers in control of quotations.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 4"
    },
    {
      id: "STEP-20",
      week: "Week 4",
      weekIndex: 4,
      deliverable: "Search & AI Visibility",
      tag: "Search & AI",
      title: "Run the AI Search Baseline Test",
      shortDesc: "Ask ChatGPT, Perplexity, and Google 15 buyer questions to see if Panel Tech shows up. Record what we find.",
      status: "not-started",
      businessValue: "Measures your starting visibility across ChatGPT, Perplexity, and Google Search to track long-term gains.",
      clientAction: "No action required \u2014 in progress by delivery team",
      timeline: "Target: Week 4"
    },
    {
      id: "STEP-21",
      week: "Week 4",
      weekIndex: 4,
      deliverable: "Onboarding & Governance",
      tag: "Governance",
      title: "Deliver the Baseline Report & Send the Final Invoice",
      shortDesc: "Compile everything into one report, present it to the client, send the final 20% invoice, and move to monthly work.",
      status: "not-started",
      businessValue: "Delivers a comprehensive baseline performance report across LinkedIn, Google Search, and WhatsApp.",
      clientAction: "Review final baseline report and complete setup sign-off",
      timeline: "Target: Week 4"
    }
  ];

  const WORKSTREAMS = [
    { id: "Governance", label: "Onboarding & Setup", icon: "📋" },
    { id: "LinkedIn", label: "LinkedIn Management", icon: "💼" },
    { id: "Google", label: "Google Business Profile", icon: "📍" },
    { id: "WhatsApp", label: "WhatsApp & Catalog", icon: "💬" },
    { id: "Search & AI", label: "Search & AI Visibility", icon: "🔍" }
  ];

  const BAR_TRACKS = [
    { label: "LinkedIn Management", tag: "LinkedIn" },
    { label: "Google Business Profile", tag: "Google" },
    { label: "WhatsApp & Catalog", tag: "WhatsApp" },
    { label: "Search & AI Visibility", tag: "Search & AI" },
    { label: "Onboarding & Setup", tag: "Governance" }
  ];

  const STAGES_CONFIG = [
    { index: 0, level: "Stage 0 · Days 1 to 3", title: "Foundational Prerequisites", meta: "Commercial Registration, Barka capacity verification, live domain confirmation, dedicated WhatsApp line, Google access." },
    { index: 1, level: "Stage 1 · Week 1", title: "Onboarding & Channel Access", meta: "Project kickoff call, 20-min access setup, Meta business verification submission, Search Console integration." },
    { index: 2, level: "Stage 2 · Week 2", title: "Profile Build & Website Fixes", meta: "LinkedIn profile copywriting, developer SEO fix list handover, Google profile enrichment, WhatsApp catalog upload." },
    { index: 3, level: "Stage 3 · Week 3", title: "Verification & Chatbot Testing", meta: "150-200 decision-maker target list, WhatsApp chatbot testing & CRM routing, Google verification completion, Oman directory citations." },
    { index: 4, level: "Stage 4 · Week 4", title: "Go-Live & Project Handover", meta: "Turn on live WhatsApp routing, schedule LinkedIn content cadence, execute 15-query AI search audit, deliver final report." }
  ];

  const PACING_MESSAGES = {
    zero: "Pacing: Initializing foundational prerequisites.",
    early: "Pacing: Channel onboarding and access delegation.",
    mid: "Pacing: Profile build and website technical fixes.",
    late: "Pacing: Verification, chatbot testing, and directory submissions.",
    complete: "Pacing: All Phase 1 deliverables successfully fulfilled."
  };

  let appState = {
    steps: JSON.parse(JSON.stringify(CLIENT_STEPS_BASE)),
    activeTab: "overview",
    filterDeliverable: "all",
    selectedStepId: null
  };

  // Strictly run Client Portal as anon even on an operator's browser
  const supabaseClient = S.createSupabaseClient({
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  });
  let fetchInFlight = false;
  let refetchDebounceTimer = null;

  function persistClientCache() {
    try {
      const compact = appState.steps.map((s) => ({
        id: s.id,
        status: S.sanitizeStatus(s.status)
      }));
      localStorage.setItem(CLIENT_STORAGE_KEY, JSON.stringify({ steps: compact }));
    } catch (_) {}
  }

  function loadClientCache() {
    try {
      const raw = localStorage.getItem(CLIENT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.steps)) return;
      const map = new Map(
        parsed.steps.map((s) => [s.id, S.sanitizeStatus(s.status)])
      );
      appState.steps = appState.steps.map((s) => ({
        ...s,
        status: map.has(s.id) ? map.get(s.id) : s.status
      }));
    } catch (err) {
      console.error("Storage load error:", err);
    }
  }

  function refreshOpenModalIfNeeded(stepId) {
    if (appState.selectedStepId && (!stepId || appState.selectedStepId === stepId)) {
      openModal(appState.selectedStepId);
    }
  }

  async function fetchSupabaseLiveState() {
    if (!supabaseClient) {
      S.updateSyncUI("connecting", "Local Cache");
      return;
    }
    if (fetchInFlight) return;
    fetchInFlight = true;
    S.updateSyncUI("connecting", "Syncing Cloud...");
    try {
      const { data, error } = await supabaseClient
        .from("client_safe_milestones")
        .select("id,step_num,title,status,short_desc,business_value,client_action,timeline")
        .order("step_num", { ascending: true });

      if (error) {
        console.warn("Supabase view query warning (fallback to local):", error.message);
        S.updateSyncUI("connecting", "Local Cache");
        return;
      }

      if (Array.isArray(data) && data.length > 0) {
        const map = new Map(data.map((d) => [d.id, d]));
        appState.steps = appState.steps.map((s) => {
          const live = map.get(s.id);
          if (!live) return s;
          return {
            ...s,
            title: typeof live.title === "string" && live.title ? live.title : s.title,
            status: S.sanitizeStatus(live.status || s.status),
            shortDesc: typeof live.short_desc === "string" && live.short_desc ? live.short_desc : s.shortDesc,
            businessValue: typeof live.business_value === "string" && live.business_value ? live.business_value : s.businessValue,
            clientAction: typeof live.client_action === "string" && live.client_action ? live.client_action : s.clientAction,
            timeline: typeof live.timeline === "string" && live.timeline ? live.timeline : s.timeline
          };
        });
        persistClientCache();
        updateAll();
        refreshOpenModalIfNeeded();
        S.updateSyncUI("connected", "Supabase Realtime");
      }
    } catch (err) {
      console.warn("Supabase fetch exception:", err);
      S.updateSyncUI("connecting", "Local Cache");
    } finally {
      fetchInFlight = false;
    }
  }

  function scheduleRefetch() {
    if (refetchDebounceTimer) clearTimeout(refetchDebounceTimer);
    refetchDebounceTimer = setTimeout(() => {
      fetchSupabaseLiveState();
    }, 200);
  }

  function initSyncLayers() {
    // Layer 1: Same-machine BroadcastChannel (zero internal payload)
    if (typeof BroadcastChannel !== "undefined") {
      try {
        const syncChannel = new BroadcastChannel("panel_tech_a1_sync");
        syncChannel.onmessage = (e) => {
          if (e.data && e.data.type === "MILESTONE_UPDATED" && typeof e.data.stepId === "string") {
            const s = appState.steps.find((x) => x.id === e.data.stepId);
            if (s) {
              s.status = S.sanitizeStatus(e.data.status);
              persistClientCache();
              updateAll();
              refreshOpenModalIfNeeded(s.id);
              S.updateSyncUI("connected", "Live Updated");
              setTimeout(() => S.updateSyncUI("connected", "Supabase Realtime"), 2000);
            }
            scheduleRefetch();
          }
        };
      } catch (err) {
        console.warn("BroadcastChannel error:", err);
      }
    }

    // Layer 2: Supabase Realtime public broadcast notification -> authoritative refetch from client_safe_milestones
    if (supabaseClient) {
      try {
        const channel = supabaseClient.channel("portal_public_sync", {
          config: { broadcast: { self: false } }
        });

        channel
          .on("broadcast", { event: "milestone_changed" }, () => {
            S.updateSyncUI("connected", "Live Updated");
            scheduleRefetch();
          })
          .subscribe((status) => {
            if (status === "SUBSCRIBED") {
              S.updateSyncUI("connected", "Supabase Realtime");
            } else if (status === "CLOSED" || status === "CHANNEL_ERROR") {
              S.updateSyncUI("connecting", "Reconnecting...");
            }
          });
      } catch (err) {
        console.warn("Realtime subscription error:", err);
      }
    }

    // Layer 3: Tab Focus & Visibility Revalidation
    window.addEventListener("focus", () => fetchSupabaseLiveState());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") fetchSupabaseLiveState();
    });

    // Layer 4: Resilient 20-Second Heartbeat Polling
    setInterval(fetchSupabaseLiveState, 20000);

    // Same-origin storage fallback
    window.addEventListener("storage", (e) => {
      if (e.key === CLIENT_STORAGE_KEY) {
        loadClientCache();
        updateAll();
        refreshOpenModalIfNeeded();
      }
    });
  }

  function updateAll() {
    const m = S.calculateMetrics(appState.steps);

    document.getElementById("hStatusText").textContent = `${m.completedSteps} / ${m.totalSteps} Completed (${m.milestonePct}%)`;
    document.getElementById("hStage").textContent = `Stage ${m.currentStageIndex + 1} of 5 · ${STAGES_CONFIG[m.currentStageIndex].title}`;
    document.getElementById("completionBadgeText").textContent = `${m.milestonePct}% Complete`;
    document.getElementById("milestoneSummary").textContent = `${m.completedSteps} of ${m.totalSteps}`;
    document.getElementById("greetLine").textContent = `${S.getTimeGreeting()} · Client Delivery Update`;

    const nextStep = appState.steps.find((s) => s.status !== "completed");
    const briefEl = document.getElementById("briefText");
    if (!nextStep) {
      briefEl.innerHTML =
        "<strong>Delivery Complete:</strong> All 21 deliverables across LinkedIn, Google Business Profile, WhatsApp Automation, and Search Visibility have been successfully deployed.";
    } else {
      briefEl.innerHTML =
        `Phase 1 delivery is currently at <strong>${S.escapeHtml(STAGES_CONFIG[m.currentStageIndex].level)} (${m.milestonePct}% complete)</strong>. ` +
        `<strong>${m.completedSteps} of ${m.totalSteps}</strong> deliverables completed. Currently active deliverable: ` +
        `<strong>${S.escapeHtml(nextStep.title)}</strong>.`;
    }

    S.renderRingsAndVelocity(m, m.milestonePct, PACING_MESSAGES);
    S.renderDeliverableBars("barStack", appState.steps, BAR_TRACKS);
    S.renderWorkstreamCards("wsCardsContainer", appState.steps, WORKSTREAMS, "Delivered");
    renderRoadmap(m);
    renderWeeklyTimeline(m);
    renderFullDeliverablesList();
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
            ${isDone ? "✓ Stage Completed" : `${completedInStage} of ${allInStage.length} Delivered`}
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
            <span class="si">${S.escapeHtml(step.timeline)}</span>
            <span class="ar">View Details →</span>
          </div>
        `;
        grid.appendChild(card);
      });

      box.appendChild(stageEl);
    });
  }

  function statusVisual(status) {
    const safe = S.sanitizeStatus(status);
    if (safe === "completed") return { iconClass: "done", badge: "Completed", pillClass: "completed", modalText: "Completed" };
    if (safe === "in-progress") return { iconClass: "prog", badge: "In Progress", pillClass: "in-progress", modalText: "In Progress" };
    if (safe === "in-review") return { iconClass: "rev", badge: "Awaiting Input", pillClass: "in-progress", modalText: "Awaiting Client Input" };
    return { iconClass: "", badge: "Pending", pillClass: "pending", modalText: "Pending" };
  }

  function createStepRow(step, subtitleText, rightTagText) {
    const vis = statusVisual(step.status);
    const row = document.createElement("div");
    row.className = "ws";
    row.addEventListener("click", () => openModal(step.id));
    row.innerHTML = `
      <div class="wsi ${vis.iconClass}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div class="ws-info">
        <h4>${S.escapeHtml(step.title)}</h4>
        <p>${S.escapeHtml(subtitleText)}</p>
      </div>
      <div class="ws-meta">
        <span class="wstg">${S.escapeHtml(rightTagText)}</span>
        <span class="wsc">${vis.badge}</span>
      </div>
    `;
    return row;
  }

  function renderWeeklyTimeline(m) {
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
        body.appendChild(createStepRow(step, step.shortDesc, step.tag));
      });

      container.appendChild(lane);
    });
  }

  function renderFullDeliverablesList() {
    const container = document.getElementById("fullDeliverablesList");
    if (!container) return;
    container.innerHTML = "";

    WORKSTREAMS.forEach((ws) => {
      const wsSteps = appState.steps.filter((s) => s.tag === ws.id);
      if (wsSteps.length === 0) return;

      const comp = wsSteps.filter((s) => s.status === "completed").length;
      const total = wsSteps.length;
      const pct = Math.round((comp / total) * 100);

      const lane = document.createElement("div");
      lane.className = "wl";
      lane.innerHTML = `
        <div class="wl-h">
          <div>
            <h3>${S.escapeHtml(ws.icon)} ${S.escapeHtml(ws.label)}</h3>
            <p class="stage-meta-sub">${comp} of ${total} deliverables fulfilled</p>
          </div>
          <div class="wp"><div class="wpf"></div></div>
          <div class="wpt">${pct}%</div>
        </div>
        <div class="wl-body"></div>
      `;
      const bar = lane.querySelector(".wpf");
      if (bar) bar.style.width = `${pct}%`;

      const body = lane.querySelector(".wl-body");
      wsSteps.forEach((step) => {
        body.appendChild(createStepRow(step, step.businessValue, step.timeline));
      });

      container.appendChild(lane);
    });
  }

  function openModal(stepId) {
    const step = appState.steps.find((s) => s.id === stepId);
    if (!step) return;

    appState.selectedStepId = stepId;
    const mo = document.getElementById("modal");
    const body = document.getElementById("mBody");

    document.getElementById("mTag").textContent = `${step.id} · ${step.deliverable}`;
    const pill = document.getElementById("mStatusPill");
    const vis = statusVisual(step.status);
    pill.textContent = vis.modalText;
    pill.className = `ws-pill ${vis.pillClass}`;

    body.innerHTML = `
      <div>
        <span class="modal-eyebrow">${S.escapeHtml(step.timeline)}</span>
        <h2 class="modal-heading">${S.escapeHtml(step.title)}</h2>
      </div>

      <div class="client-info-block">
        <div class="client-info-label">Deliverable Scope</div>
        <div class="client-info-value">${S.escapeHtml(step.shortDesc)}</div>
      </div>

      <div class="client-info-block">
        <div class="client-info-label">Business Value for Panel Tech</div>
        <div class="client-info-value">${S.escapeHtml(step.businessValue)}</div>
      </div>

      <div class="client-info-block">
        <div class="client-info-label">Action Required from Panel Tech</div>
        <div class="client-info-value client-action-strong">${S.escapeHtml(step.clientAction)}</div>
      </div>
    `;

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

  document.addEventListener("DOMContentLoaded", () => {
    loadClientCache();

    document.getElementById("brandHomeBtn").addEventListener("click", () => switchTab("overview"));
    document.getElementById("viewStagesBtn").addEventListener("click", () => S.scrollToSelector("#roadmap", true));
    document.getElementById("openTimelineBtn").addEventListener("click", () => switchTab("timeline"));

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

    updateAll();
    initSyncLayers();
    fetchSupabaseLiveState();
  });
})();
