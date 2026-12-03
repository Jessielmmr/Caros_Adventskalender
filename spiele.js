// ============================================================
//  Mini-Spiele vor jeder Station.
//  Jedes Spiel: SPIELE[typ](feld, parameter, gewonnen) → gibt optional eine Aufräum-Funktion zurück.
//  Welche Station welches Spiel bekommt, steht ganz unten in SPIELPLAN.
// ============================================================
(function () {
  const css = `
  .g-wrap{display:flex;flex-direction:column;align-items:center;gap:14px;padding:6px 0 4px;user-select:none;-webkit-user-select:none}
  .g-status{min-height:26px;font-weight:700;color:var(--acid);text-align:center}
  .g-status.bad{color:#ff8a8a}
  .g-btn{font:inherit;font-family:var(--race);font-style:italic;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:17px;border:0;border-radius:12px;padding:12px 20px;background:var(--red);color:#0b0b0d;cursor:pointer;touch-action:manipulation}
  .g-btn.ghost{background:var(--carbon-2);color:var(--white);box-shadow:inset 0 0 0 1px var(--line)}
  .g-btn:disabled{opacity:.4;cursor:default}
  .g-btn:focus-visible,.g-opt:focus-visible,.g-card:focus-visible{outline:3px solid var(--acid);outline-offset:3px}
  .g-field{position:relative;width:min(100%,560px);height:300px;border-radius:16px;background:radial-gradient(circle at 50% 30%,#22252c,#121318);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;touch-action:manipulation}
  .g-gift{position:absolute;width:74px;height:74px;font-size:58px;line-height:74px;text-align:center;border:0;background:none;padding:0;cursor:pointer;transition:left .35s cubic-bezier(.3,1.5,.5,1),top .35s cubic-bezier(.3,1.5,.5,1),transform .2s}
  .g-gift.wiggle{animation:gwig .4s}
  @keyframes gwig{25%{transform:rotate(-14deg)}75%{transform:rotate(14deg)}}
  .g-bubble{position:absolute;padding:6px 10px;border-radius:10px;background:var(--white);color:#0b0b0d;font-weight:700;font-size:14px;white-space:nowrap;pointer-events:none;transform:translate(-50%,-100%);animation:gfade 1.3s forwards}
  @keyframes gfade{0%{opacity:0;margin-top:0}15%{opacity:1}80%{opacity:1}100%{opacity:0;margin-top:-16px}}
  .g-row{display:flex;gap:18px;justify-content:center;flex-wrap:wrap}
  .g-cups{position:relative;width:min(100%,440px);height:180px}
  .g-cup{position:absolute;bottom:20px;width:110px;height:100px;border:0;padding:0;background:none;cursor:pointer;transition:left .32s ease-in-out,transform .2s ease}
  .g-cup .shell{position:absolute;inset:0;border-radius:55px 55px 14px 14px;background:linear-gradient(160deg,#4a4e57,#15161a 70%);box-shadow:inset 0 -10px 0 #d9a441,0 8px 18px rgba(0,0,0,.5);transition:transform .3s ease;z-index:2}
  .g-cup .shell::after{content:"";position:absolute;left:18%;right:18%;top:34%;height:18%;border-radius:8px;background:#2b2f37;box-shadow:inset 0 0 0 2px #6b707b}
  .g-cup .prize{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:38px;z-index:1}
  .g-cup.lift .shell{transform:translateY(-62px)}
  .g-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:min(100%,520px)}
  .g-grid-xl{grid-template-columns:repeat(6,1fr);width:min(100%,680px);gap:8px}
  @media (max-width:560px){.g-grid-xl{grid-template-columns:repeat(4,1fr)}}
  .g-grid-6{grid-template-columns:repeat(6,1fr);width:min(100%,600px);gap:6px}
  .g-grid-6 .g-card{border-radius:9px;font-size:clamp(20px,5.4vw,34px)}
  .g-card{aspect-ratio:1;border:0;border-radius:12px;font-size:clamp(24px,6vw,40px);cursor:pointer;background:var(--carbon-2);box-shadow:inset 0 0 0 2px var(--line);color:transparent;transition:transform .25s,background .25s}
  .g-card.up{background:var(--white);color:#0b0b0d;transform:rotateY(180deg)}
  .g-card.done{background:#2b2f37;color:inherit;box-shadow:inset 0 0 0 2px var(--red);transform:rotateY(180deg);cursor:default}
  .g-card span{display:inline-block;transform:rotateY(180deg)}
  .g-lights{display:flex;gap:12px;padding:16px 18px;border-radius:16px;background:#0e0f12;box-shadow:inset 0 0 0 1px var(--line)}
  .g-light{width:44px;height:44px;border-radius:50%;background:#2a1414;box-shadow:inset 0 -4px 0 rgba(0,0,0,.4)}
  .g-light.on{background:#ff2a2a;box-shadow:0 0 18px 4px rgba(255,42,42,.7)}
  .g-big{width:min(100%,360px);height:110px;font-size:22px}
  .g-gauge{width:min(100%,320px)}
  .g-q{font-size:20px;font-weight:700;text-align:center;max-width:32ch;margin:0}
  .g-emoji{font-size:46px;letter-spacing:.1em}
  .g-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(100%,480px)}
  @media (max-width:420px){.g-opts{grid-template-columns:1fr}}
  .g-opt{font:inherit;font-weight:700;font-size:16px;border:0;border-radius:12px;padding:14px 12px;background:var(--carbon-2);color:var(--white);box-shadow:inset 0 0 0 1px var(--line);cursor:pointer}
  .g-opt.wrong{background:#4a1b1b;animation:gshake .4s}
  .g-opt.right{background:var(--red);color:#0b0b0d}
  @keyframes gshake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
  .g-slots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
  .g-slot,.g-tile{width:38px;height:46px;border-radius:8px;display:grid;place-items:center;font-family:var(--race);font-weight:800;font-size:24px}
  .g-slot{background:#0e0f12;box-shadow:inset 0 -3px 0 var(--red)}
  .g-tile{border:0;background:var(--white);color:#0b0b0d;cursor:pointer}
  .g-tile:disabled{opacity:.15;cursor:default}
  .g-dials{display:flex;gap:12px}
  .g-dial{display:flex;flex-direction:column;align-items:center;gap:6px}
  .g-dial b{width:62px;height:72px;display:grid;place-items:center;border-radius:12px;background:#0e0f12;box-shadow:inset 0 0 0 2px var(--red);font-family:var(--race);font-size:40px}
  .g-dial button{width:62px;height:38px;border:0;border-radius:10px;background:var(--carbon-2);color:var(--white);font-size:20px;cursor:pointer}
  .g-hints{margin:0;padding:0;list-style:none;max-width:40ch;color:var(--white)}
  .g-hints li{margin:4px 0}
  .g-flake{position:absolute;top:-50px;font-size:34px;border:0;background:none;padding:6px;cursor:pointer;line-height:1}
  .g-pads{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(100%,300px)}
  .g-pad{aspect-ratio:1;border:0;border-radius:18px;cursor:pointer;opacity:.45;transition:opacity .12s,transform .12s}
  .g-pad.on{opacity:1;transform:scale(1.04);box-shadow:0 0 26px 4px currentColor}
  .g-balloons{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:min(100%,420px)}
  .g-balloon{height:90px;border:0;background:none;font-size:54px;cursor:pointer;animation:gfloat 2.4s ease-in-out infinite;animation-delay:var(--dl)}
  .g-balloon:disabled{animation:none;cursor:default}
  @keyframes gfloat{50%{transform:translateY(-8px)}}
  .g-holes{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:min(100%,330px)}
  .g-hole{aspect-ratio:1.2;border:0;border-radius:50%/40%;background:radial-gradient(ellipse at 50% 70%,#050506,#22252c);font-size:44px;cursor:pointer;overflow:hidden}
  .g-hole span{display:inline-block;transform:translateY(170%);transition:transform .15s}
  .g-hole.up span{transform:none}
  .g-dice{font-size:96px;line-height:1}
  .g-dice.roll{animation:groll .5s}
  @keyframes groll{50%{transform:rotate(200deg) scale(.8)}}
  .g-scratch{position:relative;width:min(100%,420px);aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:linear-gradient(135deg,#d9a441,#f0c75e);display:grid;place-items:center;color:#0b0b0d;font-family:var(--display);font-size:clamp(26px,7vw,40px);text-align:center;touch-action:none}
  .g-scratch canvas{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}
  .g-tiles{display:grid;gap:8px;width:min(100%,300px)}
  .g-tile2{aspect-ratio:1.3;border:0;border-radius:10px;background:#2b2f37;cursor:pointer;transition:background .12s,box-shadow .12s}
  .g-tile2.on{background:var(--red);box-shadow:0 0 18px 3px rgba(217,164,65,.6)}
  .g-bulbs{display:grid;gap:10px;width:min(100%,320px)}
  .g-bulb{aspect-ratio:1;border:0;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3a3d44,#15161a);cursor:pointer;box-shadow:inset 0 -4px 0 rgba(0,0,0,.4);transition:background .15s,box-shadow .15s}
  .g-bulb.on{background:radial-gradient(circle at 40% 35%,#fff6c9,#f0c75e 45%,#d9a441);box-shadow:0 0 18px 4px rgba(240,199,94,.55)}
  .g-maze{display:grid;width:min(100%,360px);aspect-ratio:1;background:#121318;border:3px solid #d9a441;border-radius:6px;touch-action:none}
  .g-maze.bump{animation:gshake .25s}
  .g-cell{border:0 solid #d9a441;display:grid;place-items:center;font-size:clamp(14px,4vw,22px);line-height:1}
  .g-cell.me{background:rgba(217,164,65,.18)}
  .g-arrows{display:grid;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,48px);gap:6px}
  .g-arrow{border:0;border-radius:10px;background:var(--carbon-2);color:var(--white);font-size:20px;box-shadow:inset 0 0 0 1px var(--line);cursor:pointer;touch-action:manipulation}
  .a-u{grid-column:2;grid-row:1}.a-l{grid-column:1;grid-row:2}.a-d{grid-column:2;grid-row:2}.a-r{grid-column:3;grid-row:2}
  .g-lives{font-size:18px;letter-spacing:2px}
  .g-keys{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;width:min(100%,420px)}
  .g-key{height:40px;border:0;border-radius:8px;background:var(--carbon-2);color:var(--white);font-weight:800;font-size:16px;box-shadow:inset 0 0 0 1px var(--line);cursor:pointer}
  .g-key.hit{background:var(--red);color:#0b0b0d;opacity:1}
  .g-key.miss{opacity:.25}
  .g-slide{display:grid;gap:6px;width:min(100%,300px);padding:6px;border-radius:12px;background:#0e0f12;box-shadow:inset 0 0 0 1px var(--line)}
  .g-piece{aspect-ratio:1;border:0;border-radius:10px;background:linear-gradient(160deg,#4a4e57,#1b1d22);color:var(--white);font-family:var(--race);font-style:italic;font-weight:800;font-size:clamp(26px,8vw,40px);box-shadow:inset 0 -5px 0 #d9a441;cursor:pointer}
  .g-piece.gap{background:none;box-shadow:none;cursor:default}
  .g-road{position:relative;width:min(100%,300px);height:360px;border-radius:14px;overflow:hidden;touch-action:manipulation;
    background:linear-gradient(90deg,transparent calc(33.3% - 2px),rgba(255,255,255,.25) calc(33.3% - 2px) calc(33.3% + 2px),transparent calc(33.3% + 2px) calc(66.6% - 2px),rgba(255,255,255,.25) calc(66.6% - 2px) calc(66.6% + 2px),transparent calc(66.6% + 2px)),#24262c;box-shadow:inset 0 0 0 4px #d9a441}
  .g-bike{position:absolute;bottom:40px;width:44px;font-size:36px;text-align:center;transition:left .12s ease;transform:rotate(-90deg)}
  .g-obs{position:absolute;top:-50px;width:44px;font-size:32px;text-align:center}
  .g-watch{font-family:var(--race);font-style:italic;font-weight:800;font-size:clamp(56px,16vw,88px);line-height:1;padding:10px 26px;border-radius:16px;background:#0e0f12;box-shadow:inset 0 0 0 2px var(--red);font-variant-numeric:tabular-nums}
  .g-watch.blind{color:var(--muted)}
  .g-stack{position:relative;width:min(100%,320px);height:300px;border-radius:14px;background:radial-gradient(circle at 50% 20%,#22252c,#121318);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden}
  .g-block{position:absolute;height:30px;border-radius:6px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),inset 0 0 0 2px rgba(0,0,0,.25)}
  .g-block::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:6px;margin-left:-3px;background:rgba(227,18,43,.75)}
  .g-odd{display:grid;gap:3px;width:min(100%,400px)}
  .g-oddc{aspect-ratio:1;border:0;border-radius:6px;background:var(--carbon-2);font-size:clamp(13px,3.6vw,24px);cursor:pointer;padding:0;line-height:1}
  .g-oddc.hit{background:var(--red)}
  .g-oddc.miss{animation:gshake .35s;background:#4a1b1b}
  .g-pill{padding:6px 12px;border-radius:999px;background:var(--carbon-2);font-weight:700;box-shadow:inset 0 0 0 1px var(--line)}
  .g-hunt{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:min(100%,380px)}
  .g-num{aspect-ratio:1;border:0;border-radius:12px;background:#2b2f37;color:var(--white);font-family:var(--race);font-weight:800;cursor:pointer}
  .g-num.done{background:var(--red);color:#0b0b0d;opacity:.45}
  .g-num.miss{animation:gshake .3s}
  .g-ttt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:min(100%,280px)}
  .g-tc{aspect-ratio:1;border:0;border-radius:12px;background:#2b2f37;color:var(--white);font-family:var(--race);font-weight:800;font-size:44px;cursor:pointer}
  .g-tc.x{color:var(--red)} .g-tc.o{color:#c9ccd3}
  .g-prog{width:min(100%,300px);height:8px;border-radius:4px;background:#2b2f37;overflow:hidden}
  .g-prog i{display:block;height:100%;width:0;background:var(--red)}
  @media (max-width:480px){.g-slot,.g-tile{width:30px;height:40px;font-size:20px}.g-slots{gap:4px}}
  @media (prefers-reduced-motion:reduce){.g-balloon{animation:none}}
  `;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // Texte im Kalender ohne Emojis
  const clean = t => String(t).replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D\u2728\u2753\u2754]/gu, "").replace(/\s{2,}/g, " ").trim();
  function frame(el){ const w = h("div", "g-wrap"); el.appendChild(w); const s = h("p", "g-status"); s.setAttribute("aria-live", "polite"); return { w, status: (t, bad) => { s.textContent = clean(t); s.className = "g-status" + (bad ? " bad" : ""); }, s }; }

  const SPIELE = {};

  // ---------- 1. Flüchtendes Geschenk ----------
  SPIELE.geschenk = function (el, p, win) {
    const { w, status, s } = frame(el);
    const field = h("div", "g-field"); w.appendChild(field); w.appendChild(s);
    const icons = p.icons || ["🎁", "🎁", "🎁"];
    const sprueche = p.sprueche || ["Nö", "Nuh uh", "Schade", "Nööö"];
    let si = 0;
    let fleeLeft = p.flucht || 5, alive = true;
    status("Wähl ein Geschenk!");
    const gifts = icons.map((ic, i) => {
      const g = h("button", "g-gift", ic); g.type = "button"; g.setAttribute("aria-label", "Geschenk " + (i + 1));
      field.appendChild(g); return g;
    });
    const place = (g) => {
      const W = field.clientWidth - 74, H = field.clientHeight - 74;
      g.style.left = rnd(Math.max(1, W)) + "px"; g.style.top = rnd(Math.max(1, H)) + "px";
    };
    requestAnimationFrame(() => gifts.forEach((g, i) => { g.style.left = (field.clientWidth * (i + 1) / (gifts.length + 1) - 37) + "px"; g.style.top = (field.clientHeight / 2 - 37) + "px"; }));
    const bubble = (g, t) => { const b = h("div", "g-bubble", clean(t)); b.style.left = (g.offsetLeft + 37) + "px"; b.style.top = (g.offsetTop) + "px"; field.appendChild(b); setTimeout(() => b.remove(), 1300); };
    gifts.forEach(g => g.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (!alive) return;
      if (fleeLeft > 0) {
        fleeLeft--;
        bubble(g, sprueche[si++ % sprueche.length]);
        g.classList.remove("wiggle"); void g.offsetWidth; g.classList.add("wiggle");
        place(g);
        if (p.alleFliehen) gifts.forEach(o => { if (o !== g) place(o); });
        if (!p.nurStarttext) status(fleeLeft > 2 ? "Wähl ein Geschenk!" : fleeLeft > 0 ? "Gleich hast du es …" : "Okay, okay. Jetzt bleibt es stehen.");
      } else {
        alive = false; g.textContent = "✨"; bubble(g, p.offen || "Ja ok");
        if (!p.nurStarttext) status("Erwischt!"); setTimeout(win, 900);
      }
    }));
    return () => { alive = false; };
  };

  // ---------- 2. Hütchenspiel mit Helmen ----------
  SPIELE.huetchen = function (el, p, win) {
    const { w, status, s } = frame(el);
    const area = h("div", "g-cups"); w.appendChild(area); w.appendChild(s);
    const startBtn = h("button", "g-btn", "Mischen"); startBtn.type = "button"; w.appendChild(startBtn);
    const n = p.anzahl || 3, cw = n > 3 ? 86 : 110;
    const slotX = i => `calc(${(i + .5) * 100 / n}% - ${cw / 2}px)`;
    let pos = [...Array(n).keys()], prizeCup = rnd(n), phase = "show", alive = true;
    const cups = pos.map(i => {
      const c = h("button", "g-cup"); c.type = "button"; c.setAttribute("aria-label", "Helm " + (i + 1));
      c.style.width = cw + "px"; c.style.height = (cw * .9) + "px";
      c.appendChild(h("span", "prize", i === prizeCup ? "🔑" : ""));
      c.appendChild(h("span", "shell"));
      c.style.left = slotX(i); area.appendChild(c); return c;
    });
    status("Merk dir, wo der Schlüssel liegt.");
    cups[prizeCup].classList.add("lift");
    const run = async () => {
      startBtn.disabled = true; phase = "mix"; status("");
      cups.forEach(c => c.classList.remove("lift"));
      await wait(600);
      const swaps = p.tausche || 7, speed = p.tempo || 420;
      cups.forEach(c => c.style.transitionDuration = (speed * .85) + "ms");
      let last = -1;
      for (let k = 0; k < swaps && alive; k++) {
        // meistens den Helm mit dem Schlüssel mitbewegen, damit man wirklich folgen muss
        let a = rnd(3) ? pos[prizeCup] : rnd(n), b = rnd(n);
        while (b === a) b = rnd(n);
        const key = a * 10 + b; if (key === last && n > 2) { k--; continue; } last = key;
        const ca = pos.indexOf(a), cb = pos.indexOf(b);
        pos[ca] = b; pos[cb] = a;
        // ein Helm fährt vorne, einer hinten vorbei
        cups[ca].style.transform = "translateY(14px) scale(1.04)"; cups[cb].style.transform = "translateY(-14px) scale(.96)";
        cups[ca].style.zIndex = 3; cups[cb].style.zIndex = 1;
        cups[ca].style.left = slotX(b); cups[cb].style.left = slotX(a);
        await wait(speed);
        cups[ca].style.transform = cups[cb].style.transform = "";
      }
      phase = "pick"; status("Unter welchem Helm ist der Schlüssel?");
    };
    startBtn.addEventListener("click", run);
    cups.forEach((c, i) => c.addEventListener("click", async () => {
      if (phase !== "pick") return;
      phase = "wait";
      c.classList.add("lift");
      if (i === prizeCup) { status("Gefunden!"); setTimeout(win, 1000); }
      else {
        status("Leer! Nochmal.", true);
        await wait(700); cups[prizeCup].classList.add("lift");
        await wait(1100);
        startBtn.disabled = false; startBtn.textContent = "Nochmal mischen";
        status("Merk dir, wo der Schlüssel liegt.");
        cups.forEach(x => x !== cups[prizeCup] && x.classList.remove("lift"));
      }
    }));
    return () => { alive = false; };
  };

  // ---------- 3. Memory ----------
  SPIELE.memory = function (el, p, win) {
    const { w, status, s } = frame(el);
    const sym = (p.symbole || ["🏍️", "🎄", "⭐", "🎁", "🍪", "⛄"]).slice(0, p.paare || 6);
    const cards = shuffle(sym.concat(sym));
    const grid = h("div", "g-grid" + (cards.length >= 36 ? " g-grid-6" : cards.length > 16 ? " g-grid-xl" : ""));
    w.appendChild(grid); w.appendChild(s);
    let open = [], lock = false, found = 0, tries = 0;
    status("Finde alle Paare.");
    cards.forEach((c, i) => {
      const b = h("button", "g-card"); b.type = "button"; b.setAttribute("aria-label", "Karte " + (i + 1));
      const sp = h("span", null, c); b.appendChild(sp);
      b.addEventListener("click", () => {
        if (lock || b.classList.contains("up") || b.classList.contains("done")) return;
        b.classList.add("up"); open.push(b);
        if (open.length === 2) {
          tries++; lock = true;
          const [a, bb] = open;
          if (a.textContent === bb.textContent) {
            setTimeout(() => { a.classList.replace("up", "done"); bb.classList.replace("up", "done"); open = []; lock = false; found++;
              status(found === sym.length ? "Alle Paare gefunden!" : `${found} von ${sym.length} Paaren`);
              if (found === sym.length) setTimeout(win, 800); }, 350);
          } else setTimeout(() => { a.classList.remove("up"); bb.classList.remove("up"); open = []; lock = false; }, 850);
        }
      });
      grid.appendChild(b);
    });
  };

  // ---------- 4. Startampel ----------
  SPIELE.ampel = function (el, p, win) {
    const { w, status, s } = frame(el);
    const lights = h("div", "g-lights"); const L = [0, 1, 2, 3, 4].map(() => { const x = h("span", "g-light"); lights.appendChild(x); return x; });
    w.appendChild(lights);
    const btn = h("button", "g-btn g-big", "Bereit?"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    let state = "idle", t0 = 0, timers = [];
    status("Tippe, sobald alle Lichter ausgehen. Nicht vorher!");
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    btn.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (state === "idle") {
        state = "lights"; btn.textContent = "GO!"; status("");
        L.forEach((l, i) => timers.push(setTimeout(() => l.classList.add("on"), 700 * (i + 1))));
        timers.push(setTimeout(() => { L.forEach(l => l.classList.remove("on")); state = "go"; t0 = performance.now(); }, 700 * 5 + 800 + rnd(1800)));
      } else if (state === "lights") {
        clear(); L.forEach(l => l.classList.remove("on")); state = "idle"; btn.textContent = "Nochmal";
        status(p.fruehText || "Frühstart! Nochmal.", true);
      } else if (state === "go") {
        const ms = Math.round(performance.now() - t0);
        if (p.maxMs && ms > p.maxMs) { state = "idle"; btn.textContent = "Nochmal"; status(p.langsamText || "Zu langsam!", true); return; }
        state = "done";
        status(`Reaktionszeit: ${ms} ms`); btn.disabled = true; setTimeout(win, 1300);
      }
    });
    return clear;
  };

  // ---------- 5. Gas geben ----------
  SPIELE.gas = function (el, p, win) {
    const { w, status, s } = frame(el);
    w.insertAdjacentHTML("beforeend", `<svg class="g-gauge" viewBox="0 0 200 120" aria-hidden="true">
      <path d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="#2b2f37" stroke-width="16" stroke-linecap="round"/>
      <path id="gArc" d="M20 110 A80 80 0 0 1 180 110" fill="none" stroke="#d9a441" stroke-width="16" stroke-linecap="round" stroke-dasharray="0 999"/>
      <path d="M160 58 A80 80 0 0 1 180 110" fill="none" stroke="#ff2a2a" stroke-width="4"/>
      <text x="100" y="100" text-anchor="middle" fill="#f4f4f6" font-size="26" font-family="Russo One, sans-serif" id="gRpm">0</text></svg>`);
    const arc = w.querySelector("#gArc"), rpm = w.querySelector("#gRpm"), LEN = Math.PI * 80;
    const btn = h("button", "g-btn g-big", "GAS!"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    let v = 0, done = false, raf;
    const goal = .9, push = p.schub || .055, decay = p.abfall || .0032;
    status(p.text || "Tippe so schnell du kannst, bis die Nadel im roten Bereich ist.");
    const loop = () => {
      if (done) return;
      v = Math.max(0, v - decay);
      arc.setAttribute("stroke-dasharray", (LEN * v) + " 999");
      rpm.textContent = Math.round(v * 14000);
      if (v >= goal) { done = true; arc.setAttribute("stroke", "#ff2a2a"); status("Drehzahlbegrenzer!"); btn.disabled = true; setTimeout(win, 1000); return; }
      raf = requestAnimationFrame(loop);
    };
    btn.addEventListener("pointerdown", e => { e.preventDefault(); v = Math.min(1, v + push); });
    raf = requestAnimationFrame(loop);
    return () => { done = true; cancelAnimationFrame(raf); };
  };

  // ---------- 6. Rätsel / Quiz (auch Emoji-Quiz) ----------
  SPIELE.raetsel = function (el, p, win) {
    const { w, status, s } = frame(el);
    if (p.emoji) w.appendChild(h("div", "g-emoji", p.emoji));
    w.appendChild(h("p", "g-q", clean(p.frage)));
    const opts = h("div", "g-opts"); w.appendChild(opts); w.appendChild(s);
    shuffle(p.antworten.map((a, i) => ({ a, ok: i === 0 }))).forEach(o => {
      const b = h("button", "g-opt", clean(o.a)); b.type = "button";
      b.addEventListener("click", () => {
        if (o.ok) { b.classList.add("right"); status(p.loesungstext || "Richtig!"); opts.querySelectorAll("button").forEach(x => x.disabled = true); setTimeout(win, 1100); }
        else { b.classList.remove("wrong"); void b.offsetWidth; b.classList.add("wrong"); status("Nicht ganz. Nochmal!", true); }
      });
      opts.appendChild(b);
    });
  };

  // ---------- 7. Wortsalat ----------
  SPIELE.wortsalat = function (el, p, win) {
    const { w, status, s } = frame(el);
    const word = p.wort.toUpperCase();
    if (p.hinweis) w.appendChild(h("p", "g-q", clean(p.hinweis)));
    const slots = h("div", "g-slots"), tiles = h("div", "g-slots");
    const S = [...word].map(() => { const x = h("span", "g-slot"); slots.appendChild(x); return x; });
    w.appendChild(slots); w.appendChild(tiles);
    const back = h("button", "g-btn ghost", "⌫ Zurück"); back.type = "button"; w.appendChild(back); w.appendChild(s);
    let letters = [...word]; do { letters = shuffle(letters); } while (letters.join("") === word && word.length > 1);
    const typed = [];
    status("Tippe die Buchstaben in der richtigen Reihenfolge.");
    const T = letters.map(ch => { const b = h("button", "g-tile", ch); b.type = "button";
      b.addEventListener("click", () => {
        if (typed.length >= word.length) return;
        typed.push(b); b.disabled = true; S[typed.length - 1].textContent = ch;
        if (typed.length === word.length) {
          if (typed.map(x => x.textContent).join("") === word) { status("Richtig: " + word + "!"); back.disabled = true; setTimeout(win, 1100); }
          else { status("Noch nicht ganz. Ändere es mit „Zurück“.", true); }
        }
      }); tiles.appendChild(b); return b; });
    back.addEventListener("click", () => { const b = typed.pop(); if (!b) return; b.disabled = false; S[typed.length].textContent = ""; status("Tippe die Buchstaben in der richtigen Reihenfolge."); });
  };

  // ---------- 8. Zahlenschloss ----------
  SPIELE.schloss = function (el, p, win) {
    const { w, status, s } = frame(el);
    w.appendChild(h("p", "g-q", "Knack das Zahlenschloss"));
    const ul = h("ul", "g-hints"); p.hinweise.forEach(t => ul.appendChild(h("li", null, clean(t)))); w.appendChild(ul);
    const dials = h("div", "g-dials"); w.appendChild(dials);
    const vals = p.code.split("").map(() => 0);
    const B = vals.map((_, i) => {
      const d = h("div", "g-dial"); const up = h("button", null, "▲"), dn = h("button", null, "▼"), b = h("b", null, "0");
      up.type = dn.type = "button"; up.setAttribute("aria-label", "Ziffer " + (i + 1) + " hoch"); dn.setAttribute("aria-label", "Ziffer " + (i + 1) + " runter");
      up.onclick = () => { vals[i] = (vals[i] + 1) % 10; b.textContent = vals[i]; };
      dn.onclick = () => { vals[i] = (vals[i] + 9) % 10; b.textContent = vals[i]; };
      d.append(up, b, dn); dials.appendChild(d); return b; });
    const ok = h("button", "g-btn", "Öffnen"); ok.type = "button"; w.appendChild(ok); w.appendChild(s);
    ok.addEventListener("click", () => {
      if (vals.join("") === p.code) { status("Klick! Offen"); ok.disabled = true; setTimeout(win, 1000); }
      else { status("Falscher Code. Nochmal!", true); }
    });
  };

  // ---------- 9. Schneeflocken fangen ----------
  SPIELE.schnee = function (el, p, win) {
    const { w, status, s } = frame(el);
    const field = h("div", "g-field"); w.appendChild(field); w.appendChild(s);
    const goal = p.ziel || 12; let got = 0, alive = true, timer;
    status(`Fang ${goal} Schneeflocken! 0 / ${goal}`);
    const spawn = () => {
      if (!alive) return;
      const f = h("button", "g-flake", p.icon || "❄️"); f.type = "button"; f.setAttribute("aria-label", "Schneeflocke");
      f.style.left = rnd(Math.max(1, field.clientWidth - 50)) + "px";
      const dur = (p.fallzeit || 2600) + rnd(p.fallzeit ? p.fallzeit * .6 : 1800);
      field.appendChild(f);
      const anim = f.animate([{ transform: "translateY(0) rotate(0)" }, { transform: `translateY(${field.clientHeight + 80}px) rotate(${rnd(2) ? 180 : -180}deg)` }], { duration: dur, easing: "linear" });
      anim.onfinish = () => f.remove();
      f.addEventListener("pointerdown", e => {
        e.preventDefault(); if (!alive) return;
        got++; anim.cancel(); f.remove();
        status(`Fang ${goal} Schneeflocken! ${got} / ${goal}`);
        if (got >= goal) { alive = false; status("Genug Schnee für einen Schneemann!"); setTimeout(win, 1000); }
      });
      timer = setTimeout(spawn, (p.abstand || 420) + rnd(p.abstand ? p.abstand : 380));
    };
    spawn();
    return () => { alive = false; clearTimeout(timer); };
  };

  // ---------- 10. Farben merken (Simon) ----------
  SPIELE.simon = function (el, p, win) {
    const { w, status, s } = frame(el);
    const cols = ["#ff3b3b", "#d9a441", "#4aa3ff", "#5bd17a"];
    const pads = h("div", "g-pads"); w.appendChild(pads);
    const P = cols.map((c, i) => { const b = h("button", "g-pad"); b.type = "button"; b.style.background = c; b.style.color = c; b.setAttribute("aria-label", ["Rot", "Gold", "Blau", "Grün"][i]); pads.appendChild(b); return b; });
    const btn = h("button", "g-btn", "Start"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    const len = p.laenge || 4; const seq = Array.from({ length: len }, () => rnd(4));
    let input = [], phase = "idle", alive = true;
    status(`Merk dir die Reihenfolge der ${len} Farben.`);
    const flash = async (i, ms) => { P[i].classList.add("on"); await wait(ms); P[i].classList.remove("on"); await wait(160); };
    const play = async () => { phase = "show"; btn.disabled = true; input = []; status("Gut aufpassen …"); await wait(500);
      for (const i of seq) { if (!alive) return; await flash(i, p.tempo || 520); }
      phase = "input"; status("Jetzt du!"); };
    btn.addEventListener("click", play);
    P.forEach((b, i) => b.addEventListener("click", async () => {
      if (phase !== "input") return;
      flash(i, 180);
      input.push(i);
      if (seq[input.length - 1] !== i) { phase = "idle"; status("Falsche Farbe. Schau nochmal hin!", true); btn.disabled = false; btn.textContent = "Nochmal zeigen"; return; }
      if (input.length === seq.length) { phase = "done"; status("Perfekt gemerkt!"); setTimeout(win, 1000); }
    }));
    return () => { alive = false; };
  };

  // ---------- 11. Ballons platzen lassen ----------
  SPIELE.ballons = function (el, p, win) {
    const { w, status, s } = frame(el);
    const n = p.anzahl || 8, keyAt = 3 + rnd(Math.max(1, n - 4)); let popped = 0;
    const g = h("div", "g-balloons"); w.appendChild(g); w.appendChild(s);
    status(p.text || "In einem Ballon steckt der Schlüssel. Lass sie platzen!");
    const colors = ["🎈", "🎈", "🎈", "🎈"];
    for (let i = 0; i < n; i++) {
      const b = h("button", "g-balloon", colors[i % 4]); b.type = "button"; b.style.setProperty("--dl", (i * .3) + "s");
      b.style.filter = `hue-rotate(${i * 45}deg)`; b.setAttribute("aria-label", "Ballon " + (i + 1));
      b.addEventListener("click", () => {
        popped++; b.disabled = true; b.style.filter = "none";
        if (popped === keyAt) { b.textContent = "🔑"; status("Da ist der Schlüssel!"); g.querySelectorAll("button").forEach(x => x.disabled = true); setTimeout(win, 1000); }
        else { b.textContent = "💥"; setTimeout(() => { b.textContent = ""; }, 300); if (!p.text) status(["Leer!", "Nix drin.", "Weiter!", "Nur Luft."][rnd(4)]); }
      });
      g.appendChild(b);
    }
  };

  // ---------- 12. Schere, Stein, Papier ----------
  SPIELE.ssp = function (el, p, win) {
    const { w, status, s } = frame(el);
    const names = ["Schere", "Stein", "Papier"], ic = ["✌️", "✊", "✋"];
    const show = h("div", "g-emoji", "🎅 ❔  vs  ❔ 🙂"); w.appendChild(show);
    const row = h("div", "g-row"); w.appendChild(row); w.appendChild(s);
    const need = p.siege || 2; let wins = 0, busy = false;
    status(`Schlag den Weihnachtsmann ${need}× bei Schere, Stein, Papier.`);
    ic.forEach((x, i) => { const b = h("button", "g-opt", names[i]); b.type = "button";
      b.addEventListener("click", async () => {
        if (busy) return; busy = true;
        show.textContent = "🎅 ✊  vs  ✊ 🙂"; await wait(300); show.textContent = "🎅 ✊  vs  ✊ 🙂"; await wait(300);
        const c = rnd(3); show.textContent = `🎅 ${ic[c]}  vs  ${ic[i]} 🙂`;
        const r = (i - c + 3) % 3; // 1 = gewonnen
        if (r === 1) { wins++; status(wins >= need ? "Gewonnen!" : `Punkt für dich! (${wins}/${need})`); if (wins >= need) { setTimeout(win, 1000); return; } }
        else if (r === 0) status(`Unentschieden. (${wins}/${need})`);
        else status(`Punkt für den Weihnachtsmann. (${wins}/${need})`, true);
        busy = false;
      }); row.appendChild(b); });
  };

  // ---------- 13. Weihnachtsmann hauen ----------
  SPIELE.maulwurf = function (el, p, win) {
    const { w, status, s } = frame(el);
    const g = h("div", "g-holes"); w.appendChild(g); w.appendChild(s);
    const goal = p.ziel || 8; let hits = 0, alive = true, timer, cur = -1;
    const holes = Array.from({ length: 9 }, (_, i) => { const b = h("button", "g-hole"); b.type = "button"; b.setAttribute("aria-label", "Loch " + (i + 1)); b.appendChild(h("span", null, p.icon || "🎅")); g.appendChild(b); return b; });
    status(`Tippe den Weihnachtsmann ${goal}×, wenn er auftaucht. 0 / ${goal}`);
    const next = () => { if (!alive) return; if (cur >= 0) holes[cur].classList.remove("up"); let n; do { n = rnd(9); } while (n === cur); cur = n; holes[cur].classList.add("up"); timer = setTimeout(next, p.tempo || 950); };
    holes.forEach((b, i) => b.addEventListener("pointerdown", e => { e.preventDefault();
      if (!alive) return;
      if (i !== cur || !b.classList.contains("up")) {
        if (p.danebenReset && hits > 0) { hits = 0; status(p.danebenText || `Daneben! Zurück auf 0. 0 / ${goal}`, true); }
        return;
      }
      hits++; b.classList.remove("up"); status(`Tippe den Weihnachtsmann ${goal}×, wenn er auftaucht. ${hits} / ${goal}`);
      if (hits >= goal) { alive = false; clearTimeout(timer); status("Erwischt!"); setTimeout(win, 900); }
      else { clearTimeout(timer); timer = setTimeout(next, 250); } }));
    next();
    return () => { alive = false; clearTimeout(timer); };
  };

  // ---------- 14. Würfeln ----------
  SPIELE.wuerfel = function (el, p, win) {
    const { w, status, s } = frame(el);
    const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    const d = h("div", "g-dice", "⚅"); w.appendChild(d);
    const btn = h("button", "g-btn", "Würfeln"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    let tries = 0;
    status("Würfel eine 6!");
    btn.addEventListener("click", async () => {
      btn.disabled = true; tries++;
      d.classList.remove("roll"); void d.offsetWidth; d.classList.add("roll");
      for (let i = 0; i < 6; i++) { d.textContent = faces[rnd(6)]; await wait(80); }
      const v = tries >= (p.spaetestens || 4) ? 5 : rnd(6);
      d.textContent = faces[v];
      if (v === 5) { status("Eine 6!"); setTimeout(win, 1000); }
      else { status(`${v + 1}. Nochmal!`, true); btn.disabled = false; }
    });
  };

  // ---------- 15. Rubbellos ----------
  SPIELE.rubbeln = function (el, p, win) {
    const { w, status, s } = frame(el);
    const box = h("div", "g-scratch", clean(p.text || "Frohe Weihnachten!")); w.appendChild(box); w.appendChild(s);
    const cv = h("canvas"); box.appendChild(cv);
    status("Rubbel das Feld frei!");
    let ctx, done = false, down = false;
    requestAnimationFrame(() => {
      const r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      cv.width = r.width * dpr; cv.height = r.height * dpr; ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
      const g = ctx.createLinearGradient(0, 0, r.width, r.height); g.addColorStop(0, "#5a5f69"); g.addColorStop(1, "#1b1d22");
      ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
      ctx.fillStyle = "#c9ccd3"; ctx.font = "700 20px Barlow, sans-serif"; ctx.textAlign = "center"; ctx.fillText("Hier rubbeln", r.width / 2, r.height / 2);
      ctx.globalCompositeOperation = "destination-out"; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 38;
    });
    let last = null, count = 0;
    const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const check = () => {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, tot = 0;
      for (let i = 3; i < d.length; i += 64) { tot++; if (d[i] < 40) clear++; }
      if (clear / tot > .55 && !done) { done = true; cv.style.transition = "opacity .6s"; cv.style.opacity = 0; status("Freigerubbelt!"); setTimeout(win, 1300); }
    };
    cv.addEventListener("pointerdown", e => { down = true; last = pt(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (!down || !ctx || done) return; const p2 = pt(e); ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(...p2); ctx.stroke(); last = p2; if (++count % 8 === 0) check(); });
    const up = () => { down = false; if (ctx) check(); };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  };

  // ---------- 16. Muster merken (Runden mit wachsendem Feld) ----------
  SPIELE.muster = function (el, p, win) {
    const { w, status, s } = frame(el);
    const info = h("p", "g-q"); w.appendChild(info);
    const grid = h("div", "g-tiles"); w.appendChild(grid);
    const btn = h("button", "g-btn", "Start"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    const runden = p.runden || 5, cols = p.spalten || 3;
    let runde = 1, seq = [], input = [], phase = "idle", alive = true, tiles = [];
    const build = () => {
      grid.innerHTML = ""; const rows = runde + 1;
      grid.style.gridTemplateColumns = `repeat(${cols},1fr)`;
      tiles = Array.from({ length: rows * cols }, (_, i) => { const t = h("button", "g-tile2"); t.type = "button"; t.setAttribute("aria-label", "Feld " + (i + 1)); t.addEventListener("click", () => tap(i)); grid.appendChild(t); return t; });
      const len = runde + 2; seq = [];
      while (seq.length < len) { const x = rnd(tiles.length); if (x !== seq[seq.length - 1]) seq.push(x); }
      info.textContent = `Runde ${runde} von ${runden}`;
    };
    const flash = async (i, ms) => { tiles[i].classList.add("on"); await wait(ms); tiles[i].classList.remove("on"); await wait(150); };
    const play = async () => { phase = "show"; btn.disabled = true; input = []; status(""); await wait(500);
      for (const i of seq) { if (!alive) return; await flash(i, p.tempo || 480); }
      phase = "input"; status(`Tippe die ${seq.length} Felder in der gleichen Reihenfolge.`); };
    const tap = async (i) => {
      if (phase !== "input") return;
      tiles[i].classList.add("on"); setTimeout(() => tiles[i] && tiles[i].classList.remove("on"), 180);
      input.push(i);
      if (seq[input.length - 1] !== i) { phase = "idle"; status("Falsches Feld. Die Runde startet nochmal.", true); btn.disabled = false; btn.textContent = "Nochmal zeigen"; return; }
      if (input.length === seq.length) {
        phase = "idle";
        if (runde >= runden) { status("Alle Runden geschafft!"); setTimeout(win, 1000); return; }
        status("Richtig! Nächste Runde wird größer …"); runde++;
        await wait(900); if (!alive) return; build(); play();
      }
    };
    build(); status(`Merk dir, welche Felder aufleuchten. ${runden} Runden.`);
    btn.addEventListener("click", play);
    return () => { alive = false; };
  };

  // ---------- 17. Lichterkette (Lights Out) ----------
  SPIELE.lichter = function (el, p, win) {
    const { w, status, s } = frame(el);
    const n = p.groesse || 4;
    const grid = h("div", "g-bulbs"); grid.style.gridTemplateColumns = `repeat(${n},1fr)`; w.appendChild(grid);
    const btn = h("button", "g-btn ghost", "Neu mischen"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    let on = [], done = false, moves = 0;
    const B = Array.from({ length: n * n }, (_, i) => { const b = h("button", "g-bulb"); b.type = "button"; b.setAttribute("aria-label", "Lampe " + (i + 1)); b.addEventListener("click", () => press(i, true)); grid.appendChild(b); return b; });
    const toggle = i => { const r = Math.floor(i / n), c = i % n; [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < n && cc >= 0 && cc < n) on[rr * n + cc] = !on[rr * n + cc]; }); };
    const draw = () => B.forEach((b, i) => b.classList.toggle("on", on[i]));
    const press = (i, user) => {
      if (done) return; toggle(i); draw();
      if (user) { moves++; if (on.every(Boolean)) { done = true; if (!p.text) status(`Alles leuchtet! (${moves} Züge)`); setTimeout(win, 1100); } else if (!p.text) status(`Züge: ${moves}`); }
    };
    const mix = () => { on = Array(n * n).fill(true); let k = 0; const set = new Set(); while (set.size < (p.mischen || 5)) set.add(rnd(n * n)); set.forEach(i => toggle(i)); if (on.every(Boolean)) return mix(); moves = 0; draw(); status(p.text || "Tippe eine Lampe: sie und ihre Nachbarn wechseln. Bring alle zum Leuchten!"); };
    btn.addEventListener("click", () => { if (!done) mix(); });
    mix();
  };

  // ---------- 18. Motorrad-Labyrinth ----------
  SPIELE.labyrinth = function (el, p, win) {
    const { w, status, s } = frame(el);
    const n = p.groesse || 9;
    // Labyrinth erzeugen (Tiefensuche)
    const walls = Array.from({ length: n * n }, () => ({ t: 1, r: 1, b: 1, l: 1 })), seen = new Set([0]), stack = [0];
    while (stack.length) {
      const c = stack[stack.length - 1], r = Math.floor(c / n), k = c % n;
      const nb = [[-1, 0, "t", "b"], [0, 1, "r", "l"], [1, 0, "b", "t"], [0, -1, "l", "r"]].map(([dr, dc, a, o]) => [r + dr, k + dc, a, o]).filter(([rr, cc]) => rr >= 0 && rr < n && cc >= 0 && cc < n && !seen.has(rr * n + cc));
      if (!nb.length) { stack.pop(); continue; }
      const [rr, cc, a, o] = nb[rnd(nb.length)], x = rr * n + cc;
      walls[c][a] = 0; walls[x][o] = 0; seen.add(x); stack.push(x);
    }
    const maze = h("div", "g-maze"); maze.style.gridTemplateColumns = `repeat(${n},1fr)`; w.appendChild(maze);
    const cells = walls.map((wl, i) => { const d = h("div", "g-cell"); d.style.borderTopWidth = wl.t ? "3px" : "0"; d.style.borderRightWidth = wl.r ? "3px" : "0"; d.style.borderBottomWidth = wl.b ? "3px" : "0"; d.style.borderLeftWidth = wl.l ? "3px" : "0"; maze.appendChild(d); return d; });
    let pos = 0, done = false, goal = n * n - 1, moved = false;
    const draw = () => { cells.forEach(c => { c.textContent = ""; c.classList.remove("me"); }); cells[goal].textContent = "🏁"; cells[pos].textContent = "🏍️"; cells[pos].classList.add("me"); };
    const move = (dir) => {
      if (done) return;
      const r = Math.floor(pos / n), c = pos % n, wl = walls[pos];
      let np = pos;
      if (dir === "u" && !wl.t) np = pos - n; if (dir === "d" && !wl.b) np = pos + n;
      if (dir === "l" && !wl.l) np = pos - 1; if (dir === "r" && !wl.r) np = pos + 1;
      if (np === pos) { maze.classList.remove("bump"); void maze.offsetWidth; maze.classList.add("bump"); return; }
      pos = np; draw();
      if (pos === goal) {
        if (p.umzug && !moved) {
          moved = true;
          // Ziel an die am weitesten entfernte Stelle verlegen
          const dist = new Map([[pos, 0]]), q = [pos];
          while (q.length) { const c = q.shift(), wl2 = walls[c]; [[!wl2.t, c - n], [!wl2.b, c + n], [!wl2.l, c - 1], [!wl2.r, c + 1]].forEach(([ok, x]) => { if (ok && !dist.has(x)) { dist.set(x, dist.get(c) + 1); q.push(x); } }); }
          let far = 0; dist.forEach((d, c) => { if (d > (dist.get(far) || 0) && c !== 0) far = c; });
          goal = far; draw(); maze.classList.remove("bump"); void maze.offsetWidth; maze.classList.add("bump");
          status("Ätsch, das Ziel ist umgezogen. Nochmal!", true);
          return;
        }
        done = true; status("Jetzt aber wirklich im Ziel!"); setTimeout(win, 1000);
      }
    };
    const pad = h("div", "g-arrows");
    [["u", "▲", "Hoch"], ["l", "◀", "Links"], ["d", "▼", "Runter"], ["r", "▶", "Rechts"]].forEach(([d, t, l]) => { const b = h("button", "g-arrow a-" + d, t); b.type = "button"; b.setAttribute("aria-label", l); b.addEventListener("pointerdown", e => { e.preventDefault(); move(d); }); pad.appendChild(b); });
    w.appendChild(pad); w.appendChild(s);
    const key = e => { const m = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r" }[e.key]; if (m) { e.preventDefault(); move(m); } };
    document.addEventListener("keydown", key);
    let sx, sy;
    maze.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    maze.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u")); });
    draw(); status("Fahr mit dem Motorrad ins Ziel. Pfeile, Wischen oder Tastatur.");
    return () => document.removeEventListener("keydown", key);
  };

  // ---------- 19. Galgenmännchen ----------
  SPIELE.galgen = function (el, p, win) {
    const { w, status, s } = frame(el);
    const word = p.wort.toUpperCase(), maxF = p.fehler || 7;
    if (p.hinweis) w.appendChild(h("p", "g-q", p.hinweis));
    const slots = h("div", "g-slots"); w.appendChild(slots);
    const lives = h("div", "g-lives"); w.appendChild(lives);
    const kb = h("div", "g-keys"); w.appendChild(kb); w.appendChild(s);
    let guessed = new Set(), wrong = 0, done = false;
    const draw = () => {
      slots.innerHTML = ""; [...word].forEach(ch => slots.appendChild(h("span", "g-slot", guessed.has(ch) || ch === " " ? ch : "")));
      lives.textContent = `Fehler: ${wrong} / ${maxF}`;
    };
    const reset = () => { guessed = new Set(); wrong = 0; done = false; kb.querySelectorAll("button").forEach(b => { b.disabled = false; b.className = "g-key"; }); draw(); status(`Rate das Wort. Du hast ${maxF} Fehlversuche.`); };
    "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ".split("").forEach(ch => {
      const b = h("button", "g-key", ch); b.type = "button";
      b.addEventListener("click", () => {
        if (done) return; b.disabled = true; guessed.add(ch);
        if (word.includes(ch)) { b.classList.add("hit"); } else { b.classList.add("miss"); wrong++; }
        draw();
        if ([...word].every(c => c === " " || guessed.has(c))) { done = true; status("Richtig: " + word + "!"); setTimeout(win, 1200); }
        else if (wrong >= maxF) { done = true; status("Keine Herzen mehr. Gleich geht's nochmal los!", true); setTimeout(reset, 1800); }
      });
      kb.appendChild(b);
    });
    reset();
  };

  // ---------- 20. Schiebepuzzle ----------
  SPIELE.schiebe = function (el, p, win) {
    const { w, status, s } = frame(el);
    const n = p.groesse || 3, N = n * n;
    const board = h("div", "g-slide"); board.style.gridTemplateColumns = `repeat(${n},1fr)`; w.appendChild(board); w.appendChild(s);
    let t = [...Array(N).keys()].map(i => (i + 1) % N); // 1..N-1, 0 = Lücke
    const nbrs = i => { const r = Math.floor(i / n), c = i % n, o = []; if (r > 0) o.push(i - n); if (r < n - 1) o.push(i + n); if (c > 0) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
    let prev = -1;
    for (let k = 0; k < (p.mischen || 60); k++) { const z = t.indexOf(0), opts = nbrs(z).filter(x => x !== prev); const m = opts[rnd(opts.length)]; [t[z], t[m]] = [t[m], t[z]]; prev = z; }
    if (t.every((v, i) => v === (i + 1) % N)) { const z = t.indexOf(0), m = nbrs(z)[0]; [t[z], t[m]] = [t[m], t[z]]; }
    let moves = 0, done = false;
    const draw = () => { board.innerHTML = ""; t.forEach((v, i) => { const b = h("button", "g-piece" + (v ? "" : " gap"), v ? String(v) : ""); b.type = "button"; if (v) b.setAttribute("aria-label", "Feld " + v); b.addEventListener("click", () => slide(i)); board.appendChild(b); }); };
    const slide = i => { if (done) return; const z = t.indexOf(0); if (!nbrs(z).includes(i)) return; [t[z], t[i]] = [t[i], t[z]]; moves++; draw();
      if (t.every((v, k) => v === (k + 1) % N)) { done = true; status(`Geschafft in ${moves} Zügen!`); setTimeout(win, 1100); } else status(`Züge: ${moves}`); };
    draw(); status("Schieb die Zahlen in die richtige Reihenfolge: 1 bis " + (N - 1) + ".");
  };

  // ---------- 21. Ausweich-Rennen ----------
  SPIELE.rennen = function (el, p, win) {
    const { w, status, s } = frame(el);
    const field = h("div", "g-road"); w.appendChild(field);
    const bar = h("div", "g-prog"); const fill = h("i"); bar.appendChild(fill); w.appendChild(bar);
    const ctr = h("div", "g-row"); const L = h("button", "g-btn ghost", "◀"), R = h("button", "g-btn ghost", "▶"), go = h("button", "g-btn", "Start");
    [L, R, go].forEach(b => b.type = "button"); L.setAttribute("aria-label", "Links"); R.setAttribute("aria-label", "Rechts");
    ctr.append(L, go, R); w.appendChild(ctr); w.appendChild(s);
    const bike = h("div", "g-bike", "🏍️"); field.appendChild(bike);
    const goal = (p.sekunden || 20) * 1000;
    let lane = 1, obs = [], t0 = 0, last = 0, raf, running = false, spawnAt = 0;
    const laneX = l => `calc(${(l + .5) * 100 / 3}% - 22px)`;
    const setLane = l => { lane = Math.max(0, Math.min(2, l)); bike.style.left = laneX(lane); };
    setLane(1);
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const crash = () => { stop(); bike.textContent = "💥"; status("Crash! Nochmal.", true); go.disabled = false; go.textContent = "Nochmal"; };
    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(50, now - last); last = now;
      const el2 = now - t0, H = field.clientHeight;
      fill.style.width = Math.min(100, el2 / goal * 100) + "%";
      const speed = (p.tempo || .28) * (1 + el2 / goal * .9);
      if (now > spawnAt) {
        const free = rnd(3); // eine Spur bleibt immer frei
        [0, 1, 2].filter(l => l !== free && Math.random() < .55).slice(0, 2).forEach(l => {
          const o = h("div", "g-obs", ["🚧", "🛢️", "⛄", "🎄"][rnd(4)]); o.style.left = laneX(l); field.appendChild(o); obs.push({ el: o, l, y: -50 });
        });
        spawnAt = now + Math.max(420, 900 - el2 / goal * 400);
      }
      obs = obs.filter(o => { o.y += speed * dt; o.el.style.top = o.y + "px"; if (o.y > H) { o.el.remove(); return false; } return true; });
      const by = H - 70;
      if (obs.some(o => o.l === lane && o.y > by - 36 && o.y < by + 40)) return crash();
      if (el2 >= goal) { stop(); status("Ziel erreicht ohne Crash!"); setTimeout(win, 1000); return; }
      raf = requestAnimationFrame(loop);
    };
    const start = () => { obs.forEach(o => o.el.remove()); obs = []; bike.textContent = "🏍️"; setLane(1); go.disabled = true; status(`Weich ${goal / 1000} Sekunden lang aus!`); running = true; t0 = last = performance.now(); spawnAt = t0 + 600; raf = requestAnimationFrame(loop); };
    go.addEventListener("click", start);
    L.addEventListener("pointerdown", e => { e.preventDefault(); setLane(lane - 1); });
    R.addEventListener("pointerdown", e => { e.preventDefault(); setLane(lane + 1); });
    field.addEventListener("pointerdown", e => { const r = field.getBoundingClientRect(); setLane(e.clientX - r.left < r.width / 2 ? lane - 1 : lane + 1); });
    const key = e => { if (e.key === "ArrowLeft") { e.preventDefault(); setLane(lane - 1); } if (e.key === "ArrowRight") { e.preventDefault(); setLane(lane + 1); } };
    document.addEventListener("keydown", key);
    status("Tippe links oder rechts auf die Straße, um die Spur zu wechseln.");
    return () => { stop(); document.removeEventListener("keydown", key); };
  };

  // ---------- 22. Stoppuhr ----------
  SPIELE.stoppuhr = function (el, p, win) {
    const { w, status, s } = frame(el);
    const ziel = p.ziel || 6, tol = p.toleranz || .3, blind = p.blindAb || 2;
    w.appendChild(h("p", "g-q", `Stopp die Uhr bei genau ${ziel},00 Sekunden!`));
    const disp = h("div", "g-watch", "0,00"); w.appendChild(disp);
    const btn = h("button", "g-btn g-big", "Start"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    let t0 = 0, raf, running = false, done = false;
    const fmt = x => x.toFixed(2).replace(".", ",");
    status(`Nach ${blind} Sekunden wird die Anzeige ausgeblendet. Erlaubt: ± ${fmt(tol)} s`);
    const tick = () => { if (!running) return; const t = (performance.now() - t0) / 1000; disp.textContent = t < blind ? fmt(t) : "?,??"; disp.classList.toggle("blind", t >= blind); raf = requestAnimationFrame(tick); };
    btn.addEventListener("pointerdown", e => {
      e.preventDefault(); if (done) return;
      if (!running) { running = true; t0 = performance.now(); btn.textContent = "Stopp!"; status(""); raf = requestAnimationFrame(tick); return; }
      running = false; cancelAnimationFrame(raf);
      const t = (performance.now() - t0) / 1000, diff = t - ziel;
      disp.textContent = fmt(t); disp.classList.remove("blind");
      if (Math.abs(diff) <= tol) { done = true; btn.disabled = true; status(`${fmt(t)} s – Treffer! ⏱️`); setTimeout(win, 1300); }
      else { btn.textContent = "Nochmal"; status(diff < 0 ? `${fmt(t)} s – zu früh! Nochmal.` : `${fmt(t)} s – zu spät! Nochmal.`, true); }
    });
    return () => { running = false; cancelAnimationFrame(raf); };
  };

  // ---------- 23. Geschenke stapeln ----------
  SPIELE.stapeln = function (el, p, win) {
    const { w, status, s } = frame(el);
    const field = h("div", "g-stack"); w.appendChild(field);
    const btn = h("button", "g-btn g-big", "Start"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    const goal = p.ziel || 8, BH = 30;
    let blocks = [], cur = null, dir = 1, raf, running = false, width = 0, last = 0;
    const W = () => field.clientWidth;
    const colors = ["#d9a441", "#c9ccd3", "#5b606c", "#f0c75e"];
    const add = (x, wd, i) => { const b = h("div", "g-block"); b.style.width = wd + "px"; b.style.left = x + "px"; b.style.bottom = (i * BH) + "px"; b.style.background = colors[i % 4]; field.appendChild(b); return { el: b, x, w: wd }; };
    const reset = () => { field.innerHTML = ""; blocks = []; width = Math.round(W() * (p.breite || .5)); blocks.push(add((W() - width) / 2, width, 0)); spawn(); };
    const spawn = () => { const i = blocks.length; cur = add(0, blocks[i - 1].w, i); cur.x = 0; dir = 1; };
    const loop = (now) => { if (!running) return; const dt = Math.min(40, now - last); last = now;
      const sp = (p.tempo || .22) * (1 + blocks.length * (p.steigerung || .08));
      cur.x += dir * sp * dt; if (cur.x + cur.w > W()) { cur.x = W() - cur.w; dir = -1; } if (cur.x < 0) { cur.x = 0; dir = 1; }
      cur.el.style.left = cur.x + "px"; raf = requestAnimationFrame(loop); };
    const drop = () => {
      const below = blocks[blocks.length - 1];
      const l = Math.max(cur.x, below.x), r = Math.min(cur.x + cur.w, below.x + below.w);
      if (r - l < 6) { running = false; cancelAnimationFrame(raf); cur.el.style.opacity = .3; status(p.failText || "Daneben, der Turm ist umgefallen. Nochmal!", true); btn.textContent = "Nochmal"; return; }
      cur.x = l; cur.w = r - l; cur.el.style.left = l + "px"; cur.el.style.width = cur.w + "px";
      blocks.push(cur);
      const n = blocks.length - 1;
      status(`Geschenke gestapelt: ${n} / ${goal}`);
      if (n >= goal) { running = false; cancelAnimationFrame(raf); btn.disabled = true; status("Was für ein Turm!"); setTimeout(win, 1100); return; }
      spawn();
    };
    btn.addEventListener("pointerdown", e => { e.preventDefault();
      if (!running) { reset(); running = true; btn.textContent = "Fallen lassen"; status(`Geschenke gestapelt: 0 / ${goal}`); last = performance.now(); raf = requestAnimationFrame(loop); return; }
      drop(); });
    status(`Stapel ${goal} Geschenke übereinander. Tippe, um das Geschenk fallen zu lassen.`);
    return () => { running = false; cancelAnimationFrame(raf); };
  };

  // ---------- 24. Finde das Andere ----------
  SPIELE.anders = function (el, p, win) {
    const { w, status, s } = frame(el);
    const info = h("p", "g-q"); w.appendChild(info);
    const grid = h("div", "g-odd"); w.appendChild(grid); w.appendChild(s);
    const paare = p.paare || [["🎄", "🌲"], ["⛄", "☃️"], ["🎁", "📦"], ["⭐", "🌟"], ["🔔", "🔕"]];
    const groessen = p.groessen || [4, 5, 6, 7, 8];
    let runde = 0, busy = false, timer, deadline = 0;
    const zeit = p.zeit || 0;
    const tick = () => { if (!zeit || busy) return; const left = Math.ceil((deadline - performance.now()) / 1000);
      if (left <= 0) { busy = true; status("Zu langsam! Neues Feld …", true); setTimeout(() => { busy = false; build(); }, 900); return; }
      info.textContent = `Runde ${runde + 1} von ${groessen.length} · noch ${left} s`; timer = setTimeout(tick, 200); };
    const build = () => {
      const n = groessen[runde], [a, b] = paare[runde % paare.length], odd = rnd(n * n);
      grid.innerHTML = ""; grid.style.gridTemplateColumns = `repeat(${n},1fr)`;
      info.textContent = `Runde ${runde + 1} von ${groessen.length}`;
      clearTimeout(timer); if (zeit) { deadline = performance.now() + zeit * 1000; tick(); }
      for (let i = 0; i < n * n; i++) { const c = h("button", "g-oddc", i === odd ? b : a); c.type = "button"; c.setAttribute("aria-label", "Feld " + (i + 1));
        c.addEventListener("click", () => { if (busy) return;
          if (i === odd) { busy = true; clearTimeout(timer); c.classList.add("hit"); runde++;
            if (runde >= groessen.length) { status("Adleraugen!"); setTimeout(win, 1000); }
            else { status("Gefunden! Nächste Runde wird größer."); setTimeout(() => { busy = false; build(); }, 700); } }
          else { c.classList.remove("miss"); void c.offsetWidth; c.classList.add("miss"); status("Das ist es nicht.", true); } });
        grid.appendChild(c); }
    };
    status(zeit ? `Ein Symbol sieht anders aus. Finde es – du hast pro Runde ${zeit} Sekunden.` : "Ein Symbol sieht anders aus als alle anderen. Finde es!");
    build();
    return () => clearTimeout(timer);
  };

  // ---------- 25. Zahlenjagd ----------
  SPIELE.zahlenjagd = function (el, p, win) {
    const { w, status, s } = frame(el);
    const N = p.bis || 20, limit = p.sekunden || 30;
    const top = h("div", "g-row"); const next = h("span", "g-pill"), time = h("span", "g-pill"); top.append(next, time); w.appendChild(top);
    const grid = h("div", "g-hunt"); w.appendChild(grid);
    const btn = h("button", "g-btn", "Start"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    let want = 1, t0 = 0, timer, running = false;
    const fill = () => { grid.innerHTML = ""; shuffle([...Array(N).keys()].map(i => i + 1)).forEach(v => { const b = h("button", "g-num", String(v)); b.type = "button";
      b.style.transform = `rotate(${rnd(30) - 15}deg)`; b.style.fontSize = (18 + rnd(14)) + "px";
      b.addEventListener("pointerdown", e => { e.preventDefault(); if (!running) return;
        if (v === want) { b.classList.add("done"); want++; next.textContent = want <= N ? `Nächste: ${want}` : "Fertig";
          if (want > N) { running = false; clearInterval(timer); status(`Geschafft in ${((performance.now() - t0) / 1000).toFixed(1).replace(".", ",")} Sekunden!`); setTimeout(win, 1100); } }
        else { b.classList.remove("miss"); void b.offsetWidth; b.classList.add("miss"); } });
      grid.appendChild(b); }); };
    const start = () => { fill(); want = 1; running = true; t0 = performance.now(); btn.disabled = true; next.textContent = "Nächste: 1"; status("");
      clearInterval(timer); timer = setInterval(() => { const left = limit - (performance.now() - t0) / 1000; time.textContent = `Zeit: ${Math.max(0, Math.ceil(left))} s`;
        if (left <= 0 && running) { running = false; clearInterval(timer); status("Zeit abgelaufen. Nochmal!", true); btn.disabled = false; btn.textContent = "Nochmal"; } }, 100); };
    fill(); next.textContent = "Nächste: 1"; time.textContent = `Zeit: ${limit} s`;
    status(`Tippe die Zahlen von 1 bis ${N} der Reihe nach an. Du hast ${limit} Sekunden.`);
    btn.addEventListener("click", start);
    return () => { running = false; clearInterval(timer); };
  };

  // ---------- 26. Tic-Tac-Toe gegen den Weihnachtsmann ----------
  SPIELE.tictactoe = function (el, p, win) {
    const { w, status, s } = frame(el);
    const grid = h("div", "g-ttt"); w.appendChild(grid);
    const btn = h("button", "g-btn ghost", "Neue Runde"); btn.type = "button"; w.appendChild(btn); w.appendChild(s);
    const L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    let b = Array(9).fill(""), busy = false, over = false;
    const C = Array.from({ length: 9 }, (_, i) => { const c = h("button", "g-tc"); c.type = "button"; c.setAttribute("aria-label", "Feld " + (i + 1)); c.addEventListener("click", () => play(i)); grid.appendChild(c); return c; });
    const winner = bb => { for (const [x, y, z] of L) if (bb[x] && bb[x] === bb[y] && bb[x] === bb[z]) return bb[x]; return bb.every(Boolean) ? "=" : null; };
    const draw = () => C.forEach((c, i) => { c.textContent = b[i]; c.className = "g-tc" + (b[i] === "X" ? " x" : b[i] === "O" ? " o" : ""); });
    const ai = () => { // gewinnt, wenn möglich; blockt meistens; sonst Mitte/Ecken/zufällig
      const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      const tryLine = m => free.find(i => { const t = b.slice(); t[i] = m; return winner(t) === m; });
      let m = tryLine("O"); if (m !== undefined) return m;
      m = tryLine("X"); if (m !== undefined && Math.random() < (p.blocken || .7)) return m;
      if (!b[4] && Math.random() < .6) return 4;
      return free[rnd(free.length)];
    };
    const end = r => { over = true;
      if (r === "X") { status("Du hast den Weihnachtsmann geschlagen!"); setTimeout(win, 1100); }
      else { status(r === "O" ? "Der Weihnachtsmann gewinnt. Neue Runde!" : "Unentschieden. Neue Runde!", true); btn.disabled = false; } };
    const play = i => { if (busy || over || b[i]) return; b[i] = "X"; draw(); let r = winner(b); if (r) return end(r);
      busy = true; setTimeout(() => { b[ai()] = "O"; draw(); busy = false; const r2 = winner(b); if (r2) end(r2); }, 450); };
    const reset = () => { b = Array(9).fill(""); over = false; busy = false; draw(); status("Du bist X. Gewinne einmal gegen den Weihnachtsmann!"); };
    btn.addEventListener("click", reset); reset();
  };

  // ============================================================
  //  SPIELPLAN: welche Station welches Spiel bekommt (hier änderbar)
  // ============================================================
  const SPIELPLAN = {
    1:  { typ: "geschenk", titel: "Such dir ein Geschenk aus", flucht: 4, sprueche: ["Nö", "Nuh uh", "Schade", "Nööö"], offen: "Ja ok", nurStarttext: true },
    2:  { typ: "lichter", titel: "Lichterkette", groesse: 4, mischen: 5, text: "Bring alle zum Leuchten" },
    3:  { typ: "memory", titel: "Memory (6 × 6)", paare: 18, symbole: ["🏍️", "🎄", "⭐", "🎁", "🍪", "⛄", "🔔", "🦌", "🕯️", "❄️", "🧦", "🍫", "☕", "🎅", "🧤", "🌟", "🍬", "🛷"] },
    4:  { typ: "ampel", titel: "Startampel", fruehText: "Nicht so ungeduldig bro", langsamText: "Frührente?", maxMs: 600 },
    5:  { typ: "wortsalat", titel: "Wortsalat", wort: "EISLAUFEN" },
    6:  { typ: "stoppuhr", titel: "Nikolaus-Stoppuhr", ziel: 6, toleranz: .3, blindAb: 2 },
    7:  { typ: "huetchen", titel: "Hütchenspiel", tausche: 14, tempo: 300 },
    8:  { typ: "gas", titel: "Gas geben", schub: .09, abfall: .0018, text: "Zu den Minecraftzeiten" },
    9:  { typ: "stapeln", titel: "Geschenke stapeln", ziel: 8, tempo: .42, breite: .3, steigerung: .12, failText: "Noob." },
    10: { typ: "ballons", titel: "Ballons", anzahl: 8, text: "Lass es platzen" },
    11: { typ: "muster", titel: "Muster merken", runden: 5, spalten: 3 },
    12: { typ: "anders", titel: "Finde das Andere", groessen: [6, 7, 8, 9, 10], zeit: 8, paare: [["🕐", "🕑"], ["🌗", "🌓"], ["😀", "😃"], ["🔒", "🔓"], ["🎅", "🎅🏻"]] },
    13: { typ: "schnee", titel: "Schneeflocken fangen", ziel: 20, fallzeit: 1700, abstand: 260 },
    14: { typ: "zahlenjagd", titel: "Zahlenjagd", bis: 20, sekunden: 15 },
    15: { typ: "ssp", titel: "Schere, Stein, Papier", siege: 2 },
    16: { typ: "maulwurf", titel: "Weihnachtsmann-Jagd", ziel: 8, tempo: 620, danebenReset: true, danebenText: "Geh mal lieber wieder auf Aimlabs" },
    17: { typ: "tictactoe", titel: "Tic-Tac-Toe gegen den Weihnachtsmann", blocken: .7 },
    18: { typ: "huetchen", titel: "Hütchenspiel", anzahl: 4, tausche: 24, tempo: 210 },
    19: { typ: "labyrinth", titel: "Motorrad-Labyrinth", groesse: 9, umzug: true },
    20: { typ: "galgen", titel: "Galgenmännchen", wort: "GLÜHWEIN", hinweis: "Gibt's auf jedem Weihnachtsmarkt.", fehler: 7 },
    21: { typ: "schiebe", titel: "Schiebepuzzle", groesse: 3, mischen: 80 },
    22: { typ: "rennen", titel: "Ausweich-Rennen", sekunden: 20 },
    23: { typ: "geschenk", titel: "Such dir ein Geschenk aus", flucht: 7, alleFliehen: true, icons: ["🎁", "🎁", "🎁", "🎁"] },
    24: { typ: "rubbeln", titel: "Rubbellos", text: "Frohe Weihnachten!" }
  };

  window.SPIELE = SPIELE;
  window.SPIELPLAN = SPIELPLAN;
})();
