/* مغامرة الحساب — Math Adventure. Game engine. */
(function () {
  'use strict';
  var MG = window.MG, LV = MG.LEVELS, U = MG.util, A = window.MGART;
  var screenEl = document.getElementById('screen');
  var topEl = document.getElementById('top');
  var ROUND = 8;

  /* ---------------- state ---------------- */
  var KEY = 'mathadventure.v1';
  var S = { lang: 'ar', sound: true, digits: 'ar', stars: {}, seen: {}, streak: { d: '', n: 0 } };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') {
        if (o.lang === 'ar' || o.lang === 'en') S.lang = o.lang;
        if (typeof o.sound === 'boolean') S.sound = o.sound;
        if (o.digits === 'ar' || o.digits === 'en') S.digits = o.digits;
        S.stars = o.stars || {}; S.seen = o.seen || {};
        S.streak = o.streak || S.streak;
      }
    }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var view = { name: 'home', lv: 0, si: 0 };
  var round = null;

  /* ---------------- text ---------------- */
  function tr(k) { var d = MG.STR[S.lang]; return d[k] !== undefined ? d[k] : k; }
  function L2(o) { return (o && o[S.lang] !== undefined) ? o[S.lang] : (o ? o.ar : ''); }
  var AR_D = '٠١٢٣٤٥٦٧٨٩';
  function fmt(n) {
    if (typeof n !== 'number' || !isFinite(n)) return String(n);
    var s = String(Math.round(n * 1000) / 1000);
    if (S.lang === 'ar' && S.digits === 'ar') {
      s = s.replace(/\d/g, function (d) { return AR_D[+d]; }).replace('.', '٫');
    }
    return s;
  }
  function fill(tpl, ep) {
    if (!tpl) return '';
    if (typeof tpl === 'object') tpl = tpl[S.lang] !== undefined ? tpl[S.lang] : tpl.ar;
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) {
      var v = ep ? ep[k] : undefined;
      if (v === undefined || v === null) return m;
      if (typeof v === 'number') return fmt(v);
      if (typeof v === 'object') {
        if (v.frac) return '<span class="eq">' + fmt(v.frac[0]) + '/' + fmt(v.frac[1]) + '</span>';
        if (v.seq) return v.seq.map(function (x) { return typeof x === 'number' ? fmt(x) : x; }).join('  ');
        return v[S.lang] !== undefined ? v[S.lang] : v.ar;
      }
      return String(v);
    });
  }
  function params(q) {
    var p = {}, k;
    for (k in (q.ep || {})) p[k] = q.ep[k];
    for (k in (q.ep2 || {})) p[k] = q.ep2[k];
    return p;
  }
  function plain(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /* ---------------- sound ---------------- */
  var actx = null;
  function unlock() {
    if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
    if (actx && actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
  }
  function tone(f, start, dur, type, gain) {
    if (!actx) return;
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    var t = actx.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.15, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  function sfx(kind) {
    if (!S.sound) return;
    unlock();
    if (kind === 'good') { tone(660, 0, 0.14, 'sine', 0.17); tone(880, 0.11, 0.18, 'sine', 0.15); }
    else if (kind === 'bad') { tone(210, 0, 0.16, 'square', 0.09); tone(160, 0.13, 0.2, 'square', 0.08); }
    else if (kind === 'star') { tone(880, 0, 0.12, 'sine', 0.14); tone(1180, 0.1, 0.14, 'sine', 0.13); tone(1480, 0.2, 0.2, 'sine', 0.12); }
    else if (kind === 'tap') { tone(520, 0, 0.06, 'sine', 0.08); }
  }
  function say(text) {
    if (!S.sound || !text) return;
    var lang = S.lang === 'ar' ? 'ar-EG' : 'en-US';
    try {
      var a = window.AndroidApp;
      if (a && a.speak) { if (a.speak(text, lang)) return; }
    } catch (e) {}
    if (window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang; u.rate = S.lang === 'ar' ? 0.95 : 0.92; u.pitch = 1.05;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  /* ---------------- effects ---------------- */
  function confetti() {
    var box = document.createElement('div');
    box.className = 'confetti';
    var cols = ['#ffc23c', '#2fb27a', '#3fa9f5', '#ff6b6b', '#9575cd', '#f06292'], i;
    for (i = 0; i < 30; i++) {
      var d = document.createElement('i');
      d.style.left = (Math.random() * 100) + '%';
      d.style.background = cols[i % cols.length];
      d.style.animationDelay = (Math.random() * 0.35) + 's';
      box.appendChild(d);
    }
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1900);
  }
  var toastT = null;
  function toast(msg) {
    var old = document.querySelector('.toast');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.className = 'toast'; d.textContent = msg;
    document.body.appendChild(d);
    clearTimeout(toastT);
    toastT = setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2000);
  }
  function buzz(ms) { try { if (navigator.vibrate && S.sound) navigator.vibrate(ms); } catch (e) {} }

  /* ---------------- chrome ---------------- */
  function top(o) {
    if (!o) { topEl.className = 'top hide'; topEl.innerHTML = ''; return; }
    topEl.className = 'top';
    var back = '<button class="iconbtn" id="backBtn" aria-label="' + tr('back') + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="#2b2118" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M15 5l-7 7 7 7"/></svg></button>';
    var right = o.right || '';
    if (o.bar !== undefined) right = '<div class="bar"><i style="width:' + Math.round(o.bar * 100) + '%"></i></div>' + right;
    topEl.innerHTML = back + '<div class="ttl">' + o.title + (o.sub ? '<small>' + o.sub + '</small>' : '') + '</div>' + right;
    document.getElementById('backBtn').onclick = back_;
  }
  function back_() {
    unlock(); sfx('tap');
    if (view.name === 'play') { view.name = 'map'; render(); return; }
    if (view.name === 'intro' || view.name === 'result') { view.name = 'map'; render(); return; }
    if (view.name === 'map') { view.name = 'home'; render(); return; }
  }
  window.__back = function () {
    if (view.name === 'home') return 'exit';
    back_(); return 'handled';
  };
  window.addEventListener('popstate', function () {
    if (view.name !== 'home') { back_(); history.pushState({ v: view.name }, ''); }
  });

  /* ---------------- progress helpers ---------------- */
  function key(lv, si) { return lv + ':' + si; }
  function starsOf(lv, si) { return S.stars[key(lv, si)] || 0; }
  function setStars(lv, si, n) {
    var k = key(lv, si);
    if (!S.stars[k] || S.stars[k] < n) S.stars[k] = n;
    save();
  }
  function levelStars(lv) {
    var n = 0, st = LV[lv].stations, i;
    for (i = 0; i < st.length; i++) n += starsOf(lv, i);
    return n;
  }
  function allStars() {
    var n = 0, i;
    for (i = 0; i < LV.length; i++) n += levelStars(i);
    return n;
  }
  function unlocked(lv, si) {
    if (si === 0) return true;
    return starsOf(lv, si - 1) >= 1;
  }
  function levelDone(lv) {
    var st = LV[lv].stations, i;
    for (i = 0; i < st.length; i++) if (starsOf(lv, i) < 1) return false;
    return true;
  }
  function markStreak() {
    var d = new Date(), key2 = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (S.streak.d === key2) return;
    var y = new Date(d.getTime() - 86400000);
    var yk = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    S.streak.n = (S.streak.d === yk) ? (S.streak.n + 1) : 1;
    S.streak.d = key2;
    save();
  }

  /* ---------------- home ---------------- */
  function render() {
    if (view.name === 'home') return home();
    if (view.name === 'map') return mapScreen();
    if (view.name === 'intro') return introScreen();
    if (view.name === 'play') return playScreen();
    if (view.name === 'result') return resultScreen();
  }

  function home() {
    top(null);
    var h = '<div class="scroll"><div class="hero">' +
      '<div class="mascot">' + A.iconW('fox', 54) + '</div>' +
      '<h1>' + tr('title') + '</h1><p>' + tr('sub') + '</p>' +
      '<div class="teacher-credit" style="display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#fff;border-radius:18px;padding:7px 12px;box-shadow:0 3px 0 rgba(120,90,60,.13),0 6px 15px rgba(120,90,60,.08);color:#302319;font-size:15px;line-height:1.4;margin-top:10px"><span style="display:grid;place-items:center;width:29px;height:29px;border-radius:50%;background:#ffecd7;color:#885126"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20c-2.5-2-6.3-2.5-9-1V5c2.7-1.5 6.5-1 9 1 2.5-2 6.3-2.5 9-1v14c-2.7-1.5-6.5-1-9 1Zm0 0V6"/></svg></span><b lang="ar" dir="rtl">الأستاذة سالي مختار</b></div>' +
      '<div class="hrow">' +
      '<button class="pill" id="langBtn">' + A.iconW('globe', 17) + ' ' + (S.lang === 'ar' ? 'English' : 'عربي') + '</button>' +
      '<button class="pill ' + (S.sound ? 'on' : '') + '" id="sndBtn">' + A.iconW(S.sound ? 'sound' : 'mute', 17) + ' ' + tr('sound') + ' ' + (S.sound ? tr('on') : tr('off')) + '</button>' +
      '<button class="pill" id="digBtn">' + (S.digits === 'ar' ? '١٢٣' : '123') + '</button>' +
      '</div></div>' +
      '<div class="sect">' + tr('choose') + '</div><div class="lvlist">';
    var i, lv, st;
    for (i = 0; i < LV.length; i++) {
      lv = LV[i];
      st = levelStars(i);
      var total = lv.stations.length * 3;
      h += '<button class="lv' + (levelDone(i) ? ' done' : '') + '" data-lv="' + i + '">' +
        '<span class="ring" style="background:' + lv.col + '"></span>' +
        '<span class="art" style="background:' + lv.col + '22;color:' + lv.col + '">' + A.any(lv.art, 34) + '</span>' +
        '<span class="tx"><span class="nm">' + L2(lv.name) + '</span>' +
        '<span class="sb">' + L2(lv.sub) + '</span></span>' +
        '<span class="sc">★ ' + fmt(st) + '/' + fmt(total) + '</span></button>';
    }
    h += '</div>' +
      '<div class="hrow" style="margin-top:16px">' +
      '<span class="pill">' + A.iconW('starfill', 16) + ' ' + tr('totalStars') + ': ' + fmt(allStars()) + '</span>' +
      '<span class="pill">' + A.iconW('flame', 16) + ' ' + fmt(S.streak.n) + ' ' + tr('streak') + '</span>' +
      '</div></div>';
    screenEl.innerHTML = h;

    var bs = screenEl.querySelectorAll('.lv');
    for (i = 0; i < bs.length; i++) {
      bs[i].onclick = function () {
        unlock(); sfx('tap');
        view.lv = parseInt(this.getAttribute('data-lv'), 10);
        view.name = 'map';
        render();
      };
    }
    document.getElementById('langBtn').onclick = function () {
      S.lang = S.lang === 'ar' ? 'en' : 'ar';
      save(); applyLang(); sfx('tap'); render();
    };
    document.getElementById('sndBtn').onclick = function () {
      S.sound = !S.sound; save(); if (S.sound) { unlock(); sfx('good'); } render();
    };
    document.getElementById('digBtn').onclick = function () {
      S.digits = S.digits === 'ar' ? 'en' : 'ar'; save(); sfx('tap'); render();
    };
  }

  function applyLang() {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    var t = document.querySelector('meta[name=theme-color]');
    if (t) t.setAttribute('content', '#fff7ec');
    document.title = S.lang === 'ar' ? 'مغامرة الحساب — Math Adventure' : 'Math Adventure — مغامرة الحساب';
  }

  /* ---------------- level map ---------------- */
  function mapScreen() {
    var lv = LV[view.lv];
    top({
      title: L2(lv.name), sub: L2(lv.sub),
      right: '<span class="chip" dir="ltr">★ ' + fmt(levelStars(view.lv)) + '/' + fmt(lv.stations.length * 3) + '</span>'
    });
    var h = '<div class="scroll"><div class="mapwrap"><div class="path"></div>';
    if (levelDone(view.lv)) h += '<div class="lvdone">' + A.iconW('medal', 22) + ' ' + tr('levelDone') + '</div>';
    var i, st, s, lock;
    for (i = 0; i < lv.stations.length; i++) {
      st = lv.stations[i]; s = starsOf(view.lv, i); lock = !unlocked(view.lv, i);
      h += '<button class="stn ' + (lock ? 'lock' : (s === 0 ? 'open' : '')) + '" data-si="' + i + '">' +
        '<span class="bub">' + A.any(lock ? 'lock' : st.icon, 34) + '</span>' +
        '<span class="info"><span class="nm">' + L2(st.name) + '</span>' +
        '<span class="stars">' + starRow(s) + '<span class="n">' + fmt(s) + '/3</span></span></span>' +
        '<span class="go">›</span></button>';
    }
    h += '</div></div>';
    screenEl.innerHTML = h;
    var bs = screenEl.querySelectorAll('.stn');
    for (i = 0; i < bs.length; i++) {
      bs[i].onclick = function () {
        var si = parseInt(this.getAttribute('data-si'), 10);
        unlock();
        if (!unlocked(view.lv, si)) { sfx('bad'); toast(tr('locked')); return; }
        sfx('tap');
        view.si = si; view.name = 'intro'; render();
      };
    }
  }
  function starRow(n) {
    var h = '', i;
    for (i = 0; i < 3; i++) h += i < n ? '<b>★</b>' : '☆';
    return h;
  }

  /* ---------------- station intro ---------------- */
  function introScreen() {
    var lv = LV[view.lv], st = lv.stations[view.si];
    top({ title: L2(st.name), sub: L2(lv.name) });
    var h = '<div class="scroll"><div class="bigcard pop">' +
      '<div class="ic" style="background:' + lv.col + '22">' + A.any(st.icon, 40) + '</div>' +
      '<h2>' + L2(st.name) + '</h2>' +
      '<div style="font-size:13px;color:#7a6a5c;font-weight:700">' + tr('stars') + ': <span dir="ltr">' + fmt(starsOf(view.lv, view.si)) + '/3</span></div>' +
      '<div class="tipbox"><b>' + A.iconW('fox', 18) + ' ' + tr('tip') + ':</b><br>' + L2(st.tip) + '</div>' +
      '<div class="exbox">' + tr('ex') + ': ' + L2(st.ex) + '</div>' +
      '<div class="btnrow"><button class="btn" id="startBtn">' + tr('start') + ' ' + A.iconW('play', 14) + '</button></div>' +
      '</div></div>';
    screenEl.innerHTML = h;
    document.getElementById('startBtn').onclick = function () {
      unlock(); sfx('good'); markStreak();
      round = makeRound(view.lv, view.si);
      view.name = 'play'; render();
    };
  }

  /* ---------------- round ---------------- */
  function makeRound(lv, si) {
    var st = LV[lv].stations[si], qs = [], i;
    for (i = 0; i < ROUND; i++) {
      var tier = i < 3 ? 0 : (i < 6 ? 1 : 2);
      var gen = st.g[U.ri(0, st.g.length - 1)];
      qs.push(gen(tier));
    }
    return { qs: qs, i: 0, right: 0, wrong: 0, tries: 0, mistakes: [], locked: false };
  }

  function playScreen() {
    var q = round.qs[round.i];
    var p = params(q);
    top({
      title: tr('question') + ' ' + fmt(round.i + 1) + ' ' + tr('of') + ' ' + fmt(ROUND),
      sub: L2(LV[view.lv].stations[view.si].name),
      bar: round.i / ROUND
    });
    var h = '<div class="playwrap"><div class="pdots">';
    var i;
    for (i = 0; i < ROUND; i++) {
      var cls = i < round.i ? 'done' : (i === round.i ? 'now' : '');
      h += '<i class="' + cls + '"></i>';
    }
    h += '</div>';
    h += '<div class="qcard pop">';
    h += '<div class="qprompt">' + fill(q.p, p) + '</div>';
    if (q.v) h += '<div class="vis">' + q.v + '</div>';
    h += '<div class="speaker"><button id="hearBtn">' + A.iconW('speaker', 17) + ' ' + tr('hear') + '</button></div>';
    h += '</div>';

    h += '<div class="ansarea">';
    if (q.pad) {
      h += '<div class="pad">' +
        '<div class="padview empty" id="padView">' + tr('type') + '</div>' +
        '<div class="keys">';
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
      for (i = 0; i < keys.length; i++) h += '<button class="key" data-k="' + keys[i] + '">' + fmt(+keys[i]) + '</button>';
      h += '<button class="key fn" data-k="del">⌫</button>';
      if (q.dec) {
        h += '<button class="key" data-k="0">' + fmt(0) + '</button>';
        h += '<button class="key fn" data-k=".">' + (S.lang === 'ar' ? '٫' : '.') + '</button>';
      } else {
        h += '<button class="key zero" data-k="0">' + fmt(0) + '</button>';
      }
      h += '</div>' +
        '<button class="btn" id="checkBtn">' + tr('check') + ' ✓</button></div>';
    } else {
      var cls2 = 'mcq';
      var vis = q.c.some(function (c) { return c && typeof c === 'object' && c.h; });
      h += '<div class="' + cls2 + '">';
      for (i = 0; i < q.c.length; i++) {
        h += '<button class="opt' + (vis ? ' vis-opt' : '') + '" data-i="' + i + '">' + choiceHTML(q.c[i]) + '</button>';
      }
      h += '</div>';
    }
    h += '</div>';
    h += '<div class="fbk" id="fbk"><span class="av">' + A.iconW('fox', 30) + '</span><span class="bub" id="fbkBub">' + tr('idle') + '</span></div>';
    h += '</div>';
    screenEl.innerHTML = h;

    var pad = '';
    var padView = document.getElementById('padView');
    function paintPad() {
      if (!padView) return;
      if (!pad) { padView.className = 'padview empty'; padView.textContent = tr('type'); }
      else { padView.className = 'padview'; padView.textContent = fmt(parseFloat(pad)); }
    }
    var ks = screenEl.querySelectorAll('.key');
    for (i = 0; i < ks.length; i++) {
      ks[i].onclick = function () {
        var k = this.getAttribute('data-k');
        if (k === 'none') return;
        unlock(); sfx('tap');
        if (k === 'del') pad = pad.slice(0, -1);
        else if (k === '.') { if (pad.indexOf('.') < 0 && pad.length) pad += '.'; }
        else if (pad.length < 6) pad += k;
        paintPad();
      };
    }
    document.getElementById('hearBtn').onclick = function () {
      unlock();
      say(plain(fill(q.p, p)) + (q.c ? '. ' : ''));
      sfx('tap');
    };
    var opts = screenEl.querySelectorAll('.opt');
    for (i = 0; i < opts.length; i++) {
      opts[i].onclick = function () { answerMCQ(this, q); };
    }
    var cb = document.getElementById('checkBtn');
    if (cb) cb.onclick = function () {
      if (!pad) { toast(tr('type')); return; }
      answerPad(parseFloat(pad), q);
    };
    if (S.sound && (view.lv === 0 || view.lv === 1)) setTimeout(function () { say(plain(fill(q.p, p))); }, 350);
  }

  function choiceHTML(c) {
    if (c && typeof c === 'object') {
      if (c.h) return c.h;
      if (c.frac) return '<span class="eq">' + fmt(c.frac[0]) + '/' + fmt(c.frac[1]) + '</span>';
      return fmt(c.v);
    }
    return fmt(c);
  }
  function choiceVal(c) { return (c && typeof c === 'object') ? c.v : c; }

  function same(a, b) {
    if (typeof b === 'number') return Math.abs(a - b) < 0.0001;
    return String(a) === String(b);
  }

  function good(q) {
    round.right++;
    round.tries = 0;
    sfx('good'); buzz(20);
    var f = document.getElementById('fbk'), b = document.getElementById('fbkBub');
    if (f) { f.className = 'fbk good'; }
    if (b) b.innerHTML = tr('correct');
    say(S.lang === 'ar' ? 'برافو' : 'Well done');
    setTimeout(next, 900);
  }
  function bad(q, el, msg) {
    sfx('bad'); buzz(60);
    var f = document.getElementById('fbk'), b = document.getElementById('fbkBub');
    if (f) f.className = 'fbk bad';
    if (b) b.innerHTML = msg;
    if (round.tries === 0) {
      round.tries = 1;
      setTimeout(function () {
        if (el) { el.className = el.className.replace(' no', '') + ' dim'; }
        if (f) f.className = 'fbk';
      }, 620);
    } else {
      round.wrong++;
      round.mistakes.push({ q: q, ans: q.a });
      if (el) el.className = el.className.replace(' no', '') + ' dim';
      setTimeout(next, 1900);
    }
  }
  function answerMCQ(el, q) {
    unlock();
    if (round.locked) return;
    var v = choiceVal(q.c[parseInt(el.getAttribute('data-i'), 10)]);
    if (same(v, q.a)) {
      round.locked = true;
      el.className = 'opt ok';
      good(q);
    } else {
      el.className = 'opt no';
      var msg = round.tries === 0 ? tr('wrong') : (tr('answer') + ' <b>' + answerText(q) + '</b><small>' + fill(q.e, params(q)) + '</small>');
      bad(q, el, msg);
    }
  }
  function answerPad(v, q) {
    unlock();
    if (round.locked) return;
    if (same(v, q.a)) {
      round.locked = true;
      var pv = document.getElementById('padView');
      if (pv) { pv.className = 'padview'; pv.style.color = '#0d6b58'; }
      good(q);
    } else {
      var msg = round.tries === 0 ? tr('wrong') : (tr('answer') + ' <b>' + answerText(q) + '</b><small>' + fill(q.e, params(q)) + '</small>');
      bad(q, null, msg);
      if (round.tries === 0) {
        pad = '';
        var pad2 = document.getElementById('padView');
        if (pad2) { pad2.className = 'padview empty'; pad2.textContent = tr('type'); }
      }
    }
  }
  function answerText(q) {
    if (q.c && !q.pad) {
      for (var i = 0; i < q.c.length; i++) if (same(choiceVal(q.c[i]), q.a)) return choiceHTML(q.c[i]);
    }
    return fmt(q.a);
  }
  function next() {
    round.locked = false;
    round.tries = 0;
    round.i++;
    if (round.i >= ROUND) { view.name = 'result'; render(); return; }
    render();
  }

  /* ---------------- result ---------------- */
  function resultScreen() {
    var pct = round.right / ROUND, s = pct >= 0.85 ? 3 : (pct >= 0.6 ? 2 : (pct >= 0.3 ? 1 : 0));
    var before = starsOf(view.lv, view.si);
    setStars(view.lv, view.si, s);
    var lv = LV[view.lv], st = lv.stations[view.si];
    top({ title: L2(st.name), sub: tr('result') });
    var msg = pct === 1 ? tr('perfect') : (pct >= 0.6 ? tr('good') : tr('ok'));
    var h = '<div class="scroll"><div class="rescard pop">' +
      '<div>' + A.iconW(s === 3 ? 'trophy' : s === 2 ? 'starfill' : 'bulb', 62) + '</div>' +
      '<h2>' + msg + '</h2>' +
      '<div class="starline">' + (function () {
        var o = '', i;
        for (i = 0; i < 3; i++) o += '<span class="' + (i < s ? 'on' : '') + '">★</span>';
        return o;
      })() + '</div>' +
      '<div class="bigstat">' + tr('rightOf') + ': <b>' + fmt(round.right) + '</b> ' + tr('of') + ' ' + fmt(ROUND) + '</div>';
    if (s > before) h += '<div class="sub" style="margin-top:6px">★ +' + fmt(s - before) + '</div>';
    if (round.mistakes.length) {
      h += '<div class="review"><h4>' + tr('review') + '</h4>';
      var i;
      for (i = 0; i < round.mistakes.length; i++) {
        var m = round.mistakes[i];
        h += '<div>' + fill(m.q.p, params(m.q)) + ' <span class="ok">' + tr('answer') + ' ' + answerText(m.q) + '</span></div>';
      }
      h += '</div>';
    }
    var hasNext = view.si + 1 < lv.stations.length;
    h += '<div class="btnrow"><button class="btn ghost" id="againBtn">' + A.iconW('refresh', 16) + ' ' + tr('again') + '</button>';
    if (hasNext) h += '<button class="btn" id="nextBtn">' + tr('next') + ' ' + A.iconW('play', 14) + '</button>';
    else h += '<button class="btn" id="nextBtn">' + tr('map') + ' ' + A.iconW('play', 14) + '</button>';
    h += '</div></div></div>';
    screenEl.innerHTML = h;
    if (s >= 2) { setTimeout(confetti, 250); setTimeout(function () { sfx('star'); }, 400); }
    document.getElementById('againBtn').onclick = function () {
      unlock(); sfx('tap'); round = makeRound(view.lv, view.si); view.name = 'play'; render();
    };
    document.getElementById('nextBtn').onclick = function () {
      unlock(); sfx('tap');
      if (hasNext) { view.si++; view.name = 'intro'; }
      else { view.name = 'map'; }
      render();
      if (levelDone(view.lv) && !hasNext) setTimeout(function () { toast('★ ' + tr('levelDone')); }, 200);
    };
  }

  /* ---------------- boot ---------------- */
  applyLang();
  try { history.pushState({ v: 'home' }, ''); } catch (e) {}
  home();
})();
