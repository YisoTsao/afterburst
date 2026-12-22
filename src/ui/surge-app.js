/* Runs V2.1: input timing, the fixed-step loop, level flow, sound and vibration. main.js hands over while `on` is true. */
(function () {
  'use strict';
  const AB = globalThis.AB, t = AB.t, STEP = 1000 / 60, ui = AB.surgeUI, audio = AB.audio, LAG = 100;
  const NOTE = { pane: 0, kill: 0 };

  const A = AB.surgeApp = {
    on: false, mode: 'demo', S: null, run: null, bot: null, offset: 0, endT: 0, touch: false, lesson: -1, killN: 0, killT: 0,
    init(renderer) { this.R = renderer; },

    /* ---- flow ---- */
    demo() {
      this.on = true; this.mode = 'demo'; this.run = null;
      const S = this.S = AB.sim = new AB.SurgeSim('1-3', { seed: (Math.random() * 1e6) | 0, scale: this.R.scale }); S.k.invuln = 1e6; S.hurtUntil = 1e9;
      for (const p of S.win.panes) if (Math.random() < 0.45) S.turnOn(p);
      this.bot = new AB.SurgeBot(S, 0.6, 3); this.R.wipe(); this.offset = performance.now(); audio.root = 87.31; audio.boss = false;
    },
    seed() { const q = +new URLSearchParams(location.search).get('seed'); return q > 0 ? q >>> 0 : (Math.random() * 4294967295) >>> 0; },
    newRun() { this.begin(new AB.SurgeRun(this.seed())); },
    resume() {
      const r = AB.SurgeRun.saved() || new AB.SurgeRun(this.seed());
      if (!r.won) return this.begin(r);
      this.run = r; this.bot = null; this.act('draft');        // the level was won before leaving: go on from the draft
    },
    practice(i, seed, mods) { this.begin(AB.SurgeRun.practice(i, seed || this.seed(), mods)); },
    begin(run) {
      this.on = true; this.run = run; this.bot = null; this.mode = 'play'; this.R.wipe(); this.R.fx.blaze = 0; audio.start();
      this.S = AB.sim = run.start(this.R.scale); this.offset = performance.now(); this.endT = 0; this.killN = 0;
      ui.reset(); document.body.dataset.screen = 'surge-play'; document.body.classList.add('surging'); audio.root = 87.31 * [1, 1.1225, 0.9439][run.i];
      const id = run.level.id; ui.banner(t('s_l' + id), t('s_b' + id), 2.6); this.lesson = run.level.teach ? 0 : -1;
      if (run.level.teach) ui.hint(t('s_t0')); else ui.hint(t('s_h' + id), 9);
      if (this.onplay) this.onplay();
    },
    finish() {
      const out = this.run.finish(this.S); this.mode = 'result'; this.keep();
      ui.result(this.S, this.run, out);
    },
    /* The last attempt can be replayed exactly: AB.SurgeSim.replay(JSON). */
    keep() { this.record = this.S.record(); try { localStorage.setItem('afterburst.surge.replay.v1', JSON.stringify(this.record)); } catch (e) { /* no room: keep it in memory only */ } },
    act(name) {
      const r = this.run;
      if (name === 'new') this.newRun();
      else if (name === 'resume') this.resume();
      else if (name === 'again') this.practice(r.i, r.seed, r.modules);
      else if (name === 'practice') this.practice(r.i, r.levelSeed(), r.modules);
      else if (name === 'draft') { this.mode = 'draft'; document.body.classList.add('surging'); ui.draft(r); audio.seq([660, 880, 1320], 0.09, 'triangle', 0.14); }
      else if (name === 'restart') { if (r.practice) this.act('again'); else this.newRun(); }
    },
    takeModule(id) { if (this.mode !== 'draft') return; this.run.take(id); this.run.next(); audio.seq([660, 880, 1320], 0.06, 'triangle', 0.16); this.begin(this.run); },
    pause() { if (this.mode !== 'play' || this.S.state !== 'play') return false; this.S.input('cancel', this.S.now); this.mode = 'pause'; audio.hold(false); return true; },
    unpause() { this.mode = 'play'; this.offset = performance.now() - this.S.now; },

    /* ---- input: event timestamps become simulation time ---- */
    stamp(e) { const now = performance.now(), T = Math.abs(now - e.timeStamp) < 1000 ? e.timeStamp : now; return T - this.offset; },
    send(type, e) {
      const S = this.S, R = this.R, list = type === 'move' && e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const c of list.length ? list : [e]) { const [x, y] = R.toWorld(c.clientX, c.clientY); S.input(type, this.stamp(c), x, y); }
    },
    down(e) { this.touch = e.pointerType === 'touch'; this.send('down', e); },
    cancel() { if (this.S && !this.bot) this.S.input('cancel', this.S.now); },
    /* Rotation or a collapsing toolbar: new coordinates, so the stroke ends without firing and energy stays. */
    resized() {
      const R = this.R, was = [R.scale, R.cx, R.cy]; R.resize();
      if (this.S && !this.bot && (Math.abs(R.scale - was[0]) > 1e-6 || Math.abs(R.cx - was[1]) > 0.5 || Math.abs(R.cy - was[2]) > 0.5)) { this.S.input('cancel', this.S.now); this.S.input('geo', this.S.now, R.scale); return true; }
      return false;
    },

    /* ---- loop ---- */
    tick(now, dt) {
      const S0 = this.S, moving = this.mode === 'play' || this.mode === 'result' || this.mode === 'demo';
      if (moving) {
        if (now - this.offset - S0.now > LAG) this.offset = now - S0.now - LAG;       // after a stall, slow down rather than leap
        const t0 = performance.now();
        while (this.S.now + STEP <= now - this.offset + 1e-6) { if (this.bot) this.bot.step(1 / 60); this.S.step(); if (this.bot && this.S.state !== 'play') { this.demo(); break; } }
        this.R.perf.sim += (performance.now() - t0 - this.R.perf.sim) * 0.05;
        this.drain(dt);
      }
      const S = this.S;
      if (this.mode === 'play') {
        ui.update(S, dt); this.teach(S); audio.hold(S.cur.down && S.state === 'play', S.energy * 0.6);
        if (S.state !== 'play' && (this.endT += dt) > (S.state === 'won' ? 1.7 : 1.2)) this.finish();
      }
      audio.intensity = this.mode === 'play' && S.state === 'play' ? Math.min(1, 0.55 + S.win.onCount / S.win.total * 0.25 + (S.mult - 1) * 0.06) : 0.22;
      audio.tick();
      const R = this.R, wide = !R.tall, o = { demo: !!this.bot, touch: this.touch }, scr = document.body.dataset.screen;
      if (scr === 'title') Object.assign(o, wide ? { x: R.W * 0.73, y: R.H / 2 } : { y: R.H * 0.3 });
      if (this.mode === 'result') Object.assign(o, wide ? { x: Math.min(R.W * 0.34, R.W - 480 - R.box.frame / 2), y: R.H / 2, zoom: 0.92 } : { y: R.H * 0.26, zoom: Math.min(0.92, R.H * 0.48 / R.box.frame) });
      R.draw(S, moving ? dt : 0, o);
    },
    teach(S) {
      if (this.lesson < 0 || S.state !== 'play') return;
      const st = S.stats, was = this.lesson;
      if (this.lesson === 0 && st.kills >= 2) this.lesson = 1;
      else if (this.lesson === 1 && this.got >= 4) this.lesson = 2;
      else if (this.lesson === 2 && st.beams >= 1) this.lesson = 3;
      if (was === this.lesson) return;
      if (this.lesson === 1) this.got = 0;
      ui.hint(t('s_t' + this.lesson), this.lesson === 3 ? 12 : 0); if (this.lesson === 3) this.lesson = -1;
    },
    drain(dt) {
      const S = this.S, now = performance.now();
      for (const e of S.events) {
        this.R.handle(e, S); if (this.bot) continue;
        if (e.t === 'pick' && !e.env) this.got = (this.got || 0) + 1;
        if (e.t === 'kill') this.killN++;
        else if (e.t === 'ring') { ui.banner(t('s_ring'), '', 1.1); this.buzz(35); } else if (e.t === 'hurt') this.buzz(60);
        this.sound(e, S);
      }
      S.events.length = 0;
      if (this.killN && now - this.killT > AB.SURGE.fx.merge * 1000) {       // kills within 80 ms become one sound
        const n = this.killN; this.killN = 0; this.killT = now; audio.tone(audio.note(Math.min(9, S.combo % 10), 6), 0.16, 'triangle', Math.min(0.26, 0.13 + n * 0.03)); audio.noise(0.12, Math.min(0.2, 0.08 + n * 0.02), 3800, 1200, 'highpass');
      }
    },
    buzz(ms) { if (navigator.vibrate && AB.save.data.settings.vibrate !== false) navigator.vibrate(ms); },
    gate(k, ms) { const n = performance.now(); if (n - (NOTE[k] || 0) < ms) return false; NOTE[k] = n; return true; },
    sound(e, S) {
      switch (e.t) {
        case 'sweep': if (this.gate('sweep', 90)) audio.noise(0.09, 0.035 + e.hits * 0.02, 2400, 900); break;
        case 'pick': if (this.gate('pick', 45)) audio.tone(audio.note(Math.floor(S.energy / 14), 8), 0.09, 'sine', 0.07); break;
        case 'relay': if (e.beams.some((b) => b.hit)) e.beams.filter((b) => b.hit).forEach((b, i) => setTimeout(() => audio.tone(audio.note(2 + i * 2, 6), 0.22, 'triangle', 0.15), b.wait * 1000)); break;
        case 'beam': audio.noise(0.3, 0.16 + e.power * 0.24, 2600, 300); audio.tone(520, 0.35, 'sawtooth', 0.05 + e.power * 0.05, 80); break;
        case 'ring': audio.seq([0, 2, 4, 7].map((i) => audio.note(i, 4)), 0.06, 'triangle', 0.24); audio.tone(98, 0.6, 'sine', 0.4, 40); break;
        case 'full': audio.seq([audio.note(5, 6), audio.note(9, 6)], 0.07, 'sine', 0.18); break;
        case 'dash': audio.tone(294, 0.3, 'square', 0.07, 440); break;
        case 'gain': if (this.gate('gain', 80)) audio.tone(audio.note(4, 8), 0.12, 'sine', 0.06); break;
        case 'pane': case 'hurt': case 'won': case 'lost': audio.handle(e, S); break;
      }
    }
  };
})();
