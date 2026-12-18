// Shared helpers for every Securians booth page.
(function () {
  const CFG = window.SECURIANS || {};

  // ---- storage that never crashes (private windows can block localStorage) ----
  const mem = {};
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = String(v); } }
  };
  function getJSON(k, fallback) { try { const v = JSON.parse(store.get(k)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function setJSON(k, v) { store.set(k, JSON.stringify(v)); }

  // ---- small utilities ----
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function rnd(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---- one reward per activity per device ----
  const PREFIX = { phish: "ELF", links: "LNK", checkup: "CHK", role: "ROL", grand: "GRD" };
  const ACTS = ["phish", "links", "checkup", "role"];
  function makeCode(a) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I
    let c = ""; for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    return (PREFIX[a] || "SEC") + "-" + c;
  }
  const Reward = {
    _key(a) { return "securians_reward_" + a; },
    _read(a) { return getJSON(this._key(a), null); },
    // 'none' = not won yet, 'active' = won, code still valid, 'used' = code expired (prize already given)
    state(a) { const r = this._read(a); if (!r) return "none"; return Date.now() < r.end ? "active" : "used"; },
    grant(a) {
      const r = this._read(a);
      if (r) return Date.now() < r.end ? { status: "active", code: r.code, end: r.end } : { status: "used" };
      const n = { code: makeCode(a), end: Date.now() + (CFG.rewardMinutes || 20) * 60000 };
      setJSON(this._key(a), n);
      return { status: "new", code: n.code, end: n.end };
    },
    // How many of the four activities this phone has won (a code that expired still counts)
    wonCount() { return ACTS.filter(x => this.state(x) !== "none").length; },
    _progressNote(a) {
      if (a === "grand" || this.state("grand") !== "none") return "";
      const n = this.wonCount();
      return n === ACTS.length
        ? '<p class="note" style="margin-top:10px"><b>🏆 You won all 4! Go back to the menu to unlock the grand prize.</b></p>'
        : '<p class="note" style="margin-top:10px">🏆 ' + n + ' of 4 prizes won. Win all 4 for the grand prize!</p>';
    },
    _timer: null,
    // Draws the reward panel into `el`. Returns 'new', 'active' or 'used'.
    mount(el, a) {
      const r = this.grant(a);
      clearInterval(this._timer);
      if (r.status === "used") {
        el.innerHTML = '<div class="used-box">✅ ' + (a === "grand" ? "The grand prize was already claimed on this phone." : "You already got your reward for this activity on this phone.") + '<br>It is one per person. Thanks for playing!</div>' + this._progressNote(a);
        return "used";
      }
      const label = (CFG.rewards && CFG.rewards[a]) || "a reward";
      const mins = CFG.rewardMinutes || 20;
      el.innerHTML =
        '<div class="win-box" id="win-box">' +
          (a === "grand" ? '<div class="gp-title">🏆 GRAND PRIZE 🏆</div>' : '') +
          '<div class="clock-label" id="clock-label">Code valid for</div>' +
          '<div class="clock" id="clock">' + String(mins).padStart(2, "0") + ':00</div>' +
          '<div class="code-label" style="margin-top:14px">Your code</div>' +
          '<div class="code" id="code"></div>' +
          '<div class="note">Show this screen at the booth within ' + mins + ' minutes to get ' + esc(label) + '.</div>' +
        '</div>' +
        (r.status === "active" ? '<p class="note">Welcome back! Here is your code again.</p>' : "") +
        this._progressNote(a) +
        '<p class="note small">Volunteers: the timer must be counting down. Frozen or expired means it is not valid.</p>';
      el.querySelector("#code").textContent = r.code;
      const box = el.querySelector("#win-box"), clock = el.querySelector("#clock"), lab = el.querySelector("#clock-label");
      const tick = () => {
        const left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000));
        clock.textContent = String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
        if (left === 0) { clearInterval(this._timer); box.classList.add("expired"); lab.textContent = "Expired"; clock.textContent = "EXPIRED"; }
      };
      tick();
      this._timer = setInterval(tick, 250);
      return r.status;
    }
  };

  // ---- join call to action (fills any element with data-join) ----
  function fillJoin() {
    document.querySelectorAll("[data-join]").forEach(el => {
      const name = esc(CFG.clubName || "the club");
      el.className = "join";
      el.innerHTML =
        '<div class="join-title">Join ' + name + ' 🎄</div>' +
        '<p>Workshops and hands-on cybersecurity for beginners. No experience needed.</p>' +
        (CFG.joinUrl
          ? '<a class="btn" href="' + esc(CFG.joinUrl) + '">' + esc(CFG.joinLabel || "Join the club") + '</a>'
          : '<p class="ask">Ask a ' + name + ' member at the booth how to join!</p>') +
        (CFG.socials && CFG.socials.length
          ? '<div class="socials"><span>Follow us:</span>' + CFG.socials.map(s => '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>').join("") + '</div>'
          : "");
    });
  }
  document.addEventListener("DOMContentLoaded", fillJoin);

  // ---- falling snow ----
  function startSnow(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let flakes = [];
    function resize() {
      canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    }
    addEventListener("resize", resize); resize();
    for (let i = 0; i < 60; i++) flakes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 2.5, s: 0.4 + Math.random(), d: Math.random() * 6.28 });
    (function frame() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (const f of flakes) {
        f.y += f.s; f.d += 0.02; f.x += Math.sin(f.d) * 0.5;
        if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
      }
      requestAnimationFrame(frame);
    })();
  }

  window.SEC = { ACTS, CFG, store, getJSON, setJSON, esc, shuffle, rnd, pick, Reward, startSnow };
})();
