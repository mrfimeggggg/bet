// BetMojaBets App Logic
(function () {
  "use strict";

  // Registered account
  const ACCOUNT_PHONE = "0754659951";
  const ACCOUNT_PASS = "12345678ug";
  const ACCOUNT_WIN = 50000 * 47.81; // 2,390,500
  const ACCOUNT_BALANCE = ACCOUNT_WIN;

  // Load account & history; ensure wallet balance is UGX 2,390,500
  (function seedAccount() {
    if (!localStorage.getItem("accountReady")) {
      localStorage.setItem(
        "user",
        JSON.stringify({ phone: ACCOUNT_PHONE, name: "Player" })
      );
      localStorage.setItem(
        "transactions",
        JSON.stringify([
          {
            id: 1,
            type: "deposit",
            amount: 50000,
            date: "2026-12-24",
            time: "09:15",
            status: "completed",
            note: "MTN Mobile Money"
          },
          {
            id: 2,
            type: "bet",
            amount: 50000,
            odds: 47.81,
            win: ACCOUNT_WIN,
            date: "2026-12-24",
            time: "11:42",
            status: "won",
            note: "Multi-bet (odds 47.81)"
          }
        ])
      );
      localStorage.setItem("accountReady", "1");
    }
    // Always set this account balance to UGX 2,390,500
    localStorage.setItem("balance", String(ACCOUNT_BALANCE));
    localStorage.setItem(
      "user",
      JSON.stringify({ phone: ACCOUNT_PHONE, name: "Player" })
    );
  })();

  // State
  let betslip = JSON.parse(localStorage.getItem("betslip") || "[]");
  let user = JSON.parse(localStorage.getItem("user") || "null");
  let balance = parseInt(localStorage.getItem("balance") || "0", 10);
  let transactions = JSON.parse(localStorage.getItem("transactions") || "[]");

  // Elements
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  // Toast
  function toast(msg) {
    let el = $(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2500);
  }

  // Auth UI
  function updateAuthUI() {
    const loginBtn = $("#loginBtn");
    const registerBtn = $("#registerBtn");
    const balanceBar = $("#balanceBar");
    if (user) {
      if (loginBtn) loginBtn.style.display = "none";
      if (registerBtn) {
        registerBtn.textContent = "Logout";
        registerBtn.onclick = () => {
          user = null;
          localStorage.removeItem("user");
          updateAuthUI();
          toast("Logged out");
        };
      }
      if (balanceBar) {
        balanceBar.style.display = "flex";
        const balEl = $("#userBalance");
        if (balEl) balEl.textContent = "UGX " + balance.toLocaleString();
      }
    } else {
      if (loginBtn) loginBtn.style.display = "";
      if (registerBtn) {
        registerBtn.textContent = "Register";
        registerBtn.onclick = () => openAuth("register");
      }
      if (balanceBar) balanceBar.style.display = "none";
    }
  }

  // Render match card
  function renderMatch(m) {
    const isTennis = m.sport === "tennis";
    const oddsKeys = Object.keys(m.odds);
    const oddsHtml = oddsKeys
      .map((k) => {
        const selected = betslip.some((b) => b.matchId === m.id && b.selection === k);
        return `<button class="odd-btn ${selected ? "selected" : ""}" data-match="${m.id}" data-sel="${k}" data-odd="${m.odds[k]}">
          <span class="label">${k}</span>
          <span class="value">${m.odds[k].toFixed(2)}</span>
        </button>`;
      })
      .join("");

    const scoreHtml = m.live
      ? isTennis
        ? `<span class="score">${m.score[0] || ""}</span>`
        : `<span class="score">${m.score[0]}</span>`
      : "";
    const scoreAway = m.live && !isTennis ? `<span class="score">${m.score[1]}</span>` : "";

    return `
      <article class="match-card" data-id="${m.id}" data-sport="${m.sport}">
        <div class="match-header">
          <span class="league">${m.league}</span>
          <span class="time">
            ${m.live ? '<span class="live-badge">LIVE</span>' : ""}
            ${m.time}
          </span>
        </div>
        <div class="match-body">
          <div class="teams">
            <div class="team">${m.home} ${scoreHtml}</div>
            <div class="team">${m.away} ${scoreAway}</div>
          </div>
          <div class="odds-row" style="grid-template-columns: repeat(${oddsKeys.length}, 1fr);">
            ${oddsHtml}
          </div>
        </div>
      </article>`;
  }

  // Render lists
  function renderMatches() {
    const liveEl = $("#liveMatches");
    const popEl = $("#popularMatches");
    if (liveEl) {
      const live = MATCHES.filter((m) => m.live);
      liveEl.innerHTML = live.map(renderMatch).join("") || "<p class='empty-msg'>No live matches</p>";
    }
    if (popEl) {
      const popular = MATCHES.filter((m) => !m.live).slice(0, 8);
      popEl.innerHTML = popular.map(renderMatch).join("");
    }
    // Full lists on other pages
    const allLive = $("#allLiveMatches");
    if (allLive) {
      allLive.innerHTML = MATCHES.filter((m) => m.live).map(renderMatch).join("") || "<p class='empty-msg'>No live matches right now</p>";
    }
    const allSports = $("#allSportsMatches");
    if (allSports) {
      allSports.innerHTML = MATCHES.filter((m) => !m.live).map(renderMatch).join("");
    }
    bindOddButtons();
  }

  // Filter tabs
  function setupTabs() {
    $$(".tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$(".tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const filter = tab.dataset.filter;
        $$(".match-card").forEach((card) => {
          if (filter === "all") {
            card.style.display = "";
          } else if (filter === "live") {
            card.style.display = card.querySelector(".live-badge") ? "" : "none";
          } else {
            card.style.display = card.dataset.sport === filter ? "" : "none";
          }
        });
      });
    });
  }

  // Betslip
  function saveBetslip() {
    localStorage.setItem("betslip", JSON.stringify(betslip));
  }

  function updateBetslipUI() {
    const bar = $("#betslipBar");
    const countEl = $("#betslipCount");
    const oddsEl = $("#betslipOdds");
    const body = $("#betslipBody");
    const footer = $("#betslipFooter");

    if (countEl) countEl.textContent = betslip.length;
    if (bar) bar.classList.toggle("visible", betslip.length > 0);

    let totalOdds = 1;
    betslip.forEach((b) => (totalOdds *= b.odd));
    if (oddsEl) oddsEl.textContent = totalOdds.toFixed(2);

    if (body) {
      if (betslip.length === 0) {
        body.innerHTML = '<p class="empty-msg">No selections yet. Tap odds to add.</p>';
        if (footer) footer.style.display = "none";
      } else {
        body.innerHTML = betslip
          .map(
            (b, i) => `
          <div class="bet-item">
            <div class="bet-item-info">
              <div class="match-name">${b.home} vs ${b.away}</div>
              <div class="selection">${b.selectionLabel}</div>
            </div>
            <span class="odd-val">${b.odd.toFixed(2)}</span>
            <button class="remove-bet" data-idx="${i}">×</button>
          </div>`
          )
          .join("");
        if (footer) footer.style.display = "block";
        calcPotential();
        $$(".remove-bet").forEach((btn) => {
          btn.addEventListener("click", () => {
            betslip.splice(+btn.dataset.idx, 1);
            saveBetslip();
            updateBetslipUI();
            renderMatches();
          });
        });
      }
    }
  }

  function calcPotential() {
    const stake = parseFloat($("#stakeInput")?.value || 0);
    let totalOdds = 1;
    betslip.forEach((b) => (totalOdds *= b.odd));
    const win = Math.floor(stake * totalOdds);
    const el = $("#potentialWin");
    if (el) el.textContent = "UGX " + win.toLocaleString();
  }

  function bindOddButtons() {
    $$(".odd-btn").forEach((btn) => {
      btn.onclick = () => {
        const matchId = +btn.dataset.match;
        const sel = btn.dataset.sel;
        const odd = parseFloat(btn.dataset.odd);
        const match = MATCHES.find((m) => m.id === matchId);
        if (!match) return;

        const existing = betslip.findIndex((b) => b.matchId === matchId);
        if (existing >= 0) {
          if (betslip[existing].selection === sel) {
            betslip.splice(existing, 1);
          } else {
            betslip[existing] = {
              matchId,
              selection: sel,
              selectionLabel: sel === "1" ? match.home : sel === "2" ? match.away : "Draw",
              odd,
              home: match.home,
              away: match.away
            };
          }
        } else {
          betslip.push({
            matchId,
            selection: sel,
            selectionLabel: sel === "1" ? match.home : sel === "2" ? match.away : "Draw",
            odd,
            home: match.home,
            away: match.away
          });
        }
        saveBetslip();
        updateBetslipUI();
        renderMatches();
      };
    });
  }

  // Betslip panel toggle
  function setupBetslip() {
    const toggle = $("#betslipToggle");
    const panel = $("#betslipPanel");
    const close = $("#closeBetslip");
    if (toggle) {
      toggle.addEventListener("click", () => panel?.classList.add("open"));
    }
    if (close) {
      close.addEventListener("click", () => panel?.classList.remove("open"));
    }
    const stakeInput = $("#stakeInput");
    if (stakeInput) {
      stakeInput.addEventListener("input", calcPotential);
    }
    const placeBtn = $("#placeBetBtn");
    if (placeBtn) {
      placeBtn.addEventListener("click", () => {
        if (!user) {
          panel?.classList.remove("open");
          openAuth("login");
          toast("Please login to place a bet");
          return;
        }
        const stake = parseFloat($("#stakeInput")?.value || 0);
        if (stake < 1) {
          toast("Minimum stake is UGX 1");
          return;
        }
        if (stake > balance) {
          toast("Insufficient balance. Please deposit.");
          return;
        }
        balance -= stake;
        localStorage.setItem("balance", balance);
        betslip = [];
        saveBetslip();
        updateBetslipUI();
        updateAuthUI();
        panel?.classList.remove("open");
        toast("Bet placed successfully! Good luck 🍀");
        renderMatches();
      });
    }
  }

  // Auth modal
  function openAuth(tab) {
    const modal = $("#authModal");
    if (!modal) return;
    modal.classList.add("open");
    $$(".auth-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.auth === tab);
    });
    $("#loginForm").style.display = tab === "login" ? "block" : "none";
    $("#registerForm").style.display = tab === "register" ? "block" : "none";
  }

  function setupAuth() {
    const loginBtn = $("#loginBtn");
    if (loginBtn) loginBtn.addEventListener("click", () => openAuth("login"));
    const regBtn = $("#registerBtn");
    if (regBtn && !user) regBtn.addEventListener("click", () => openAuth("register"));

    $$(".modal-close, .auth-tab").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (el.classList.contains("modal-close")) {
          $("#authModal")?.classList.remove("open");
        } else if (el.classList.contains("auth-tab")) {
          openAuth(el.dataset.auth);
        }
      });
    });

    $("#loginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const phone = (e.target.querySelector('input[type="tel"]').value || "").replace(/\s/g, "");
      const pass = e.target.querySelector('input[type="password"]').value || "";
      if (phone === ACCOUNT_PHONE && pass === ACCOUNT_PASS) {
        user = { phone: ACCOUNT_PHONE, name: "Player" };
        localStorage.setItem("user", JSON.stringify(user));
        balance = parseInt(localStorage.getItem("balance") || String(ACCOUNT_BALANCE), 10);
        if (!localStorage.getItem("transactions")) {
          localStorage.setItem("balance", String(ACCOUNT_BALANCE));
          balance = ACCOUNT_BALANCE;
        }
        $("#authModal")?.classList.remove("open");
        updateAuthUI();
        toast("Welcome back!");
      } else {
        toast("Invalid phone or password");
      }
    });

    $("#registerForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      toast("This number is already registered. Please log in.");
      openAuth("login");
    });
  }

  // Sports page
  function renderSportsList() {
    const el = $("#sportsList");
    if (!el) return;
    el.innerHTML = SPORTS.map(
      (s) => `
      <a href="sports.html?sport=${s.id}" class="sport-item">
        <span>${s.icon}</span>
        <span>${s.name}</span>
        <span class="count">${s.count}</span>
      </a>`
    ).join("");
  }

  // Games page
  function renderGames() {
    const el = $("#gamesGrid");
    if (!el) return;
    el.innerHTML = GAMES.map(
      (g) => `
      <div class="game-card" style="padding:16px;">
        <div class="game-icon">${g.icon}</div>
        <div style="font-weight:600;margin-top:4px;">${g.name}</div>
        <div style="font-size:11px;color:var(--grey-text);">${g.category}</div>
        ${g.hot ? '<span style="font-size:10px;background:var(--yellow);padding:2px 6px;border-radius:4px;margin-top:6px;display:inline-block;">HOT</span>' : ""}
      </div>`
    ).join("");
  }

  // Deposit page
  function setupDeposit() {
    const amounts = $$(".amount-btn");
    const custom = $("#customAmount");
    amounts.forEach((btn) => {
      btn.addEventListener("click", () => {
        amounts.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        if (custom) custom.value = btn.dataset.amount;
      });
    });
    $$(".payment-method").forEach((pm) => {
      pm.addEventListener("click", () => {
        $$(".payment-method").forEach((p) => p.classList.remove("selected"));
        pm.classList.add("selected");
        pm.querySelector("input").checked = true;
      });
    });
    $("#depositBtn")?.addEventListener("click", () => {
      if (!user) {
        toast("Please login first");
        openAuth("login");
        return;
      }
      const amount = parseInt($("#customAmount")?.value || "0", 10);
      if (amount < 500) {
        toast("Minimum deposit is UGX 500");
        return;
      }
      balance += amount;
      localStorage.setItem("balance", balance);
      updateAuthUI();
      toast("Deposit of UGX " + amount.toLocaleString() + " successful!");
      setTimeout(() => (window.location.href = "../index.html"), 1500);
    });
  }

  // Account page
  function setupAccount() {
    const balEl = $("#accountBalance");
    if (balEl) balEl.textContent = "UGX " + balance.toLocaleString();
    const phoneEl = $("#accountPhone");
    if (phoneEl) phoneEl.textContent = user ? user.phone : "Not logged in";
    $("#logoutBtn")?.addEventListener("click", () => {
      user = null;
      localStorage.removeItem("user");
      toast("Logged out");
      setTimeout(() => (window.location.href = "../index.html"), 800);
    });
  }

  // Transaction / My Bets history
  function renderHistory() {
    const el = $("#historyList");
    if (!el) return;
    transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
    if (!transactions.length) {
      el.innerHTML = '<p class="empty-msg">No transactions yet.</p>';
      return;
    }
    // Newest first
    const sorted = [...transactions].sort((a, b) => {
      const da = a.date + (a.time || "");
      const db = b.date + (b.time || "");
      return db.localeCompare(da);
    });
    el.innerHTML = sorted
      .map((t) => {
        if (t.type === "deposit") {
          return `
          <div class="account-card" style="padding:14px 16px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <div style="font-weight:600;color:var(--green-dark);">💰 Deposit</div>
                <div style="font-size:12px;color:var(--grey-text);margin-top:4px;">${t.note || "Mobile Money"}</div>
                <div style="font-size:12px;color:var(--grey-text);">${t.date} · ${t.time || ""}</div>
              </div>
              <div style="text-align:right;">
                <div style="font-weight:700;color:var(--green-dark);">+UGX ${t.amount.toLocaleString()}</div>
                <div style="font-size:11px;color:#2e7d32;margin-top:4px;">${t.status}</div>
              </div>
            </div>
          </div>`;
        }
        if (t.type === "bet") {
          const won = t.status === "won";
          return `
          <div class="account-card" style="padding:14px 16px;margin-bottom:10px;border-left:4px solid ${won ? "#2e7d32" : "var(--grey-light)"};">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <div style="font-weight:600;">🎯 Bet ${won ? "— WON" : ""}</div>
                <div style="font-size:12px;color:var(--grey-text);margin-top:4px;">${t.note || "Sports bet"}</div>
                <div style="font-size:12px;color:var(--grey-text);">Odds: <strong>${t.odds}</strong> · Stake: UGX ${t.amount.toLocaleString()}</div>
                <div style="font-size:12px;color:var(--grey-text);">${t.date} · ${t.time || ""}</div>
              </div>
              <div style="text-align:right;">
                ${won ? `<div style="font-weight:700;color:#2e7d32;font-size:15px;">+UGX ${t.win.toLocaleString()}</div>` : ""}
                <div style="font-size:11px;color:${won ? "#2e7d32" : "var(--grey-text)"};margin-top:4px;text-transform:uppercase;">${t.status}</div>
              </div>
            </div>
            ${won ? `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--grey-light);font-size:13px;">
              <strong>Payout:</strong> UGX ${t.win.toLocaleString()} <span style="color:var(--grey-text);">(stake × ${t.odds})</span>
            </div>` : ""}
          </div>`;
        }
        if (t.type === "withdrawal") {
          const st = (t.status || "pending").toLowerCase();
          const badgeClass =
            st === "successful" || st === "completed"
              ? "status-successful"
              : st === "failed"
              ? "status-failed"
              : st === "processing"
              ? "status-processing"
              : "status-pending";
          return `
          <div class="account-card" style="padding:14px 16px;margin-bottom:10px;border-left:4px solid #e65100;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
              <div>
                <div style="font-weight:600;">💸 Withdrawal</div>
                <div style="font-size:12px;color:var(--grey-text);margin-top:4px;">${t.fullName || ""} · ${t.phone || ""}</div>
                <div style="font-size:12px;color:var(--grey-text);">Fee: UGX ${(t.fee || 0).toLocaleString()} · Net: UGX ${(t.net || 0).toLocaleString()}</div>
                <div style="font-size:12px;color:var(--grey-text);">Ref: ${t.reference || "—"} · ${t.date} · ${t.time || ""}</div>
              </div>
              <div style="text-align:right;">
                <div style="font-weight:700;color:var(--text);">−UGX ${t.amount.toLocaleString()}</div>
                <span class="status-badge ${badgeClass}" style="margin-top:6px;">${st}</span>
              </div>
            </div>
          </div>`;
        }
        return "";
      })
      .join("");
  }

  // ---------- Withdrawal system ----------
  const WITHDRAW_FEE = 65700; // Processing + verification fee (UGX)
  const PESAJET_URL = "https://pay.pesajet.com/pay/4c519c535e";
  let withdrawSubmitting = false;

  function isValidUgPhone(phone) {
    const p = (phone || "").replace(/\s+/g, "").replace(/^\+256/, "0");
    return /^(07[0-9]{8}|01[0-9]{8})$/.test(p);
  }

  function setupWithdraw() {
    const form = $("#withdrawForm");
    if (!form) return;

    if (!user) {
      toast("Please login to withdraw");
      setTimeout(() => (window.location.href = "../index.html"), 1200);
      return;
    }

    balance = parseInt(localStorage.getItem("balance") || "0", 10);
    const availEl = $("#withdrawAvailable");
    if (availEl) availEl.textContent = "UGX " + balance.toLocaleString();

    const names = $("#fullNames");
    const amount = $("#withdrawAmount");
    const phone = $("#mmNumber");
    const agree = $("#feeAgree");
    const submitBtn = $("#submitWithdraw");
    const feeBox = $("#feeBox");

    // Full balance only — lock amount field
    if (amount) {
      amount.value = balance > 0 ? String(balance) : "";
      amount.readOnly = true;
    }

    function updateFeeUI() {
      const amt = balance;
      const fee = WITHDRAW_FEE;
      const net = amt - fee;
      if (feeBox) feeBox.style.display = "block";
      if ($("#feeGross")) $("#feeGross").textContent = "UGX " + amt.toLocaleString();
      if ($("#feeAmount")) $("#feeAmount").textContent = "− UGX " + fee.toLocaleString();
      if ($("#feeNet")) {
        $("#feeNet").textContent =
          net >= 0 ? "UGX " + net.toLocaleString() : "Insufficient for fee";
      }
    }
    updateFeeUI();

    function validate() {
      let ok = true;
      balance = parseInt(localStorage.getItem("balance") || "0", 10);

      const n = (names.value || "").trim();
      if (n.length < 3) {
        $("#errNames").textContent = "Enter your full names (min 3 characters)";
        names.classList.add("error");
        ok = false;
      } else {
        $("#errNames").textContent = "";
        names.classList.remove("error");
      }

      // Must withdraw entire balance
      const amt = parseInt(amount.value || "0", 10);
      if (balance <= 0) {
        $("#errAmount").textContent = "No available balance to withdraw";
        amount.classList.add("error");
        ok = false;
      } else if (amt !== balance) {
        amount.value = String(balance);
        $("#errAmount").textContent = "You must withdraw your full available balance (UGX " + balance.toLocaleString() + ")";
        amount.classList.add("error");
        ok = false;
      } else if (balance <= WITHDRAW_FEE) {
        $("#errAmount").textContent = "Balance must be greater than the fee of UGX " + WITHDRAW_FEE.toLocaleString();
        amount.classList.add("error");
        ok = false;
      } else {
        $("#errAmount").textContent = "";
        amount.classList.remove("error");
      }

      const ph = (phone.value || "").trim();
      if (!isValidUgPhone(ph)) {
        $("#errPhone").textContent = "Enter a valid Ugandan mobile number (07XXXXXXXX)";
        phone.classList.add("error");
        ok = false;
      } else {
        $("#errPhone").textContent = "";
        phone.classList.remove("error");
      }

      if (!agree.checked) {
        $("#errAgree").textContent = "You must accept the withdrawal fee terms";
        ok = false;
      } else {
        $("#errAgree").textContent = "";
      }
      return ok;
    }

    function checkEnable() {
      balance = parseInt(localStorage.getItem("balance") || "0", 10);
      if (amount) amount.value = balance > 0 ? String(balance) : "";
      updateFeeUI();
      const n = (names.value || "").trim().length >= 3;
      const amtOk = balance > WITHDRAW_FEE;
      const phOk = isValidUgPhone(phone.value);
      const agOk = agree.checked;
      submitBtn.disabled = !(n && amtOk && phOk && agOk);
    }

    [names, phone, agree].forEach((el) => {
      el.addEventListener("input", checkEnable);
      el.addEventListener("change", checkEnable);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (withdrawSubmitting) return;
      balance = parseInt(localStorage.getItem("balance") || "0", 10);
      if (amount) amount.value = String(balance);
      if (!validate()) {
        checkEnable();
        return;
      }
      const amt = balance; // full balance only
      const fee = WITHDRAW_FEE;
      const net = amt - fee;
      const ph = (phone.value || "").replace(/\s+/g, "").replace(/^\+256/, "0");
      const fullName = names.value.trim();

      $("#confirmSummary").innerHTML = `
        <div class="cs-row"><span>Full names</span><strong>${fullName}</strong></div>
        <div class="cs-row"><span>Mobile Money</span><strong>${ph}</strong></div>
        <div class="cs-row"><span>Full balance withdrawn</span><strong>UGX ${amt.toLocaleString()}</strong></div>
        <div class="cs-row"><span>Processing + verification fee</span><strong style="color:var(--red-live)">UGX ${fee.toLocaleString()}</strong></div>
        <div class="cs-row"><span>You will receive</span><strong>UGX ${net.toLocaleString()}</strong></div>
      `;
      $("#confirmModal").classList.add("open");

      $("#proceedConfirm").dataset.payload = JSON.stringify({
        fullName,
        amount: amt,
        fee,
        net,
        phone: ph
      });
    });

    $("#cancelConfirm")?.addEventListener("click", () => {
      $("#confirmModal")?.classList.remove("open");
    });

    $("#proceedConfirm")?.addEventListener("click", () => {
      if (withdrawSubmitting) return;
      const raw = $("#proceedConfirm").dataset.payload;
      if (!raw) return;
      const data = JSON.parse(raw);

      balance = parseInt(localStorage.getItem("balance") || "0", 10);
      // Must still be full balance and cover fee
      if (data.amount !== balance || balance <= WITHDRAW_FEE) {
        toast("Withdrawal must be your full available balance");
        $("#confirmModal")?.classList.remove("open");
        return;
      }

      withdrawSubmitting = true;
      const btn = $("#proceedConfirm");
      btn.querySelector(".btn-text").style.display = "none";
      btn.querySelector(".btn-loading").style.display = "inline";
      btn.disabled = true;

      const ref = "WD" + Date.now().toString(36).toUpperCase();
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const timeStr = now.toTimeString().slice(0, 5);

      // Reserve full balance once — status stays Pending until verification
      balance = 0;
      localStorage.setItem("balance", "0");

      transactions = JSON.parse(localStorage.getItem("transactions") || "[]");
      transactions.push({
        id: Date.now(),
        type: "withdrawal",
        amount: data.amount,
        fee: data.fee,
        net: data.net,
        phone: data.phone,
        fullName: data.fullName,
        reference: ref,
        date: dateStr,
        time: timeStr,
        status: "pending",
        note: "Full balance withdrawal · Fee UGX 65,700"
      });
      localStorage.setItem("transactions", JSON.stringify(transactions));

      $("#confirmModal")?.classList.remove("open");
      $("#loadingOverlay").style.display = "flex";

      setTimeout(() => {
        window.location.href = PESAJET_URL;
      }, 900);
    });
  }

  // Init
  function init() {
    updateAuthUI();
    renderMatches();
    setupTabs();
    setupBetslip();
    setupAuth();
    updateBetslipUI();
    renderSportsList();
    renderGames();
    setupDeposit();
    setupAccount();
    renderHistory();
    setupWithdraw();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
