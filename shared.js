(function (global) {
  "use strict";

  const ALLOWED_STATUSES = new Set([
    "not-started",
    "in-progress",
    "in-review",
    "completed"
  ]);

  const ALLOWED_SEVERITIES = new Set(["critical", "warning", "safe"]);

  const FILTER_OPTIONS = [
    { id: "all", label: "All Workstreams" },
    { id: "Governance", label: "Onboarding" },
    { id: "LinkedIn", label: "LinkedIn" },
    { id: "Google", label: "Google Profile" },
    { id: "WhatsApp", label: "WhatsApp" },
    { id: "Search & AI", label: "Search & AI" }
  ];

  function sanitizeStatus(status) {
    return typeof status === "string" && ALLOWED_STATUSES.has(status)
      ? status
      : "not-started";
  }

  function sanitizeSeverity(severity) {
    return typeof severity === "string" && ALLOWED_SEVERITIES.has(severity)
      ? severity
      : "warning";
  }

  function sanitizeUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "#";
    const trimmed = rawUrl.trim();
    if (!trimmed || trimmed === "#") return "#";
    try {
      const origin =
        typeof window !== "undefined" && window.location && window.location.origin !== "null"
          ? window.location.origin
          : "https://example.com";
      const parsed = new URL(trimmed, origin);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (_) {
      return "#";
    }
    return "#";
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function createSupabaseClient(authOverrides) {
    const cfg = global.PANEL_TECH_CONFIG;
    if (
      !cfg ||
      !cfg.supabaseUrl ||
      !cfg.supabaseAnonKey ||
      !global.supabase ||
      typeof global.supabase.createClient !== "function"
    ) {
      return null;
    }
    try {
      const auth = Object.assign(
        {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        },
        authOverrides || {}
      );
      return global.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth });
    } catch (err) {
      console.warn("Supabase init error:", err);
      return null;
    }
  }

  function updateSyncUI(status, label) {
    const pill = document.getElementById("syncPill");
    const txt = document.getElementById("syncText");
    if (!pill || !txt) return;
    if (status === "connected") {
      pill.className = "sync-pill";
      txt.textContent = label || "Supabase Live";
    } else if (status === "error") {
      pill.className = "sync-pill error";
      txt.textContent = label || "Sync Error";
    } else {
      pill.className = "sync-pill connecting";
      txt.textContent = label || "Local Cache";
    }
  }

  function getTimeGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour > 17) return "Good evening";
    return "Good afternoon";
  }

  function scrollToSelector(sel, smooth) {
    const el = document.querySelector(sel);
    if (el) {
      el.scrollIntoView({ behavior: smooth === false ? "auto" : "smooth" });
    }
  }

  function calculateMetrics(steps) {
    let completedSteps = 0;
    let totalSub = 0;
    let doneSub = 0;

    steps.forEach((s) => {
      if (s.status === "completed") completedSteps++;
      (s.checklist || []).forEach((c) => {
        totalSub++;
        if (c.done) doneSub++;
      });
    });

    const totalSteps = steps.length;
    const milestonePct = totalSteps
      ? Math.round((completedSteps / totalSteps) * 100)
      : 0;
    const subtaskPct = totalSub ? Math.round((doneSub / totalSub) * 100) : 0;

    let currentStageIndex = 0;
    if (steps.length > 0) {
      for (let i = 0; i <= 4; i++) {
        const fs = steps.filter((s) => s.weekIndex === i);
        if (fs.length > 0 && !fs.every((s) => s.status === "completed")) {
          currentStageIndex = i;
          break;
        }
        if (i === 4) currentStageIndex = 4;
      }
    }

    return {
      completedSteps,
      totalSteps,
      milestonePct,
      totalSub,
      doneSub,
      subtaskPct,
      currentStageIndex
    };
  }

  function renderRingsAndVelocity(m, secondRingPct, pacingMessages) {
    const c1 = 263.89;
    const c2 = 201.06;
    const c3 = 138.23;

    const r1 = document.getElementById("r1");
    const r2 = document.getElementById("r2");
    const r3 = document.getElementById("r3");
    if (r1) r1.setAttribute("stroke-dasharray", `${(m.milestonePct / 100) * c1} ${c1}`);
    if (r2) r2.setAttribute("stroke-dasharray", `${(secondRingPct / 100) * c2} ${c2}`);
    const sPct = (m.currentStageIndex + (m.milestonePct > 95 ? 1 : 0)) / 5;
    if (r3) r3.setAttribute("stroke-dasharray", `${sPct * c3} ${c3}`);

    const r1t = document.getElementById("r1t");
    const r2t = document.getElementById("r2t");
    const r3t = document.getElementById("r3t");
    if (r1t) r1t.textContent = `${m.milestonePct}%`;
    if (r2t) r2t.textContent = `${secondRingPct}%`;
    if (r3t) r3t.textContent = `Stage ${m.currentStageIndex + 1}/5`;

    const curve = document.getElementById("curve");
    if (curve) {
      const targetX = 10 + (m.milestonePct / 100) * 320;
      const targetY = 110 - (m.milestonePct / 100) * 100;
      let d = "M10 110";
      if (m.milestonePct > 0) {
        d += ` Q${10 + (targetX - 10) / 2} ${110 - (110 - targetY) * 0.4} ${targetX} ${targetY}`;
      }
      curve.setAttribute("d", d);
    }

    const velText = document.getElementById("velText");
    if (velText && pacingMessages) {
      if (m.milestonePct === 0) velText.textContent = pacingMessages.zero;
      else if (m.milestonePct < 30) velText.textContent = pacingMessages.early;
      else if (m.milestonePct < 70) velText.textContent = pacingMessages.mid;
      else if (m.milestonePct < 100) velText.textContent = pacingMessages.late;
      else velText.textContent = pacingMessages.complete;
    }
  }

  function renderDeliverableBars(containerId, steps, tracks) {
    const stack = document.getElementById(containerId);
    if (!stack) return;
    stack.innerHTML = "";

    tracks.forEach((tr) => {
      const fs = steps.filter((s) => s.tag === tr.tag);
      const comp = fs.filter((s) => s.status === "completed").length;
      const pct = fs.length ? Math.round((comp / fs.length) * 100) : 0;

      const el = document.createElement("div");
      el.className = "bsi";
      el.innerHTML = `
        <div class="bsh"><span>${escapeHtml(tr.label)}</span><strong>${pct}%</strong></div>
        <div class="bt"><div class="bf"></div></div>
      `;
      const fill = el.querySelector(".bf");
      if (fill) fill.style.width = `${pct}%`;
      stack.appendChild(el);
    });
  }

  function renderWorkstreamCards(containerId, steps, workstreams, verbLabel) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";

    workstreams.forEach((ws) => {
      const stepsInWs = steps.filter((s) => s.tag === ws.id);
      const comp = stepsInWs.filter((s) => s.status === "completed").length;
      const total = stepsInWs.length;
      const pct = total ? Math.round((comp / total) * 100) : 0;

      let pillClass = "pending";
      let pillText = "Pending";
      if (comp === total && total > 0) {
        pillClass = "completed";
        pillText = "Completed";
      } else if (comp > 0) {
        pillClass = "in-progress";
        pillText = "In Progress";
      }

      const card = document.createElement("div");
      card.className = "ws-card";
      card.innerHTML = `
        <div>
          <div class="ws-card-header">
            <div class="ws-card-icon">${escapeHtml(ws.icon)}</div>
            <span class="ws-pill ${pillClass}">${pillText}</span>
          </div>
          <h5 class="ws-card-title">${escapeHtml(ws.label)}</h5>
        </div>
        <div class="ws-card-meta">
          <span>${comp} of ${total} ${escapeHtml(verbLabel)}</span>
          <strong>${pct}%</strong>
        </div>
      `;
      container.appendChild(card);
    });
  }

  function renderFilterPills(containerId, activeId, onSelect) {
    const pillsBox = document.getElementById(containerId);
    if (!pillsBox) return;
    pillsBox.innerHTML = "";

    FILTER_OPTIONS.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pf ${opt.id === activeId ? "on" : ""}`;
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        pillsBox.querySelectorAll(".pf").forEach((b) => b.classList.remove("on"));
        btn.classList.add("on");
        onSelect(opt.id);
      });
      pillsBox.appendChild(btn);
    });
  }

  const exported = {
    ALLOWED_STATUSES,
    ALLOWED_SEVERITIES,
    FILTER_OPTIONS,
    sanitizeStatus,
    sanitizeSeverity,
    sanitizeUrl,
    escapeHtml,
    createSupabaseClient,
    updateSyncUI,
    getTimeGreeting,
    scrollToSelector,
    calculateMetrics,
    renderRingsAndVelocity,
    renderDeliverableBars,
    renderWorkstreamCards,
    renderFilterPills
  };

  global.PanelTechShared = exported;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  }
})(typeof window !== "undefined" ? window : globalThis);
