/* ═══════════════════════════════════════════════════════════
   SOPHIA ♡ TEEJAY — Shared Upgrades
   Handles: particles, anniversary alert, countdown, scrollbar
   Include at end of <body> on every page
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── 1. CUSTOM SCROLLBAR (injected via CSS) ─────────────── */
  var scrollCSS = document.createElement('style');
  scrollCSS.textContent = `
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: #080808; }
    ::-webkit-scrollbar-thumb {
      background: linear-gradient(to bottom, #C9A84C, #8B6914);
      border-radius: 2px;
    }
    ::-webkit-scrollbar-thumb:hover { background: #E8C97A; }
    /* Firefox */
    * { scrollbar-width: thin; scrollbar-color: #C9A84C #080808; }
  `;
  document.head.appendChild(scrollCSS);


  /* ── 2. SPECIAL DATE ALERT ──────────────────────────────── */
  var SPECIAL_DATES = [
    { month: 11, day: 1,  type: 'anniversary', label: 'Happy Anniversary', message: 'Another year of choosing each other. Every single day has been worth it. I love you more today than yesterday — and tomorrow, even more.' },
    { month: 3,  day: 15, type: 'birthday',    label: 'Happy Birthday Sophia 🎂', message: 'Today the world got its best gift — you. I\'m the luckiest person alive to call you mine. Happy Birthday, love.' },
    { month: 7,  day: 10, type: 'birthday',    label: 'Happy Birthday Teejay 🎂', message: 'The day you were born, everything eventually led to us. Happy Birthday. You deserve every good thing.' }
    // Add more: { month: MM, day: DD, type: 'anniversary'|'birthday', label: '...', message: '...' }
  ];

  function checkSpecialDate() {
    var now   = new Date();
    var month = now.getMonth() + 1;
    var day   = now.getDate();

    var match = SPECIAL_DATES.find(function (d) {
      return d.month === month && d.day === day;
    });
    if (!match) return;

    // Don't show twice in the same session
    if (sessionStorage.getItem('alertShown_' + month + '_' + day)) return;
    sessionStorage.setItem('alertShown_' + month + '_' + day, '1');

    // Build overlay
    var overlay = document.createElement('div');
    overlay.id = 'specialAlert';
    overlay.innerHTML = `
      <div id="specialAlertInner">
        <canvas id="alertCanvas"></canvas>
        <div class="alert-icon">${match.type === 'anniversary' ? '♡' : '✦'}</div>
        <div class="alert-label">${match.label}</div>
        <div class="alert-msg">${match.message}</div>
        <button id="alertClose">Continue to our story ↗</button>
      </div>
    `;
    document.body.appendChild(overlay);

    var alertStyle = document.createElement('style');
    alertStyle.textContent = `
      #specialAlert {
        position: fixed; inset: 0; z-index: 999990;
        background: rgba(8,8,8,0.97);
        display: flex; align-items: center; justify-content: center;
        animation: alertFadeIn 1.2s ease forwards;
      }
      @keyframes alertFadeIn { from { opacity:0 } to { opacity:1 } }
      #alertCanvas {
        position: absolute; inset: 0; pointer-events: none;
        width: 100%; height: 100%;
      }
      #specialAlertInner {
        text-align: center; padding: 48px 32px;
        max-width: 520px; position: relative; z-index: 2;
      }
      .alert-icon {
        font-size: 56px; color: #C9A84C;
        animation: alertHeartbeat 1.4s ease-in-out infinite;
        margin-bottom: 24px; display: block;
      }
      @keyframes alertHeartbeat {
        0%,100% { transform: scale(1); }
        50%      { transform: scale(1.18); }
      }
      .alert-label {
        font-family: 'Cormorant Garamond', serif;
        font-size: clamp(32px, 6vw, 56px);
        font-weight: 300; font-style: italic;
        color: #F5F0E8; margin-bottom: 24px;
        line-height: 1.1;
      }
      .alert-msg {
        font-family: 'Cormorant Garamond', serif;
        font-size: clamp(15px, 2.2vw, 19px);
        font-weight: 300; line-height: 1.8;
        color: rgba(245,240,232,0.7);
        margin-bottom: 40px;
      }
      #alertClose {
        background: none;
        border: 1px solid rgba(201,168,76,0.5);
        color: #C9A84C;
        font-family: 'Tenor Sans', sans-serif;
        font-size: 10px; letter-spacing: 0.25em;
        text-transform: uppercase;
        padding: 14px 32px; cursor: pointer;
        transition: all 0.3s;
      }
      #alertClose:hover {
        background: rgba(201,168,76,0.12);
        border-color: #C9A84C;
      }
    `;
    document.head.appendChild(alertStyle);

    // Confetti / hearts canvas
    var canvas = document.getElementById('alertCanvas');
    var ctx    = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    var particles = [];
    var SYMBOLS = ['♡', '✦', '★', '·'];
    for (var i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        speed: 0.4 + Math.random() * 1.2,
        size: 10 + Math.random() * 18,
        sym: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        opacity: 0.15 + Math.random() * 0.5,
        drift: (Math.random() - 0.5) * 0.6
      });
    }

    var animating = true;
    (function animCanvas() {
      if (!animating) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(function (p) {
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = '#C9A84C';
        ctx.font = p.size + 'px serif';
        ctx.fillText(p.sym, p.x, p.y);
        p.y += p.speed;
        p.x += p.drift;
        if (p.y > canvas.height) {
          p.y = -30;
          p.x = Math.random() * canvas.width;
        }
      });
      requestAnimationFrame(animCanvas);
    })();

    document.getElementById('alertClose').addEventListener('click', function () {
      animating = false;
      overlay.style.transition = 'opacity 0.8s ease';
      overlay.style.opacity = '0';
      setTimeout(function () { overlay.remove(); }, 850);
    });
  }

  // Small delay so page loads first
  setTimeout(checkSpecialDate, 1800);


  /* ── 3. COUNTDOWN TO NEXT ANNIVERSARY ──────────────────── */
  function injectCountdown() {
    // Only inject on index.html (identified by hero-names or hero-counter)
    if (!document.getElementById('cnt-years')) return;

    var existing = document.getElementById('anniversaryCountdown');
    if (existing) return;

    var container = document.createElement('div');
    container.id = 'anniversaryCountdown';
    container.innerHTML = `
      <div class="acd-eyebrow">Next Anniversary</div>
      <div class="acd-label">November 1, 2026</div>
      <div class="acd-units">
        <div class="acd-unit"><span id="acd-d">--</span><small>Days</small></div>
        <div class="acd-sep">:</div>
        <div class="acd-unit"><span id="acd-h">--</span><small>Hours</small></div>
        <div class="acd-sep">:</div>
        <div class="acd-unit"><span id="acd-m">--</span><small>Min</small></div>
        <div class="acd-sep">:</div>
        <div class="acd-unit"><span id="acd-s">--</span><small>Sec</small></div>
      </div>
    `;

    // Insert after date-strip
    var strip = document.querySelector('.date-strip') || document.querySelector('.intro');
    if (strip && strip.parentNode) {
      strip.parentNode.insertBefore(container, strip.nextSibling);
    }

    var cdStyle = document.createElement('style');
    cdStyle.textContent = `
      #anniversaryCountdown {
        text-align: center;
        padding: 56px 20px 48px;
        border-top: 1px solid rgba(201,168,76,0.1);
        border-bottom: 1px solid rgba(201,168,76,0.1);
        margin: 0 0 0 0;
      }
      .acd-eyebrow {
        font-size: 9px; letter-spacing: 0.5em;
        text-transform: uppercase; color: rgba(201,168,76,0.55);
        margin-bottom: 10px;
        font-family: 'Tenor Sans', sans-serif;
      }
      .acd-label {
        font-family: 'Cormorant Garamond', serif;
        font-size: clamp(22px, 3.5vw, 36px);
        font-weight: 300; font-style: italic;
        color: #F5F0E8; margin-bottom: 28px;
      }
      .acd-units {
        display: flex; align-items: center;
        justify-content: center; gap: 8px;
      }
      .acd-unit {
        display: flex; flex-direction: column;
        align-items: center; min-width: 72px;
      }
      .acd-unit span {
        font-family: 'Cormorant Garamond', serif;
        font-size: clamp(36px, 6vw, 64px);
        font-weight: 300; color: #C9A84C;
        line-height: 1;
      }
      .acd-unit small {
        font-size: 8px; letter-spacing: 0.3em;
        text-transform: uppercase;
        color: rgba(245,240,232,0.35);
        margin-top: 6px;
        font-family: 'Tenor Sans', sans-serif;
      }
      .acd-sep {
        font-size: 32px; color: rgba(201,168,76,0.3);
        margin-bottom: 16px; font-family: serif;
      }
      @media (max-width: 480px) {
        .acd-unit { min-width: 54px; }
      }
    `;
    document.head.appendChild(cdStyle);

    function tickCountdown() {
      var now    = new Date();
      var anniv  = new Date(now.getFullYear(), 10, 1); // Nov 1 this year
      if (anniv <= now) anniv.setFullYear(anniv.getFullYear() + 1);

      var diff = anniv - now;
      var d    = Math.floor(diff / 86400000);
      var h    = Math.floor((diff % 86400000) / 3600000);
      var m    = Math.floor((diff % 3600000)  / 60000);
      var s    = Math.floor((diff % 60000)    / 1000);

      var pad = function(n){ return String(n).padStart(2,'0'); };
      var dEl = document.getElementById('acd-d');
      if (dEl) {
        dEl.textContent = d;
        document.getElementById('acd-h').textContent = pad(h);
        document.getElementById('acd-m').textContent = pad(m);
        document.getElementById('acd-s').textContent = pad(s);
      }
    }
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  setTimeout(injectCountdown, 100);


  /* ── 4. FLOATING HEARTS PARTICLES (index only) ──────────── */
  function injectParticles() {
    // Only on pages with a full hero
    if (!document.querySelector('.hero')) return;
    if (document.getElementById('heartCanvas')) return;

    var canvas  = document.createElement('canvas');
    canvas.id   = 'heartCanvas';
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:5;opacity:0.55;';
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var W, H, pts;

    function resize() {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    var HEARTS = ['♡', '·', '✦'];
    function spawn() {
      return {
        x:   Math.random() * W,
        y:   H + 20,
        size: 8 + Math.random() * 14,
        speed: 0.25 + Math.random() * 0.6,
        drift: (Math.random() - 0.5) * 0.35,
        opacity: 0.08 + Math.random() * 0.22,
        sym: HEARTS[Math.floor(Math.random() * HEARTS.length)],
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.008 + Math.random() * 0.012
      };
    }

    // Mobile: fewer particles
    var COUNT = window.innerWidth < 768 ? 18 : 36;
    pts = [];
    for (var i = 0; i < COUNT; i++) {
      var p = spawn();
      p.y = Math.random() * H; // start scattered
      pts.push(p);
    }

    // Mouse repel
    var mx = -999, my = -999;
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; });

    (function animate() {
      requestAnimationFrame(animate);
      ctx.clearRect(0, 0, W, H);
      pts.forEach(function (p) {
        p.wobble += p.wobbleSpeed;
        p.x += p.drift + Math.sin(p.wobble) * 0.3;
        p.y -= p.speed;

        // Gentle repel from mouse
        var dx = p.x - mx, dy = p.y - my;
        var dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 80) {
          p.x += (dx / dist) * 0.8;
          p.y += (dy / dist) * 0.8;
        }

        if (p.y < -30) {
          var fresh = spawn();
          Object.assign(p, fresh);
        }

        ctx.globalAlpha = p.opacity;
        ctx.fillStyle   = '#C9A84C';
        ctx.font        = p.size + 'px serif';
        ctx.fillText(p.sym, p.x, p.y);
      });
    })();
  }

  setTimeout(injectParticles, 200);

})();
