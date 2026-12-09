/* ============================================================
   w-common.js — what this lab's animations share.

   CircLearn.stepper(opts)  the controls every step animation uses, the Plants Lab's pollen-tube
                            pattern: each step PLAYS, then HOLDS on its last frame until the reader
                            presses "Next step" (a continuous run was faster than an EAL reader can
                            read — Daniel, Sept 2026); "Play all" runs straight through for revision;
                            with Reduce motion nothing moves and nothing is lost (Daniel, 9 Nov 2026: "Nothing
                            should disappear"): each press shows that step's ONE still, holding every part and name
                            the step shows while it moves, and Play all shows the stills in turn, each for its band.
       opts.steps   [{ t, h, p, tag? }]   start time (s), heading, one short paragraph
       opts.end     the last moment (s)
       opts.render  render(t) — must be a pure function of t, so any moment can be drawn on demand; with Reduce
                    motion render(t, { step, from, to }): the still of that step, which a widget may give the names that
                    came and went between from and to
       opts.stills  optional, with Reduce motion: each step's still time (an array, or a function of the step), a
                    moment at which every part and name of the step shows; else where the step stops
       opts.rate    optional: a function returning how fast time runs (1 normal, 2 twice as fast)
       opts.motion  optional: for each step, the part of its time during which its picture moves (1 = all of it), from
                    the widget's MOTION list (written and checked by tools/motion.mjs). A single step stops 0.1 s after
                    its picture's last change, its band full, and Next step comes at once: in some steps the drawing
                    stood still for up to 3 s before the step stopped (Daniel, 6 Nov 2026, the Inheritance Lab: "allow
                    you to read things, but they don't make you wait there for ages"; 8 Nov 2026: "Yes, do it here").
       opts.steps[i].p  a string, or the step's words in parts marked by level, [[lv, text], …] (stepWords, below)
       returns { bar, list, now, legend (the key to the step levels, or null), side (the key above the list: mount it
                 where the list goes), paint(t), seek(t), stop(), isStill(), compact(on), end, motion, stopOf(i) }
       Play all plays each step's whole span, the still part too (there is no Play-all skip in this lab), so each
       band of the step bar is exactly its step's Play-all time; a single step stops with its band full (the
       Inheritance Lab's rule, 8 Nov 2026: "make sure that the size of the band indicates the time that it's there";
       "It should be completely to the end … and then I press next step"), and in Play all the band stays full
       through the still part. tools/bands.mjs proves it, through bar.__sp (these controls, kept on the bar for it).
       compact(true): the steps become small chips, and the step's words stand in a panel right under
       them, for a widget whose drawing stands in the plate's column (Daniel, 26 Sep: "make the different
       stages smaller, and more compacted ... you can still click them. But you see the text on the right")

   CircLearn.labels(opts)   labels in two margins, each joined to its part by ONE ruled level line that ends
                            on the part (Daniel: "never ever cross the labelling lines"; one level line per
                            label, 25 Sep and 18 Oct 2026). A crowded name moves to another point on its
                            own part (an item's `alts`); a name that finds no free row is left out, never
                            bent: names beyond 0610 first (`opt`, or the classes is-ext / is-beyond).
   CircLearn.pinLabels(o)   the same labels on a phone: numbered discs on ruled leaders; and
   CircLearn.pinBand(...)   the numbered words, in a band above the drawing.
   CircLearn.placeRows(...) the placing itself, for a widget that draws its own labels (w-bodyflow.js).
   CircLearn.thump(kind)    a heart sound, made in the browser: 'lub' or 'dub'. No recording needed.
   ============================================================ */
(function (global) {
  'use strict';
  var L = global.CircLearn;
  var h = L.h, esc = L.esc;

  function clamp01(k) { return k < 0 ? 0 : k > 1 ? 1 : k; }
  function still() { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  /* A step's words: **word** is an exam keyword, in bold (Daniel, 27 Sep: "bolden the keywords required for any
     IGCSE explanations"); the rest is marked as every sentence in the lab is (syllabus underlines, glossary). */
  function stepText(t) {
    return String(t).split(/\*\*([^*]+)\*\*/).map(function (seg, i) { return i % 2 ? '<b class="sp__kw">' + esc(seg) + '</b>' : L.mk(seg); }).join('');
  }
  /* A step's words in parts, each marked with its level (the Immunity Lab's, 8 Nov 2026; Daniel: "make sure that in the
     step message that you show, exactly what is IGCSE and what is IB and what is beyond … It needs to be very, very
     clear"): p is a string, or [[lv, text], …] with lv 'ig' (in the 0610 syllabus: learn it), 'ib' (not in the 0610
     syllabus; in IB Biology), 'ibhl' (the same, IB Higher Level only) or 'bey' (in neither syllabus) */
  var LV = { ig: 'IGCSE', ib: 'IB', ibhl: 'IB HL', bey: 'Beyond' };
  function stepWords(p) {
    if (!Array.isArray(p)) return stepText(p);
    return p.map(function (q) { return '<span class="sp__lv sp__lv--' + q[0] + '"><b class="sp__lvt">' + LV[q[0]] + '</b> ' + stepText(q[1]) + '</span>'; }).join('');
  }
  /* the same words as plain text, for a caption or a label: each part after its level's name */
  function stepPlain(p) {
    if (!Array.isArray(p)) return String(p).replace(/\*\*/g, '').replace(/_/g, '');
    return p.map(function (q) { return LV[q[0]] + ': ' + String(q[1]).replace(/\*\*/g, '').replace(/_/g, ''); }).join(' ');
  }
  function stepper(opts) {
    var STEPS = opts.steps, END = opts.end, render = opts.render;
    var bar = h('div', 'sp__bar');
    var play = h('button', 'sp__play'); play.type = 'button';
    var all = h('button', 'sp__all', '<span class="sp__ico" aria-hidden="true">▶▶</span> Play all'); all.type = 'button';
    var prog = h('div', 'sp__prog'); prog.setAttribute('aria-hidden', 'true');
    function stepEnd(i) { return i + 1 < STEPS.length ? STEPS[i + 1].t : END; }
    /* Play all stays on a step until its words can be read, in an animation with no reading times of its own (no opts.flow)
       (Daniel, 2 Dec 2026, of the step animations: "it goes too fast, and there's a lot to read"; then "Do the same in the other
       labs"): IGCSE lines at 120 words a minute, IB and beyond lines at 240 while the IB-and-beyond switch shows them
       (html.no-extras hides them). The picture holds its last frame meanwhile; a single step still stops where its motion stops */
    function wordsOf(x) { return String(x).replace(/<[^>]*>/g, ' ').replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length; }
    function readOf(st) {
      if (!st || st.p == null) return 0;
      if (!Array.isArray(st.p)) return .5 * wordsOf(st.p);
      var extra = !document.documentElement.classList.contains('no-extras');
      return st.p.reduce(function (a, q) { return a + (q[0] === 'ig' ? .5 * wordsOf(q[1]) : extra ? .25 * wordsOf(q[1]) : 0); }, 0);
    }
    function holdOf(i) { return opts.flow ? 0 : Math.max(0, readOf(STEPS[i]) - (stepEnd(i) - STEPS[i].t)); }
    STEPS.forEach(function (st, i) {
      var sg = h('span', 'sp__seg', '<i></i>');
      sg.style.flexGrow = Math.max(.5, stepEnd(i) - st.t + holdOf(i)).toFixed(2);
      sg.addEventListener('click', function () { goStep(i); });
      prog.appendChild(sg);
    });
    var count = h('span', 'sp__count');
    bar.appendChild(play); bar.appendChild(all); bar.appendChild(prog); bar.appendChild(count);

    var list = h('ol', 'sp__steps');
    /* a step with no IGCSE line says so on its button, in its level's colour, before it is opened */
    function onlyLv(st) { return Array.isArray(st.p) && !st.p.some(function (q) { return q[0] === 'ig'; }) ? st.p[0][0] : null; }
    STEPS.forEach(function (st, i) {
      var li = h('li', 'sp__step'), ol = onlyLv(st);
      if (ol) li.classList.add('sp__step--' + ol);
      var b = h('button', 'sp__stepb', '<span class="sp__num">' + (i + 1) + '</span><span class="sp__txt"><b>' + esc(st.h) + '</b>' +
        (ol ? ' <span class="sp__only sp__lv--' + ol + '">' + LV[ol] + ' only</span>' : '') +
        (st.tag ? ' <span class="sp__tag">' + esc(st.tag) + '</span>' : '') + '<span class="sp__p">' + stepWords(st.p) + '</span></span>');
      b.type = 'button';
      b.addEventListener('click', function () { goStep(i); });
      li.appendChild(b); list.appendChild(li);
    });
    var now = h('p', 'sp__now'); now.setAttribute('aria-live', 'polite');
    /* steps in level-marked parts: the key to the marks this animation uses, once, above the steps; the widget mounts
       `side` (the key, then the list) where it would mount the list */
    var used = {}; STEPS.forEach(function (st) { if (Array.isArray(st.p)) st.p.forEach(function (q) { used[q[0] === 'ibhl' ? 'ib' : q[0]] = 1; }); });
    var hl = STEPS.some(function (st) { return Array.isArray(st.p) && st.p.some(function (q) { return q[0] === 'ibhl'; }); });
    var legend = Object.keys(used).length ? h('p', 'sp__legend',
      (used.ig ? '<span class="sp__lv sp__lv--ig"><b class="sp__lvt">IGCSE</b> in the 0610 syllabus: learn these lines</span>' : '') +
      (used.ib ? '<span class="sp__lv sp__lv--ib"><b class="sp__lvt">IB</b> not in the 0610 syllabus; in IB Biology' + (hl ? ' (IB HL: Higher Level only)' : '') + '</span>' : '') +
      (used.bey ? '<span class="sp__lv sp__lv--bey"><b class="sp__lvt">Beyond</b> in neither syllabus</span>' : '')) : null;
    var side = h('div', 'sp__side');
    if (legend) side.appendChild(legend);
    side.appendChild(list);

    var T = 0, playing = false, raf = null, last = null, started = false, stopAt = null, spent = [];
    /* Reduce motion: the step whose still is drawn (-1: none, the time T itself), and Play all's timer */
    var stillK = -1, slideT = null, allMode = false;
    function stillT(i) { var s = opts.stills, v = typeof s === 'function' ? s(i) : s ? s[i] : null; return v == null ? segEnd(i) : v; }
    function stepAt(t) { var k = 0; for (var i = 0; i < STEPS.length; i++) if (t >= STEPS[i].t - 1e-6) k = i; return k; }
    /* where a single step stops: 0.02 s before the next step's first frame, or sooner, 0.1 s after its picture stops */
    function segEnd(i) {
      var e = i + 1 < STEPS.length ? STEPS[i + 1].t - .02 : END, q = opts.motion ? opts.motion[i] : null;
      return q == null ? e : Math.min(e, STEPS[i].t + q * (stepEnd(i) - STEPS[i].t) + .1);
    }
    /* the animation is over once the last step's picture has stopped (a single step stops there; Play all plays on to
       the end of its time) */
    function over(t) { return t >= segEnd(STEPS.length - 1) - 1e-3; }
    function atStepEnd() { return started && !playing && stopAt != null && T >= stopAt - 1e-3; }
    function paint(t) {
      if (stillK > -1) render(stillT(stillK), { step: stillK, from: STEPS[stillK].t, to: segEnd(stillK), prev: stillK ? stillT(stillK - 1) : null }); else render(t);
      var k = stepAt(t), done = over(t);
      Array.prototype.forEach.call(list.children, function (li, i) {
        li.classList.toggle('is-on', started && i === k);
        li.classList.toggle('is-done', started && (i < k || (done && i === k)));
      });
      Array.prototype.forEach.call(prog.children, function (sg, i) {
        /* full where a single step stops (0.02 s before the next step's first frame), not 99.8 % */
        var a = STEPS[i].t, b = segEnd(i);
        sg.firstChild.style.width = (started ? clamp01((t - a) / Math.max(.001, b - a)) * 100 : 0).toFixed(1) + '%';
        sg.classList.toggle('is-on', started && i === k);
      });
      count.textContent = started ? 'Step ' + (k + 1) + ' of ' + STEPS.length : STEPS.length + ' steps';
      /* the step's words under the drawing: read aloud to a screen reader, and shown when the
         step list is stacked below the drawing (a narrow widget), so they are never a scroll away */
      var nt = started ? '<b class="sp__nowh">Step ' + (k + 1) + ' of ' + STEPS.length + ' · ' + esc(STEPS[k].h) + '</b>' +
        (STEPS[k].tag ? '<span class="sp__tag sp__nowtag">' + esc(STEPS[k].tag) + '</span> ' : ' ') + stepWords(STEPS[k].p) : '<b class="sp__nowh">Press Play</b> to start. Each step stops until you press Next step.';
      if (now.getAttribute('data-k') !== String(started ? k : -1)) { now.innerHTML = nt; now.setAttribute('data-k', String(started ? k : -1)); }
      sync();
    }
    function sync() {
      var ended = over(T) && !playing, next = atStepEnd() && !ended;
      play.innerHTML = playing ? '<span class="sp__ico" aria-hidden="true">❚❚</span> Pause'
        : ended ? '<span class="sp__ico" aria-hidden="true">↻</span> Play again'
        : !started ? '<span class="sp__ico" aria-hidden="true">▶</span> Play'
        : next ? '<span class="sp__ico" aria-hidden="true">▶</span> Next step'
        : '<span class="sp__ico" aria-hidden="true">▶</span> Resume';
      play.classList.toggle('is-playing', playing);
      play.classList.toggle('is-next', next);
    }
    function stop() { playing = false; if (raf) cancelAnimationFrame(raf); raf = null; if (slideT) { clearTimeout(slideT); slideT = null; } }
    /* Play all with Reduce motion: each step's still in turn, held for its band's time; no motion inside a still */
    function slides(i) {
      stillK = i; T = segEnd(i); playing = true; paint(T);
      slideT = setTimeout(function () {
        slideT = null;
        if (!bar.isConnected) { stop(); return; }
        if (i + 1 < STEPS.length) slides(i + 1); else { playing = false; paint(T); }
      }, Math.max(1500, (stepEnd(i) - STEPS[i].t + holdOf(i)) * 1000));
    }
    function frame(ts) {
      if (!bar.isConnected) { stop(); return; }
      if (last == null) last = ts;
      var lim = stopAt == null ? END : stopAt;
      var dt = Math.min(.1, (ts - last) / 1000) * (opts.rate ? opts.rate() : 1), k = stepAt(T); last = ts;
      /* Play all: a step whose words outlast its motion holds its last frame until they can be read (holdOf) */
      if (stopAt === END && !opts.flow) {
        spent[k] = (spent[k] || 0) + dt;
        if (k + 1 < STEPS.length && T + dt >= STEPS[k + 1].t - 1e-3 && spent[k] < STEPS[k + 1].t - STEPS[k].t + holdOf(k)) { T = STEPS[k + 1].t - 2e-3; paint(T); raf = requestAnimationFrame(frame); return; }
      }
      T = Math.min(lim, T + dt);
      if (T >= lim) { playing = false; raf = null; paint(T); if (opts.onHold) opts.onHold(stepAt(T)); return; }
      paint(T);
      raf = requestAnimationFrame(frame);
    }
    function run(from, to, whole) {
      stop(); started = true; stopAt = to; allMode = !!whole; spent = [];
      if (opts.onStart) opts.onStart();
      /* Reduce motion: no movement, but the step's still (or, for Play all, every step's still in turn) */
      if (still()) { if (whole) slides(stepAt(from)); else { T = to; stillK = stepAt(to); paint(T); } return; }
      stillK = -1;
      T = from; playing = true; last = null; paint(T);
      raf = requestAnimationFrame(frame);
    }
    function goStep(i) { run(STEPS[i].t, segEnd(i)); }
    play.addEventListener('click', function () {
      if (playing) { stop(); paint(T); return; }
      if (!started || over(T)) { goStep(0); return; }
      if (atStepEnd()) { goStep(stepAt(T) + 1); return; }
      run(T, stopAt == null ? segEnd(stepAt(T)) : stopAt, allMode);
    });
    all.addEventListener('click', function () {
      var from = !started || over(T) ? 0 : atStepEnd() ? STEPS[stepAt(T) + 1].t : T;
      run(from, END, true);
    });
    /* the words go under the chips, and come back to wherever the widget put them */
    var nowHome = null, nowNext = null;
    function compact(on) {
      on = !!on;
      list.classList.toggle('sp__steps--chips', on);
      now.classList.toggle('sp__now--panel', on);
      if (on) {
        if (!nowHome && now.parentNode) { nowHome = now.parentNode; nowNext = now.nextSibling; }
        if (list.parentNode && list.nextSibling !== now) list.parentNode.insertBefore(now, list.nextSibling);
      } else if (nowHome) {
        nowHome.insertBefore(now, nowNext && nowNext.parentNode === nowHome ? nowNext : null);
        nowHome = null; nowNext = null;
      }
    }
    var api = {
      bar: bar, list: list, now: now, legend: legend, side: side, paint: paint, stop: stop, isStill: still, compact: compact,
      time: function () { return T; },
      seek: function (t) { stop(); stillK = -1; started = t > 0; stopAt = null; T = Math.max(0, Math.min(END, t)); paint(T); return STEPS.map(function (s) { return s.t; }); },
      end: END, motion: opts.motion || null, stopOf: segEnd
    };
    bar.__sp = api;
    return api;
  }

  /* ---------- each name on ONE level line (the Cells Lab's level rows, 18 Oct 2026) ----------
     it: one margin's names, each { x, y, h, alts?, off?, opt?, keep?, pri? }. `alts` are other points ON the same part, [[x, y], …];
     `off` says the item's own point is not to be used. levelRows: each name keeps its own point when the names fit;
     otherwise the choice of points that moves the names least, in the order given, each a full row (h/2 + gap + h/2)
     from the next and inside top…bottom. Returns that choice's cost, or -1 when no choice fits; with `apply`, sets
     each item's x, y and ly to its point. */
  function levelRows(it, top, bot, gap, apply) {
    var n = it.length, i, j, k;
    if (!n) return 0;
    var C = it.map(function (x) {
      var c = x.off ? [] : [{ x: x.x, y: x.y, c: 0 }];
      (x.alts || []).forEach(function (p) { c.push({ x: p[0], y: p[1], c: Math.abs(p[1] - x.y) + 0.5 }); });
      return c.filter(function (p) { return p.y - x.h / 2 >= top - 1e-6 && p.y + x.h / 2 <= bot + 1e-6; })
              .sort(function (a, b) { return a.y - b.y; });
    });
    var best = [], from = [];
    for (i = 0; i < n; i++) {
      if (!C[i].length) return -1;
      best[i] = []; from[i] = [];
      var P = C[i - 1], s = i ? it[i - 1].h / 2 + gap + it[i].h / 2 : 0, m = Infinity, mk = -1;
      k = 0;
      for (j = 0; j < C[i].length; j++) {
        if (!i) { best[i][j] = C[i][j].c; from[i][j] = -1; continue; }
        while (k < P.length && P[k].y <= C[i][j].y - s + 1e-6) { if (best[i - 1][k] < m) { m = best[i - 1][k]; mk = k; } k++; }
        best[i][j] = m + C[i][j].c; from[i][j] = mk;
      }
    }
    var jb = -1;
    for (j = 0; j < C[n - 1].length; j++) if (best[n - 1][j] < Infinity && (jb < 0 || best[n - 1][j] < best[n - 1][jb])) jb = j;
    if (jb < 0) return -1;
    var cost = best[n - 1][jb];
    if (apply) for (i = n - 1; i >= 0; i--) { var pt = C[i][jb]; it[i].x = pt.x; it[i].y = it[i].ly = pt.y; jb = from[i][jb]; }
    return cost;
  }
  /* The cheapest way to stand these names on level lines: in their parts' order first; when that cannot fit, in any
     order (level lines never cross, so the order is free; up to 7 names, every order is tried). { cost, order } or null. */
  function bestRows(it, top, bot, gap) {
    var c = levelRows(it, top, bot, gap, false);
    if (c >= 0) return { cost: c, order: it };
    if (it.length > 7) return null;
    var a = it.slice(), n = a.length, ix = [], i = 1, best = null, t;
    function look() { var q = levelRows(a, top, bot, gap, false); if (q >= 0 && (!best || q < best.cost)) best = { cost: q, order: a.slice() }; }
    for (t = 0; t < n; t++) ix[t] = 0;
    look();
    while (i < n) {   /* Heap's algorithm: every order of the names, one swap at a time */
      if (ix[i] < i) { t = i % 2 ? ix[i] : 0; var sw = a[t]; a[t] = a[i]; a[i] = sw; look(); ix[i]++; i = 1; }
      else { ix[i] = 0; i++; }
    }
    return best;
  }
  /* A name beyond 0610 is the first to go when a margin is full. */
  function isOpt(x) { return !!x.opt || /(^|\s)is-(ext|beyond)(\s|$)/.test(x.cls || ''); }
  /* The names of one margin, each on a level line: all of them when some choice of points fits; otherwise the fewest
     left out (Daniel, 25 Sep 2026: "a name that finds no free row is left out, not squeezed in"): beyond 0610 first,
     then a name still fading in or out, then whichever leaves the others the cheapest fit; a `keep` name (the
     molecule a picture follows) only when nothing else is left. Returns
     { kept: the names to draw, top to bottom, each with ly = y, out: the names left out }. Nothing is ever nudged. */
  var PLACED = {}, PLACED_N = 0;
  function placeRows(it, top, bot, gap) {
    var key = top + '|' + bot + '|' + gap + '|' + it.map(function (x) {
      return [x.id, x.text, Math.round(x.x * 10), Math.round(x.y * 10), Math.round(x.h * 10), x.off ? 1 : 0, isOpt(x) ? 1 : 0, x.op < .99 ? 1 : 0, x.keep ? 1 : 0, x.pri || 0,
              (x.alts || []).map(function (p) { return Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10); }).join(';')].join(':');
    }).join('/');
    var hit = PLACED[key];
    if (!hit) {
      /* at most 10 other points a name, so a moving picture stays quick: the nearest first, each a twelfth of the
         points' whole spread from the others (at least 3 units), so the far ones are still there to choose */
      it.forEach(function (x) {
        if (!x.alts || x.alts.length <= 10) return;
        var ys = x.alts.map(function (p) { return p[1]; }), gapY = Math.max(3, (Math.max.apply(null, ys) - Math.min.apply(null, ys)) / 12), kept = [];
        x.alts.slice().sort(function (p, q) { return Math.abs(p[1] - x.y) - Math.abs(q[1] - x.y); }).forEach(function (p) {
          if (kept.length < 10 && kept.every(function (q) { return Math.abs(q[1] - p[1]) >= gapY; })) kept.push(p);
        });
        x.alts = kept;
      });
      /* a name with no point inside top…bottom can never stand: it goes first, whatever it is */
      var canStand = function (x) {
        return (x.off ? [] : [[x.x, x.y]]).concat(x.alts || []).some(function (p) { return p[1] - x.h / 2 >= top - 1e-6 && p[1] + x.h / 2 <= bot + 1e-6; });
      };
      var cur = it.filter(canStand), out = it.filter(function (x) { return !canStand(x); }), fit = null;
      while (cur.length && !(fit = bestRows(cur, top, bot, gap))) {
        var free = cur.filter(function (x) { return !x.keep; });    /* `keep`: what the picture follows, left out last */
        if (!free.length) free = cur;
        var pool = free.filter(isOpt);
        if (!pool.length) pool = free.filter(function (x) { return x.op < .99; });
        if (!pool.length) pool = free;
        /* `pri`: a widget's own order, lowest first (a name that also stands elsewhere in the picture, say) */
        var lo = Math.min.apply(null, pool.map(function (x) { return x.pri || 0; }));
        pool = pool.filter(function (x) { return (x.pri || 0) === lo; });
        var drop = null, dc = Infinity;
        pool.forEach(function (x) {
          var f = bestRows(cur.filter(function (y) { return y !== x; }), top, bot, gap);
          if (f && f.cost < dc) { dc = f.cost; drop = x; }
        });
        /* no single name frees the rest: leave out the one with the fewest points to stand on, the last of those */
        if (!drop) drop = pool.slice().sort(function (p, q) { return ((p.alts || []).length - (q.alts || []).length) || (q.y - p.y); })[0];
        out.push(drop); cur = cur.filter(function (y) { return y !== drop; });
      }
      var pos = {};
      if (fit) { var tmp = fit.order.map(function (x) { return { x: x.x, y: x.y, h: x.h, alts: x.alts, off: x.off }; }); levelRows(tmp, top, bot, gap, true);
                 fit.order.forEach(function (x, i) { pos[it.indexOf(x)] = [tmp[i].x, tmp[i].y]; }); }
      hit = { pos: pos, out: out.map(function (x) { return it.indexOf(x); }) };
      if (++PLACED_N > 400) { PLACED = {}; PLACED_N = 0; }
      PLACED[key] = hit;
    }
    var kept = [];
    it.forEach(function (x, i) { var p = hit.pos[i]; if (p) { x.x = p[0]; x.y = x.ly = p[1]; kept.push(x); } });
    var gone = hit.out.map(function (i) { return it[i]; });
    /* a still (Reduce motion: `all`, CircLearn.stillItems) keeps every name (Daniel, 9 Nov 2026: "Nothing should
       disappear"): a name that finds no level row stands in the nearest free row, its line with a short step */
    if (gone.length && it.some(function (x) { return x.all; })) {
      gone.sort(function (p, q) { return p.y - q.y; }).forEach(function (x) {
        function free(y) {
          if (y - x.h / 2 < top - 1e-6 || y + x.h / 2 > bot + 1e-6) return false;
          return kept.every(function (k) { return Math.abs(k.ly - y) >= (k.h + x.h) / 2 + gap - 1e-6; });
        }
        for (var d = 0; d <= Math.min(2000, bot - top); d += 1) {
          if (free(x.y - d)) { x.ly = x.y - d; break; }
          if (free(x.y + d)) { x.ly = x.y + d; break; }
        }
        kept.push(x);
      });
      gone = [];
    }
    /* for the headless check (tools/audit/labellines.mjs): which names were left out */
    if (L.leftOut) gone.forEach(function (x) { var k = x.text || x.id; L.leftOut[k] = (L.leftOut[k] || 0) + 1; });
    return { kept: kept.sort(function (p, q) { return p.ly - q.ly; }), out: gone };
  }

  /* ---------- labels in two margins, leaders ruled level ----------
     opts: { items: [{ id, text, x, y, side: 'L'|'R', alts?, off?, opt?, pri?, keep? }], left: x of the left margin's inner edge,
             right: x of the right margin's inner edge, font, top, bottom, gap }
     returns the SVG markup. Text wraps to `width` units. */
  /* a line's real width in the names' own font, measured once at 100 px and kept once the page's own font has loaded (a letter
     counted .52 of the font was too narrow for many words, and a name then ended 4 to 7 px from the picture's side); without a page
     (the Node tests), the old count */
  var LW = {}, LWC = null, LWF = null;
  function lineW(t, font) {
    if (typeof document === 'undefined' || !document.body) return t.length * font * .52;
    var v = LW[t];
    if (v == null) {
      if (!LWF) {
        var NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'), g = document.createElementNS(NS, 'g'), tx = document.createElementNS(NS, 'text');
        sv.setAttribute('aria-hidden', 'true'); sv.style.cssText = 'position:absolute;left:-9999px;width:10px;height:10px';
        g.setAttribute('class', 'lb'); tx.setAttribute('class', 'lb__txt'); tx.textContent = 'x'; g.appendChild(tx); sv.appendChild(g); document.body.appendChild(sv);
        var cs = global.getComputedStyle(tx); LWF = Math.max(600, +cs.fontWeight || 500) + ' 100px ' + (cs.fontFamily || 'sans-serif'); document.body.removeChild(sv);   /* 600 at least: a film may draw its names bolder */
      }
      if (!LWC) LWC = document.createElement('canvas').getContext('2d');
      LWC.font = LWF; v = LWC.measureText(t).width / 100;
      if (!document.fonts || !document.fonts.check || document.fonts.check(LWF.replace('100px', '16px'))) LW[t] = v;
    }
    return v * font;
  }
  function labels(o) {
    /* a margin's words wrap .71 of a font (10 px at 14 px) short of the width they are given, so the longest line ends that far inside
       the picture's edge (tools/edge-names.mjs, 9 Dec 2026); o.edge: another room */
    var font = o.font || 16, lh = font * 1.18, gap = o.gap == null ? 5 : o.gap, out = '', E = o.edge == null ? font * 10 / 14 : o.edge;
    function wrap(t, w) {
      var words = String(t).split(' '), lines = [], cur = '';
      words.forEach(function (wd) { var tr = cur ? cur + ' ' + wd : wd; if (lineW(tr, font) > Math.max(font * 3, w - E) && cur) { lines.push(cur); cur = wd; } else cur = tr; });
      if (cur) lines.push(cur);
      return lines;
    }
    ['L', 'R'].forEach(function (side) {
      var it = o.items.filter(function (x) { return x.side === side && !x.hidden; }).map(function (x) {
        var lines = wrap(x.text, o.width || 110);
        return { x: x.x, y: x.y, ly: x.y, lines: lines, h: lines.length * lh, id: x.id, text: x.text, cls: x.cls || '', op: x.op == null ? 1 : x.op,
                 alts: x.alts, off: x.off, opt: x.opt, pri: x.pri, keep: x.keep, all: x.all };
      }).sort(function (a, b) { return a.y - b.y; });
      var top = o.top == null ? -1e9 : o.top, bot = o.bottom == null ? 1e9 : o.bottom;
      it = placeRows(it, top, bot, gap).kept;
      it.forEach(function (x) {
        var edge = side === 'L' ? o.left : o.right, dir = side === 'L' ? -1 : 1;
        var d = 'M' + f2(x.x) + ' ' + f2(x.y) + (Math.abs(x.ly - x.y) > .5 ? 'L' + f2(edge) + ' ' + f2(x.y) + 'L' + f2(edge + dir * 6) + ' ' + f2(x.ly) : '') + 'L' + f2(edge + dir * 9) + ' ' + f2(x.ly);
        var tx = edge + dir * 13, anchor = side === 'L' ? 'end' : 'start', y0 = x.ly - x.h / 2 + font * .84;
        out += '<g class="lb ' + x.cls + '" data-lab="' + esc(x.id || '') + '" opacity="' + x.op + '">' +
          '<path class="lb__halo" d="' + d + '"/><path class="lb__lead" d="' + d + '"/><circle class="lb__dot" cx="' + f2(x.x) + '" cy="' + f2(x.y) + '" r="' + (font * .16).toFixed(2) + '"/>' +
          '<text class="lb__txt" x="' + f2(tx) + '" y="' + f2(y0) + '" text-anchor="' + anchor + '" style="font-size:' + font + 'px">' +
          x.lines.map(function (ln, k) { return '<tspan x="' + f2(tx) + '" dy="' + (k ? f2(lh) : 0) + '">' + esc(ln) + '</tspan>'; }).join('') + '</text></g>';
      });
    });
    return out;
  }
  function f2(v) { return Math.round(v * 100) / 100; }

  /* ---------- the same labels on a phone: numbered pins, words in a band ----------
     Below about 520 px a column of words beside the drawing shrinks to a few pixels. So each
     label becomes a numbered disc in a narrow margin, joined to its part by the same ruled
     horizontal leader (so leaders still never cross), and the words go in a numbered list in a
     band above the drawing — the Plants Lab's rule for its animations on a phone.
     pinLabels(o): o as for labels(), with left/right the inner edges of the two pin columns.
       returns { svg, order: [{ n, text, cls }] } — number 1 is the top of the left column. */
  function pinLabels(o) {
    var font = o.font || 18, r = font * .72, gap = o.gap == null ? 4 : o.gap, out = '', order = [];
    ['L', 'R'].forEach(function (side) {
      var it = o.items.filter(function (x) { return x.side === side && !x.hidden; }).map(function (x) {
        return { x: x.x, y: x.y, ly: x.y, h: 2 * r, id: x.id, text: x.text, cls: x.cls || '', op: x.op == null ? 1 : x.op,
                 alts: x.alts, off: x.off, opt: x.opt, pri: x.pri, keep: x.keep, all: x.all };
      }).sort(function (a, b) { return a.y - b.y; });
      var top = o.top == null ? -1e9 : o.top, bot = o.bottom == null ? 1e9 : o.bottom;
      it = placeRows(it, top, bot, gap).kept;
      it.forEach(function (x) {
        var n = order.length + 1, edge = side === 'L' ? o.left : o.right, dir = side === 'L' ? -1 : 1;
        var cx = edge + dir * (r + 8);
        /* o.frameL / o.frameR: the picture's own edges; a pin keeps 10 px (.71 of a font) inside them, over the drawing's rim if it
           must (pins had stood 1 px past a phone's picture; tools/edge-names.mjs, 9 Dec 2026) */
        if (side === 'L' && o.frameL != null) cx = Math.max(cx, o.frameL + r + font * 10 / 14);
        if (side === 'R' && o.frameR != null) cx = Math.min(cx, o.frameR - r - font * 10 / 14);
        var d = 'M' + f2(x.x) + ' ' + f2(x.y) + (Math.abs(x.ly - x.y) > .5 ? 'L' + f2(edge) + ' ' + f2(x.y) + 'L' + f2(edge + dir * 5) + ' ' + f2(x.ly) : '') + 'L' + f2(cx - dir * r) + ' ' + f2(x.ly);
        out += '<g class="lb lb--pin ' + x.cls + '" data-lab="' + esc(x.id || '') + '" opacity="' + x.op + '">' +
          '<path class="lb__halo" d="' + d + '"/><path class="lb__lead" d="' + d + '"/><circle class="lb__dot" cx="' + f2(x.x) + '" cy="' + f2(x.y) + '" r="' + (font * .16).toFixed(2) + '"/>' +
          '<circle class="lb__pin" cx="' + f2(cx) + '" cy="' + f2(x.ly) + '" r="' + f2(r) + '"/>' +
          '<text class="lb__pinn" x="' + f2(cx) + '" y="' + f2(x.ly + font * .3) + '" text-anchor="middle" style="font-size:' + f2(font * .82) + 'px">' + n + '</text></g>';
        order.push({ n: n, text: x.text, cls: x.cls });
      });
    });
    return { svg: out, order: order };
  }
  /* the numbered words, in columns, from (x, y) down, inside width w. Returns { svg, h }. */
  function pinBand(order, x, y, w, font, cols) {
    cols = cols || 2;
    var lh = font * 1.25, colW = w / cols, per = Math.ceil(order.length / cols), out = '';
    order.forEach(function (it, i) {
      var c = Math.floor(i / per), k = i % per;
      out += '<text class="lb__band ' + (it.cls || '') + '" x="' + f2(x + c * colW) + '" y="' + f2(y + font + k * lh) + '" style="font-size:' + font + 'px">' +
        '<tspan class="lb__bandn">' + it.n + '</tspan> ' + esc(it.text) + '</text>';
    });
    return { svg: out, h: per * lh + font * .6 };
  }

  /* ---------- the two heart sounds, synthesised ----------
     A short low thump, the way a valve snapping shut sounds through a stethoscope: "lub" is
     lower and a little longer (the atrioventricular valves), "dub" higher and shorter (the
     semilunar valves). Only ever played after the reader has pressed something. */
  var ctx = null;
  function thump(kind) {
    try {
      ctx = ctx || new (global.AudioContext || global.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      var t0 = ctx.currentTime, dur = kind === 'lub' ? .16 : .11, f = kind === 'lub' ? 46 : 62;
      var o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + dur * .5);
      lp.type = 'lowpass'; lp.frequency.value = 180;
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(kind === 'lub' ? .9 : .7, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(lp); lp.connect(g); g.connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + .02);
    } catch (e) { /* no sound: nothing else depends on it */ }
  }

  L.stepper = stepper;
  L.stepWords = stepWords;
  L.stepPlain = stepPlain;
  L.labels = labels;
  L.pinLabels = pinLabels;
  L.placeRows = placeRows;
  L.pinBand = pinBand;
  L.thump = thump;
  L.clamp01 = clamp01;
  /* Reduce motion (Daniel, 9 Nov 2026: "Nothing should disappear"): a step's still names everything the moving step names.
       still   the stepper's { step, from, to } (render's second argument with Reduce motion)
       itemsAt itemsAt(t): the names drawn at the reader's time t, each { id, text, x, y, … } as the widget's labeller takes them
       now     the names of the still itself, drawn at its own time `at`
       memo    an object the widget keeps, and `key` what the names' places depend on (the layout), so a resize does not
               sample the step again
     A name that came and went during the step, and is not in the still, is added where it stood nearest the still's own
     moment (its id made its own, so a widget's one-name-per-kind filter keeps it); a name that its own part changed during
     the step ("weakened pathogen" → "destroyed": the same id) joins that part's label ("weakened pathogen, then destroyed"), and
     so does the name of a part that became another (a still's name with `was: <its id>`: the egg cell, then the zygote).
     A name already on the step's first frame came from the step before, whose still holds it (still.prev: that still's
     moment). Every name of a still is marked `all`, so the labeller keeps them all. */
  function stillItems(still, itemsAt, now, at, memo, key) {
    if (!still) return now;
    var k = still.step + '|' + still.from + '|' + (key || ''), add;
    function nm(q) { return String(q.text); }
    if (memo && memo.k === k) add = memo.v;
    else {
      var have = {}, carried = {}, near = {};
      now.forEach(function (q) { have[nm(q)] = 1; });
      if (still.prev != null) { var inPrev = {}; itemsAt(still.prev).forEach(function (q) { inPrev[nm(q)] = 1; });
        itemsAt(still.from).forEach(function (q) { if (inPrev[nm(q)]) carried[nm(q)] = 1; }); }
      for (var t = still.from; t <= still.to + 1e-9; t += .05) itemsAt(t).forEach(function (q) {
        var n = nm(q); if (have[n] || carried[n]) return;
        var d = Math.abs(t - at);
        if (!near[n]) near[n] = { d: d, q: q, t0: t }; else if (d < near[n].d) { near[n].d = d; near[n].q = q; }
      });
      add = Object.keys(near).map(function (n) { return { q: near[n].q, t0: near[n].t0 }; });
      if (memo) { memo.k = k; memo.v = add; }
    }
    /* a part whose name changed during the step (a pathogen, then destroyed) keeps ONE label in the still, with each of
       its names in the order they came, so no name is crowded out by its own part's other name */
    var out = now.map(function (q) { var o = {}; for (var p in q) o[p] = q[p]; return o; }), byId = {};
    out.forEach(function (q) { if (!byId[q.id]) byId[q.id] = q; });
    /* `was`: a name of the still that a part of the step became (the zygote was the egg cell) takes that part's name too */
    var byWas = {}; out.forEach(function (q) { if (q.was) byWas[q.was] = q; });
    var later = {};
    add.forEach(function (a) {
      var q = a.q; if (out.some(function (o) { return nm(o) === nm(q) || nm(o).indexOf(nm(q) + ', then ') === 0; })) return;
      /* the same part: the same id, pointing at much the same place (a widget may give several parts one id) */
      var same = byId[q.id];
      if (same && Math.abs(same.x - q.x) + Math.abs(same.y - q.y) < 30) { (later[q.id] = later[q.id] || []).push(a); return; }
      if (byWas[q.id]) { (later[byWas[q.id].id] = later[byWas[q.id].id] || []).push(a); return; }
      var o = {}; for (var p in q) o[p] = q[p]; o.id = q.id + '~' + q.text; out.push(o); if (!byId[o.id]) byId[o.id] = o;
    });
    Object.keys(later).forEach(function (id) {
      var q = byId[id], seq = later[id].sort(function (x, y) { return x.t0 - y.t0; });
      var before = seq.filter(function (a) { return a.t0 < at; }).map(function (a) { return nm(a.q); });
      var after = seq.filter(function (a) { return a.t0 >= at; }).map(function (a) { return nm(a.q); });
      q.text = before.concat([nm(q)], after).join(', then ');
    });
    /* `all`: the labeller keeps every name of a still, never leaving one out for want of a row (labels, pinLabels) */
    out.forEach(function (q) { q.all = true; });
    return out;
  }
  L.still = still;
  L.stillItems = stillItems;
})(window);
