/* مغامرة الحساب — Math Adventure. Content, helpers and question generators. */
window.MG = {};
(function (MG) {
  'use strict';

  /* ---------------- utils ---------------- */
  var A = window.MGART;
  var U = MG.util = {};
  U.ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  U.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  U.shuf = function (a) {
    var i, j, t, r = a.slice();
    for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  };
  U.eq = function (s) { return '<span class="eq">' + s + '</span>'; };

  /* numeric distractors: unique, in range, close to answer */
  U.near = function (ans, n, min, max, step) {
    var out = [], tries = 0, s = step || 1;
    if (min === undefined) min = 0;
    if (max === undefined) max = Math.max(ans * 2 + 10, 20);
    while (out.length < n && tries < 200) {
      tries++;
      var d = ans + s * (U.ri(-4, 4));
      if (s > 1) d = ans + s * (U.ri(-3, 3));
      if (d === ans || d < min || d > max) continue;
      if (out.indexOf(d) >= 0) continue;
      out.push(d);
    }
    var extra = 1;
    while (out.length < n) { var v = ans + extra * s; if (v <= max && out.indexOf(v) < 0) out.push(v); extra++; if (extra > 40) break; }
    return out;
  };

  /* build a multiple-choice question */
  U.mcq = function (ans, distract, min, max, step) {
    var d = distract || U.near(ans, 3, min, max, step);
    return U.shuf([ans].concat(d));
  };

  /* ---------------- visuals (inline SVG / emoji) ---------------- */
  var S = MG.svg = {};
  var PALS = ['#ffc23c', '#2fb27a', '#3fa9f5', '#ff6b6b', '#9575cd', '#f06292', '#17a58c'];

  S.items = function (n, name, size) {
    var h = '', i, one = A.obj(name, size || 26);
    for (i = 0; i < n; i++) h += one;
    return h;
  };
  S.dot = function (col, size) {
    var s2 = size || 30;
    return '<span class="obj"><svg width="' + s2 + '" height="' + s2 + '" viewBox="0 0 40 40" aria-hidden="true">' +
      '<circle cx="20" cy="20" r="15" fill="' + col + '"/><circle cx="15" cy="14" r="4" fill="#fff" opacity=".45"/></svg></span>';
  };
  S.frame = function (n, name) {
    var h = '<div class="frame">', i, one = A.objSVG(name, 24);
    for (i = 0; i < 10; i++) h += '<i class="' + (i < n ? 'f' : '') + '">' + (i < n ? one : '') + '</i>';
    return h + '</div>';
  };
  S.dots = function (n, col) {
    var h = '<div class="dots">', i;
    for (i = 0; i < n; i++) h += '<i style="background:' + (col || '#ffd166') + '"></i>';
    return h + '</div>';
  };

  /* shape svg */
  S.shape = function (kind, size, col) {
    var s = size || 96, c = col || PALS[U.ri(0, 6)];
    var head = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">';
    var body = '';
    if (kind === 'circle') body = '<circle cx="50" cy="50" r="40" fill="' + c + '"/>';
    else if (kind === 'square') body = '<rect x="12" y="12" width="76" height="76" rx="6" fill="' + c + '"/>';
    else if (kind === 'rect') body = '<rect x="8" y="24" width="84" height="52" rx="6" fill="' + c + '"/>';
    else if (kind === 'triangle') body = '<polygon points="50,10 92,88 8,88" fill="' + c + '"/>';
    else if (kind === 'star') body = '<polygon points="50,6 62,38 96,38 68,58 79,92 50,71 21,92 32,58 4,38 38,38" fill="' + c + '"/>';
    else if (kind === 'heart') body = '<path d="M50 88C22 68 8 52 8 34 8 20 19 10 32 10c8 0 14 4 18 10 4-6 10-10 18-10 13 0 24 10 24 24 0 18-14 34-42 54z" fill="' + c + '"/>';
    else if (kind === 'diamond') body = '<polygon points="50,6 94,50 50,94 6,50" fill="' + c + '"/>';
    else if (kind === 'hex') body = '<polygon points="50,6 89,28 89,72 50,94 11,72 11,28" fill="' + c + '"/>';
    else if (kind === 'oval') body = '<ellipse cx="50" cy="50" rx="44" ry="30" fill="' + c + '"/>';
    else if (kind === 'cube') body = '<path d="M50 8 88 28 88 68 50 88 12 68 12 28z" fill="' + c + '" opacity=".35"/>' +
      '<path d="M12 28 50 48 88 28M50 48v40" stroke="' + c + '" stroke-width="4" fill="none"/>' +
      '<path d="M12 28 50 8 88 28 50 48z" fill="' + c + '" opacity=".7"/>';
    else if (kind === 'cylinder') body = '<ellipse cx="50" cy="26" rx="30" ry="11" fill="' + c + '" opacity=".75"/>' +
      '<rect x="20" y="26" width="60" height="48" fill="' + c + '" opacity=".5"/>' +
      '<ellipse cx="50" cy="74" rx="30" ry="11" fill="' + c + '"/>';
    else if (kind === 'sphere') body = '<circle cx="50" cy="50" r="38" fill="' + c + '"/><circle cx="38" cy="36" r="10" fill="#fff" opacity=".45"/>';
    else if (kind === 'cone') body = '<path d="M50 10 84 74a34 12 0 0 1-68 0z" fill="' + c + '"/>';
    else body = '<circle cx="50" cy="50" r="40" fill="' + c + '"/>';
    return head + body + '</svg>';
  };

  /* fraction of a shape: kind 'bar' or 'pie' */
  S.fraction = function (num, den, kind, size) {
    var s = size || 104, i, h = '', c1 = '#ffc23c', c2 = '#fff3d6';
    if (kind === 'bar') {
      h = '<svg width="' + s + '" height="' + (s * 0.42) + '" viewBox="0 0 100 42" aria-hidden="true">';
      for (i = 0; i < den; i++) {
        h += '<rect x="' + (i * (100 / den)) + '" y="2" width="' + (100 / den) + '" height="38" fill="' +
          (i < num ? c1 : c2) + '" stroke="#e8cfae" stroke-width="1.6"/>';
      }
      return h + '</svg>';
    }
    var r = 44, cx = 50, cy = 50;
    h = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">';
    if (den === 1) h += '<circle cx="50" cy="50" r="' + r + '" fill="' + c1 + '"/>';
    else {
      for (i = 0; i < den; i++) {
        var a0 = -Math.PI / 2 + i * 2 * Math.PI / den, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / den;
        var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
        var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        var large = (2 * Math.PI / den) > Math.PI ? 1 : 0;
        h += '<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
          ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z" fill="' +
          (i < num ? c1 : c2) + '" stroke="#e8cfae" stroke-width="1.6"/>';
      }
    }
    return h + '</svg>';
  };

  /* labelled rectangle for area / perimeter */
  S.rect = function (w, h, labels, size) {
    var s = size || 150, maxW = 132, maxH = 96;
    var sc = Math.min(maxW / w, maxH / h, 1.6);
    var pw = Math.max(26, w * sc), ph = Math.max(26, h * sc);
    var x = (s - pw) / 2, y = (s - ph) / 2;
    var out = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" aria-hidden="true">';
    out += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + pw.toFixed(1) + '" height="' + ph.toFixed(1) +
      '" rx="5" fill="#d6f3ea" stroke="#17a58c" stroke-width="2.5"/>';
    if (labels !== false) {
      out += '<text x="' + (x + pw / 2) + '" y="' + (y + ph / 2 + 6) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#0f7f6c">' +
        w + ' × ' + h + '</text>';
    }
    out += '</svg>';
    return out;
  };

  /* labelled rectangle with side numbers outside */
  S.rectSides = function (w, h, size) {
    var s = size || 168, maxW = 118, maxH = 86;
    var sc = Math.min(maxW / w, maxH / h, 1.4);
    var pw = Math.max(30, w * sc), ph = Math.max(26, h * sc);
    var x = (s - pw) / 2, y = (s - ph) / 2;
    var o = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" aria-hidden="true">';
    o += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + pw.toFixed(1) + '" height="' + ph.toFixed(1) +
      '" rx="5" fill="#d6f3ea" stroke="#17a58c" stroke-width="2.5"/>';
    o += '<text x="' + (x + pw / 2) + '" y="' + (y - 7) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0f7f6c">' + w + '</text>';
    o += '<text x="' + (x + pw / 2) + '" y="' + (y + ph + 17) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0f7f6c">' + w + '</text>';
    o += '<text x="' + (x - 8) + '" y="' + (y + ph / 2 + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0f7f6c">' + h + '</text>';
    o += '<text x="' + (x + pw + 8) + '" y="' + (y + ph / 2 + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0f7f6c">' + h + '</text>';
    return o + '</svg>';
  };

  /* analog clock */
  S.clock = function (hh, mm, size) {
    var s = size || 140, cx = s / 2, cy = s / 2, r = s / 2 - 6, i, o = '';
    o = '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" aria-hidden="true">';
    o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fffdf7" stroke="#2b2118" stroke-width="3"/>';
    for (i = 1; i <= 12; i++) {
      var a = (i / 12) * 2 * Math.PI - Math.PI / 2;
      var tx = cx + (r - 15) * Math.cos(a), ty = cy + (r - 15) * Math.sin(a);
      o += '<text x="' + tx.toFixed(1) + '" y="' + (ty + 5).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#2b2118">' + i + '</text>';
    }
    var hA = ((hh % 12) + mm / 60) / 12 * 2 * Math.PI - Math.PI / 2;
    var mA = mm / 60 * 2 * Math.PI - Math.PI / 2;
    o += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * 0.5 * Math.cos(hA)).toFixed(1) + '" y2="' + (cy + r * 0.5 * Math.sin(hA)).toFixed(1) + '" stroke="#2b2118" stroke-width="5" stroke-linecap="round"/>';
    o += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * 0.76 * Math.cos(mA)).toFixed(1) + '" y2="' + (cy + r * 0.76 * Math.sin(mA)).toFixed(1) + '" stroke="#ff6b6b" stroke-width="3.5" stroke-linecap="round"/>';
    o += '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#2b2118"/>';
    return o + '</svg>';
  };

  /* ---------------- interface strings ---------------- */
  MG.STR = {
    ar: {
      title: 'مغامرة الحساب', sub: 'حساب وتفاصيل — من كي جي ١ لأربع ابتدائي',
      choose: 'اختار مرحلتك', stars: 'نجوم', sound: 'الصوت', on: 'شغال', off: 'مقفول',
      back: 'رجوع', start: 'يلا نبدأ', again: 'جرّب تاني', next: 'اللي بعده', map: 'المراحل',
      question: 'سؤال', of: 'من', correct: 'إجابة صح!', wrong: 'مش صح، جرّب تاني', idle: 'فكّر وجاوب… أنا معاك',
      answer: 'الإجابة الصح:', hear: 'اسمع السؤال', type: 'اكتب الإجابة', check: 'تحقّق',
      tip: 'فاكر إيه؟', ex: 'مثال', locked: 'اقفل اللي قبله الأول', levelDone: 'خلصت المرحلة كلها!',
      result: 'خلصت التمرين', rightOf: 'إجابات صح', review: 'الأسئلة اللي غلطت فيها',
      perfect: 'كلهم صح! أنت بطل', good: 'شغل حلو جدًا', ok: 'كمّل كده وهتبقى تمام',
      streak: 'أيام متتابعة', totalStars: 'مجموع النجوم', nextLevel: 'المرحلة اللي جاية',
      allDone: 'ماشي زي الصاروخ! جرّب مرحلة أعلى', digits: 'الأرقام',
      noStations: 'مفيش حاجة هنا', clear: 'مسح', submit: 'خلاص'
    },
    en: {
      title: 'Math Adventure', sub: 'Numbers and details — KG1 to Grade 4',
      choose: 'Choose your level', stars: 'stars', sound: 'Sound', on: 'on', off: 'off',
      back: 'Back', start: "Let's go", again: 'Try again', next: 'Next', map: 'Levels',
      question: 'Question', of: 'of', correct: 'Correct!', wrong: 'Not quite, try again', idle: 'Think it through… I am with you',
      answer: 'The answer is:', hear: 'Hear the question', type: 'Type the answer', check: 'Check',
      tip: 'Remember', ex: 'Example', locked: 'Finish the one before first', levelDone: 'Level complete!',
      result: 'Round complete', rightOf: 'Correct answers', review: 'Questions to look at again',
      perfect: 'All correct! You are a star', good: 'Great work', ok: 'Keep going, you are getting there',
      streak: 'day streak', totalStars: 'total stars', nextLevel: 'Next level',
      allDone: 'Awesome! Try a higher level', digits: 'Digits',
      noStations: 'Nothing here', clear: 'Clear', submit: 'Done'
    }
  };
})(window.MG);

/* ================= levels and question generators ================= */
(function (MG) {
  'use strict';
  var U = MG.util, S = MG.svg;
  function T(ar, en) { return { ar: ar, en: en }; }

  /* q(): normalise a question. ep holds every number or word used in the
     prompt and the explanation; a value may be bilingual ({ar,en}). */
  function q(o) {
    o.ep = o.ep || {};
    if (o.a !== undefined && o.ep.ans === undefined) o.ep.ans = o.a;
    return o;
  }

  var EMO = ['apple', 'chick', 'star', 'balloon', 'berry', 'bug', 'flower', 'car', 'fish', 'orange', 'cookie', 'ball'];
  var KID = T('سارة', 'Sara'), KID2 = T('عمر', 'Omar');

  var SHAPES = [
    { k: 'circle', ar: 'دايرة', en: 'circle' },
    { k: 'square', ar: 'مربع', en: 'square' },
    { k: 'triangle', ar: 'مثلث', en: 'triangle' },
    { k: 'star', ar: 'نجمة', en: 'star' },
    { k: 'rect', ar: 'مستطيل', en: 'rectangle' },
    { k: 'heart', ar: 'قلب', en: 'heart' }
  ];
  var SHAPES3 = [
    { k: 'cube', ar: 'مكعب', en: 'cube' },
    { k: 'sphere', ar: 'كرة', en: 'sphere' },
    { k: 'cylinder', ar: 'أسطوانة', en: 'cylinder' },
    { k: 'cone', ar: 'مخروط', en: 'cone' }
  ];

  function shapeQ(list, tier) {
    var s = U.pick(list), others = list.filter(function (x) { return x.k !== s.k; });
    var opts = U.shuf([s].concat(U.shuf(others).slice(0, 3)));
    return q({
      p: T('إيه اسم الشكل ده؟', 'What is this shape?'),
      v: S.shape(s.k, 112), a: s.en,
      c: opts.map(function (x) {
        return { v: x.en, h: '<span>' + x.ar + '</span><small style="display:block;font-size:11.5px;opacity:.55">' + x.en + '</small>' };
      }),
      e: T('ده {nm}.', 'This one is a {nm}.'), ep: { nm: T(s.ar, s.en) }
    });
  }

  MG.LEVELS = [

    /* =============== KG1 =============== */
    {
      name: T('كي جي ١', 'KG 1'), art: 'sprout', col: '#ffd166', sub: T('العدّ، الأشكال، أول جمع', 'Counting, shapes, first adding'),
      stations: [
        {
          id: 'k1count', icon: 'tiles', name: T('العدّ لحد ١٠', 'Count to 10'),
          tip: T('عدّ الحاجات واحد واحد بإيدك، من الشمال لليمين.', 'Count the things one by one, touching each one.'),
          ex: T('ثلاث تفاحات = ٣', 'three apples = 3'),
          g: [function (tier) {
            var n = U.ri(1, tier === 0 ? 5 : 10), em = U.pick(EMO);
            return q({
              p: T('كام واحدة في الصورة؟', 'How many do you see?'),
              v: S.items(n, em, 30), a: n, c: U.mcq(n, U.near(n, 3, 1, 12)),
              e: T('عددنا {ans} واحدة واحدة.', 'We counted {ans}, one by one.')
            });
          }]
        },
        {
          id: 'k1match', icon: 'basket', name: T('العدد والمجموعة', 'Number and group'),
          tip: T('دوّر على المجموعة اللي فيها نفس العدد اللي مكتوب.', 'Find the group that has exactly the number you read.'),
          ex: T('٤ = أربع بالونات', '4 = four balloons'),
          g: [function (tier) {
            var n = U.ri(2, tier === 0 ? 6 : 10), em = U.pick(['chick', 'cookie', 'ball', 'berry', 'flower']);
            var d = U.near(n, 3, 1, 10), c = [{ v: n, h: S.items(n, em, 17) }], i;
            for (i = 0; i < d.length; i++) c.push({ v: d[i], h: S.items(d[i], em, 17) });
            return q({
              p: T('فين المجموعة اللي فيها {n}؟', 'Which group has {n}?'),
              ep: { n: n }, a: n, c: U.shuf(c),
              e: T('المجموعة الصح فيها {ans} بالظبط.', 'The right group has exactly {ans}.')
            });
          }]
        },
        {
          id: 'k1more', icon: 'scale', name: T('أكبر وأصغر', 'More and less'),
          tip: T('العدد الأكبر معناه حاجات أكتر. النقط هتساعدك تشوف الفرق.', 'The bigger number means more things. The dots help you see it.'),
          ex: T('٧ أكبر من ٣', '7 is more than 3'),
          g: [function (tier) {
            var a = U.ri(1, 9), b = U.ri(1, 9), big = Math.random() < 0.5;
            while (b === a) b = U.ri(1, 9);
            var ans = big ? Math.max(a, b) : Math.min(a, b);
            return q({
              p: big ? T('أنهي رقم أكبر؟', 'Which number is bigger?') : T('أنهي رقم أصغر؟', 'Which number is smaller?'),
              v: '<div class="dots">' + S.dots(a, '#ffd166') + '</div><div style="width:100%;height:8px"></div><div class="dots">' + S.dots(b, '#7fd6c2') + '</div>',
              a: ans, c: U.shuf([a, b]),
              e: big ? T('{ans} هو الأكبر.', '{ans} is the bigger one.') : T('{ans} هو الأصغر.', '{ans} is the smaller one.')
            });
          }]
        },
        {
          id: 'k1shape', icon: 'shapes', name: T('الأشكال', 'Shapes'),
          tip: T('كل شكل له اسم: دايرة، مربع، مثلث، نجمة، مستطيل، قلب.', 'Every shape has a name: circle, square, triangle, star, rectangle, heart.'),
          ex: T('الشكل اللي زي الكورة اسمه دايرة', 'a round shape like a ball is a circle'),
          g: [function (tier) { return shapeQ(tier === 0 ? SHAPES.slice(0, 4) : SHAPES, tier); }]
        },
        {
          id: 'k1add', icon: 'plus', name: T('أول جمع', 'First adding'),
          tip: T('الجمع معناه نضم المجموعتين مع بعض ونعدّهم كلهم.', 'Adding means putting the two groups together and counting them all.'),
          ex: T('٢ + ٣ = ٥', '2 + 3 = 5'),
          g: [function (tier) {
            var a = U.ri(1, tier === 0 ? 3 : 5), b = U.ri(1, tier === 0 ? 2 : 4), em = U.pick(EMO), n = a + b;
            return q({
              p: T('{a} + {b} = ؟', '{a} + {b} = ?'), ep: { a: a, b: b },
              v: S.items(a, em, 26) + '<span style="font-size:24px;font-weight:900;color:#ff7a5c;margin:0 6px">+</span>' + S.items(b, em, 26),
              a: n, c: U.mcq(n, U.near(n, 3, 1, 12)),
              e: T('عدّناهم كلهم: {a} و{b} يبقوا {ans}.', 'We counted them all: {a} and {b} make {ans}.')
            });
          }]
        }
      ]
    },

    /* =============== KG2 =============== */
    {
      name: T('كي جي ٢', 'KG 2'), art: 'chick', col: '#ffb74d', sub: T('لحد ٢٠، جمع وطرح، أنماط', 'Up to 20, add, subtract, patterns'),
      stations: [
        {
          id: 'k2count', icon: 'ten', name: T('العدّ لحد ٢٠', 'Count to 20'),
          tip: T('كل صندوق فيه ١٠ خانات. املا عشرة كاملة وبعدها عدّ الباقي.', 'Each frame holds 10. Fill a full ten, then count the rest.'),
          ex: T('١٠ + ٤ = ١٤', '10 + 4 = 14'),
          g: [function (tier) {
            var n = U.ri(1, 10), em = U.pick(EMO);
            return q({
              p: T('كام واحدة في الصندوق؟', 'How many are in the frame?'),
              v: S.frame(n, em), a: n, c: U.mcq(n, U.near(n, 3, 1, 12)),
              e: T('عددنا {ans} في الخانات.', 'We counted {ans} in the frame.')
            });
          }, function (tier) {
            var n = U.ri(11, 20), em = U.pick(EMO);
            return q({
              p: T('كام واحدة في الصندوقين؟', 'How many in the two frames?'),
              v: S.frame(10, em) + '<div style="width:100%;height:6px"></div>' + S.frame(n - 10, em),
              a: n, c: U.mcq(n, U.near(n, 3, 9, 22)),
              e: T('عشرة كاملة و{r} زيادة، يبقوا {ans}.', 'One full ten and {r} more make {ans}.'), ep: { r: n - 10 }
            });
          }]
        },
        {
          id: 'k2add', icon: 'plus', name: T('الجمع لحد ١٠', 'Add within 10'),
          tip: T('ابدأ من العدد الكبير وعدّ الزيادة على صوابعك.', 'Start from the bigger number and count on.'),
          ex: T('٦ + ٣ = ٩', '6 + 3 = 9'),
          g: [function (tier) {
            var a = U.ri(1, 6), b = U.ri(1, Math.min(9 - a, tier === 0 ? 3 : 6)), n = a + b;
            return q({
              p: T('{a} + {b} = ؟', '{a} + {b} = ?'), ep: { a: a, b: b },
              v: S.dots(a, '#ffd166') + '<span style="font-size:20px;font-weight:900;color:#ff7a5c;margin:0 8px">+</span>' + S.dots(b, '#7fd6c2'),
              a: n, c: U.mcq(n, U.near(n, 3, 2, 12)),
              e: T('لو بدأت من {a} وعدّيت {b} توصل لـ {ans}.', 'Start at {a} and count on {b} to reach {ans}.')
            });
          }]
        },
        {
          id: 'k2sub', icon: 'minus', name: T('الطرح لحد ١٠', 'Subtract within 10'),
          tip: T('الطرح معناه نشيل. اللي لونه باهت هو اللي اتشال.', 'Subtracting means taking away. The faded ones were taken.'),
          ex: T('٨ − ٣ = ٥', '8 − 3 = 5'),
          g: [function (tier) {
            var a = U.ri(3, 10), b = U.ri(1, a - 1), n = a - b, em = U.pick(EMO), i, v = '';
            for (i = 0; i < a; i++) v += '<span class="obj" style="' + (i >= n ? 'opacity:.22' : '') + '">' + A.obj(em, 26) + '</span>';
            return q({
              p: T('{a} − {b} = ؟', '{a} − {b} = ?'), ep: { a: a, b: b }, v: v,
              a: n, c: U.mcq(n, U.near(n, 3, 0, 11)),
              e: T('كان في {a}، شيلنا {b}، فاضل {ans}.', 'We had {a}, took away {b}, and {ans} are left.')
            });
          }]
        },
        {
          id: 'k2order', icon: 'order', name: T('اللي قبل واللي بعد', 'Before and after'),
          tip: T('الترتيب ماشي ١ ٢ ٣ ٤ ٥… كل رقم قبله بواحد.', 'Counting goes 1 2 3 4 5… each number is one more than the one before.'),
          ex: T('٦ ٧ ٨ ٩', '6 7 8 9'),
          g: [function (tier) {
            var a = U.ri(2, tier === 0 ? 9 : 19), up = Math.random() < 0.5;
            var ans = up ? a + 1 : a - 1;
            return q({
              p: up ? T('إيه الرقم اللي بعد {a}؟', 'What comes after {a}?') : T('إيه الرقم اللي قبل {a}؟', 'What comes before {a}?'),
              ep: { a: a }, a: ans, c: U.mcq(ans, U.near(ans, 3, 0, 22)),
              e: T('الترتيب: {a} وبعده {ans}.', 'In order: {a}, then {ans}.')
            });
          }, function (tier) {
            var st = U.ri(1, 10), k = U.ri(2, 5);
            return q({
              p: T('كمّل النمط: {s}', 'Finish the pattern: {s}'),
              ep: { s: { seq: [st, st + k, st + 2 * k, '؟'] } }, a: st + 3 * k,
              c: U.mcq(st + 3 * k, U.near(st + 3 * k, 3, 1, 40)),
              e: T('كل مرة بنزيد {k}، فالرقم اللي بعده {ans}.', 'Each step adds {k}, so the next number is {ans}.'), ep2: { k: k }
            });
          }]
        },
        {
          id: 'k2pattern', icon: 'pattern', name: T('الأنماط والأشكال', 'Patterns and shapes'),
          tip: T('بص على التكرار: لو الشكل بيعيد نفسه، كمّل بنفس الطريقة.', 'Look at the repeat: if the shapes repeat, carry on the same way.'),
          ex: T('أحمر، أزرق، أحمر، أزرق…', 'red, blue, red, blue…'),
          g: [function (tier) {
            var pool = ['#ef5350', '#42a5f5', '#ffca28', '#66bb6a', '#ab47bc'], a = U.pick(pool), b = U.pick(pool.filter(function (x) { return x !== a; }));
            var seq = [a, b, a, b, a], rest = U.shuf(pool.filter(function (x) { return x !== a && x !== b; })).slice(0, 2);
            return q({
              p: T('إيه الشكل اللي بعده؟', 'What comes next?'),
              v: seq.map(function (x) { return S.dot(x, 30); }).join('') + '<span class="obj" style="opacity:.3">' + S.dot('#cbb9a6', 30) + '</span>',
              a: b, c: U.shuf([a, b].concat(rest)).map(function (x) { return { v: x, h: S.dot(x, 30) }; }),
              e: T('النمط بيعيد نفسه، فالبعد كده {ans}.', 'The pattern repeats, so the next one is {ans}.')
            });
          }, function (tier) { return shapeQ(SHAPES, tier); }]
        }
      ]
    },

    /* =============== Grade 1 =============== */
    {
      name: T('أولى ابتدائي', 'Grade 1'), art: 'rocket', col: '#3fa9f5', sub: T('جمع وطرح ٢٠، عشرات وآحاد، ساعة', 'Add and subtract to 20, tens, clock'),
      stations: [
        {
          id: 'g1add', icon: 'plus', name: T('الجمع لحد ٢٠', 'Add within 20'),
          tip: T('كمّل للعشرة الأول: ٨ + ٥ = ٨ + ٢ + ٣ = ١٣.', 'Make ten first: 8 + 5 = 8 + 2 + 3 = 13.'),
          ex: T('٩ + ٦ = ١٥', '9 + 6 = 15'),
          g: [function (tier) {
            var a = U.ri(2, 9), b = U.ri(tier === 0 ? 1 : 4, 9), n = a + b;
            return q({
              p: T('{a} + {b} = ؟', '{a} + {b} = ?'), ep: { a: a, b: b }, a: n, pad: true,
              e: T('{a} + {b} = {ans}. {a} محتاج {k} عشان يكمّل عشرة، والباقي {r}.',
                '{a} + {b} = {ans}. {a} needs {k} to make ten, and {r} is left.'), ep2: { k: 10 - a, r: b - (10 - a) }
            });
          }]
        },
        {
          id: 'g1sub', icon: 'minus', name: T('الطرح لحد ٢٠', 'Subtract within 20'),
          tip: T('انزل للعشرة الأول، وبعدين اشيل الباقي.', 'Go down to ten first, then take away the rest.'),
          ex: T('١٥ − ٧ = ٨', '15 − 7 = 8'),
          g: [function (tier) {
            var a = U.ri(tier === 0 ? 5 : 11, 20), b = U.ri(1, Math.min(9, a - 1));
            return q({
              p: T('{a} − {b} = ؟', '{a} − {b} = ?'), ep: { a: a, b: b }, a: a - b, pad: true,
              e: T('{a} − {b} = {ans}. من {a} نشيل {b} يفضل {ans}.', '{a} − {b} = {ans}.')
            });
          }]
        },
        {
          id: 'g1tens', icon: 'ten', name: T('العشرات والآحاد', 'Tens and ones'),
          tip: T('٢٤ معناها عشرتين و٤ آحاد: ٢٠ + ٤.', '24 means two tens and 4 ones: 20 + 4.'),
          ex: T('٣٠ + ٧ = ٣٧', '30 + 7 = 37'),
          g: [function (tier) {
            var t = U.ri(1, 9), o = U.ri(1, 9), n = t * 10 + o;
            if (Math.random() < 0.5) {
              return q({
                p: T('{t} عشرات و {o} آحاد = ؟', '{t} tens and {o} ones = ?'), ep: { t: t, o: o }, a: n, pad: true,
                e: T('{t} عشرات يعني {tt}، وزوّد {o} يبقى {ans}.', '{t} tens is {tt}, plus {o} ones makes {ans}.'), ep2: { tt: t * 10 }
              });
            }
            return q({
              p: T('{n} فيها كام عشرة؟', 'How many tens are in {n}?'), ep: { n: n }, a: t,
              c: U.mcq(t, U.near(t, 3, 1, 9)),
              e: T('{n} فيها {t} عشرات و{o} آحاد.', '{n} has {t} tens and {o} ones.'), ep2: { o: o, t: t }
            });
          }]
        },
        {
          id: 'g1skip', icon: 'steps', name: T('العدّ بالقفز', 'Skip counting'),
          tip: T('بنقفز ٢ أو ٥ أو ١٠ في كل مرة. عدّ بصوت عالي واسمع الفرق.', 'We jump by 2, 5 or 10 each time. Say it out loud and hear the step.'),
          ex: T('٥ ١٠ ١٥ ٢٠', '5 10 15 20'),
          g: [function (tier) {
            var k = U.pick(tier === 0 ? [2, 10] : [2, 3, 5, 10]);
            var st = k * U.ri(1, 5);
            return q({
              p: T('كمّل: {s}', 'Continue: {s}'),
              ep: { s: { seq: [st, st + k, st + 2 * k, '؟'] } }, a: st + 3 * k,
              c: U.mcq(st + 3 * k, U.near(st + 3 * k, 3, 0, 110, k)),
              e: T('بنقفز {k} كل مرة، فالرقم اللي بعده {ans}.', 'We jump by {k} each time, so the next number is {ans}.'), ep2: { k: k }
            });
          }]
        },
        {
          id: 'g1word', icon: 'book', name: T('مسائل كلامية', 'Word problems'),
          tip: T('اقرا المسألة مرتين. "زيادة" أو "مع" معناها جمع، و"أدّى" أو "أكل" معناها طرح.', 'Read the problem twice. "More" or "and" means add; "gave away" or "ate" means subtract.'),
          ex: T('٦ + ٤ = ١٠', '6 + 4 = 10'),
          g: [function (tier) {
            var items = [T('تفاحات', 'apples'), T('بالونات', 'balloons'), T('حلويات', 'sweets'), T('أقلام', 'pencils'), T('كرات', 'balls')];
            var it = U.pick(items), k = Math.random() < 0.5 ? KID : KID2;
            var a = U.ri(4, 12), b = U.ri(2, 8);
            if (Math.random() < 0.5) {
              return q({
                p: T('عند {k} {a} {it}، واتضاف {b} كمان. المجموع بقى كام؟', '{k} has {a} {it} and gets {b} more. How many now?'),
                ep: { k: k, it: it, a: a, b: b }, a: a + b, pad: true,
                e: T('أخدت زيادة، فبنجمع: {a} + {b} = {ans}.', 'More means add: {a} + {b} = {ans}.')
              });
            }
            if (b >= a) b = a - 1;
            if (b < 1) { a = 6; b = 2; }
            return q({
              p: T('عند {k} {a} {it}، واتاخد منهم {b}. فاضل كام؟', '{k} has {a} {it} and gives {b} away. How many are left?'),
              ep: { k: k, it: it, a: a, b: b }, a: a - b, pad: true,
              e: T('أدّى منها، فبنطرح: {a} − {b} = {ans}.', 'Giving away means subtract: {a} − {b} = {ans}.')
            });
          }]
        },
        {
          id: 'g1clock', icon: 'clock', name: T('الساعة', 'The clock'),
          tip: T('العقرب القصير بيقول الساعة، والطويل بيقول الدقايق. لو على ٦ يبقى نص.', 'The short hand shows the hour, the long one the minutes. On 6 means half past.'),
          ex: T('الساعة ٣ بالظبط', "3 o'clock"),
          g: [function (tier) {
            var hh = U.ri(1, 12), mm = tier === 0 ? 0 : U.pick([0, 30]);
            var mk = function (h, m) { return 'h' + h + (m ? ':30' : ''); };
            var ans = mk(hh, mm);
            var opts = [ans, mk(hh % 12 + 1, mm), mk(hh, mm ? 0 : 30), mk(hh % 12 + 1, mm ? 0 : 30)];
            var uniq = [], i;
            for (i = 0; i < opts.length; i++) if (uniq.indexOf(opts[i]) < 0) uniq.push(opts[i]);
            var lab = function (v) {
              var p = v.slice(1).split(':'), h = +p[0], m = p[1] ? +p[1] : 0;
              return m === 0 ? T(h + ' بالظبط', h + " o'clock") : T(h + ' و نص', 'half past ' + h);
            };
            return q({
              p: T('الساعة كام؟', 'What time is it?'),
              v: S.clock(hh, mm, 150), a: ans,
              c: U.shuf(uniq).map(function (v) {
                var L = lab(v);
                return { v: v, h: '<span>' + L.ar + '</span><small style="display:block;font-size:11px;opacity:.55">' + L.en + '</small>' };
              }),
              e: T('الساعة {t}.', 'It is {t}.'), ep: { t: lab(ans) }
            });
          }]
        }
      ]
    },

    /* =============== Grade 2 =============== */
    {
      name: T('تانية ابتدائي', 'Grade 2'), art: 'balloon', col: '#2fb27a', sub: T('لحد ١٠٠، الضرب، النقود، المحيط', 'To 100, times tables, money, perimeter'),
      stations: [
        {
          id: 'g2add', icon: 'plus', name: T('جمع وطرح لحد ١٠٠', 'Add and subtract to 100'),
          tip: T('اجمع العشرات مع العشرات والآحاد مع الآحاد. لو الآحاد عدّت ٩ بناخد عشرة.', 'Add tens to tens and ones to ones. If the ones pass 9, carry a ten.'),
          ex: T('٢٧ + ١٥ = ٤٢', '27 + 15 = 42'),
          g: [function (tier) {
            var add = Math.random() < 0.55, a, b, n;
            if (add) {
              a = U.ri(12, 68); b = U.ri(11, 99 - a); n = a + b;
              return q({
                p: T('{a} + {b} = ؟', '{a} + {b} = ?'), ep: { a: a, b: b }, a: n, pad: true,
                e: T('{a} + {b} = {ans}. العشرات {t1}+{t2} والآحاد {o1}+{o2}.', '{a} + {b} = {ans}.'),
                ep2: { t1: Math.floor(a / 10) * 10, t2: Math.floor(b / 10) * 10, o1: a % 10, o2: b % 10 }
              });
            }
            a = U.ri(30, 99); b = U.ri(11, a - 5); n = a - b;
            return q({
              p: T('{a} − {b} = ؟', '{a} − {b} = ?'), ep: { a: a, b: b }, a: n, pad: true,
              e: T('{a} − {b} = {ans}. اطرح العشرات الأول وبعدين الآحاد.', '{a} − {b} = {ans}. Take the tens away first, then the ones.')
            });
          }]
        },
        {
          id: 'g2mult', icon: 'times', name: T('الضرب ٢ و٥ و١٠', 'Times 2, 5 and 10'),
          tip: T('الضرب جمع متكرر: ٤ × ٥ يعني ٥ + ٥ + ٥ + ٥.', 'Multiplying is repeated adding: 4 × 5 means 5 + 5 + 5 + 5.'),
          ex: T('٦ × ٥ = ٣٠', '6 × 5 = 30'),
          g: [function (tier) {
            var k = U.pick([2, 5, 10]), a = U.ri(2, 9), n = a * k;
            return q({
              p: T('{a} × {k} = ؟', '{a} × {k} = ?'), ep: { a: a, k: k }, a: n, pad: true,
              e: T('{a} × {k} = {ans}، يعني {k} اتكررت {a} مرات.', '{a} × {k} = {ans}, that is {k} taken {a} times.')
            });
          }]
        },
        {
          id: 'g2div', icon: 'divide', name: T('القسمة بالتوزيع', 'Sharing and dividing'),
          tip: T('القسمة توزيع بالتساوي. ١٢ على ٣ يعني نقسّمهم ٣ مجموعات متساوية.', 'Dividing is sharing equally. 12 ÷ 3 means three equal groups.'),
          ex: T('١٢ ÷ ٣ = ٤', '12 ÷ 3 = 4'),
          g: [function (tier) {
            var b = U.ri(2, tier === 0 ? 3 : 5), n = U.ri(2, 6), a = b * n, em = U.pick(EMO), v = '', i, j;
            for (i = 0; i < b; i++) { v += '<div class="grp">'; for (j = 0; j < n; j++) v += A.obj(em, 20); v += '</div>'; }
            return q({
              p: T('{a} ÷ {b} = ؟', '{a} ÷ {b} = ?'), ep: { a: a, b: b }, v: '<div class="groups">' + v + '</div>', a: n,
              c: U.mcq(n, U.near(n, 3, 1, 9)),
              e: T('{a} على {b} مجموعات = {ans} في كل مجموعة.', '{a} shared into {b} groups is {ans} in each group.')
            });
          }]
        },
        {
          id: 'g2money', icon: 'coin', name: T('النقود', 'Money'),
          tip: T('الشيكارة والجنيه زي الوحدات: اجمع أو اطرح عادي، وبعدين حط اسم العملة.', 'Money adds and subtracts like normal numbers. Just watch the change.'),
          ex: T('٥٠ − ٢٥ = ٢٥', '50 − 25 = 25'),
          g: [function (tier) {
            var cur = T('جنيه', 'pounds'), a, b;
            if (Math.random() < 0.5) {
              a = U.ri(2, 9) * 10; b = U.ri(2, 9) * 5;
              return q({
                p: T('عند {k} {a} {cur}، واتضاف {b} {cur} كمان. بقى كام؟', '{k} has {a} {cur} and gets {b} more. How much now?'),
                ep: { k: U.pick([KID, KID2]), a: a, b: b, cur: cur }, a: a + b, pad: true,
                e: T('{a} + {b} = {ans} {cur}.', '{a} + {b} = {ans} {cur}.')
              });
            }
            a = U.ri(5, 10) * 10; b = U.ri(2, 8) * 5;
            return q({
              p: T('عند {k} {a} {cur}، واتصرف {b} {cur} في حاجة. فاضل كام؟', '{k} has {a} {cur} and spends {b} {cur} on something. How much is left?'),
              ep: { k: U.pick([KID, KID2]), a: a, b: b, cur: cur }, a: a - b, pad: true,
              e: T('{a} − {b} = {ans} {cur}.', '{a} − {b} = {ans} {cur}.')
            });
          }]
        },
        {
          id: 'g2peri', icon: 'ruler', name: T('المحيط', 'Perimeter'),
          tip: T('المحيط هو طول الخط اللي حوالين الشكل. بنجمع الأضلاع الأربعة.', 'Perimeter is the distance all the way round. Add the four sides.'),
          ex: T('محيط ٣×٤ = ١٤', 'Perimeter of 3×4 = 14'),
          g: [function (tier) {
            var w = U.ri(2, tier === 0 ? 6 : 12), h = U.ri(2, tier === 0 ? 5 : 9);
            return q({
              p: T('كام محيط المستطيل ده؟', 'What is the perimeter of this rectangle?'),
              v: S.rectSides(w, h, 168), a: 2 * (w + h), pad: true,
              e: T('المحيط = ({w} + {h}) × ٢ = {ans}.', 'Perimeter = ({w} + {h}) × 2 = {ans}.'), ep: { w: w, h: h }
            });
          }]
        },
        {
          id: 'g2pat', icon: 'steps', name: T('الأنماط العددية', 'Number patterns'),
          tip: T('بص على الفرق بين كل رقم واللي بعده، هتلاقي نفس الخطوة.', 'Look at the gap between numbers. It stays the same.'),
          ex: T('٣ ٦ ٩ ١٢', '3 6 9 12'),
          g: [function (tier) {
            var k = U.ri(2, tier === 0 ? 5 : 10), st = k * U.ri(1, 4);
            return q({
              p: T('كمّل: {s}', 'Continue: {s}'),
              ep: { s: { seq: [st, st + k, st + 2 * k, '؟'] } }, a: st + 3 * k,
              c: U.mcq(st + 3 * k, U.near(st + 3 * k, 3, 0, 120, k)),
              e: T('الخطوة {k} كل مرة، فاللي بعده {ans}.', 'The step is {k} each time, so the next one is {ans}.'), ep2: { k: k }
            });
          }, function (tier) {
            var k = U.ri(2, 5), st = k * U.ri(2, 5);
            var seq = [st, st + k, st + 2 * k, st + 3 * k], mi = U.ri(1, 2);
            return q({
              p: T('إيه الرقم الناقص: {s}', 'What is the missing number: {s}'),
              ep: { s: { seq: seq.map(function (x, i) { return i === mi ? '؟' : x; }) } },
              a: seq[mi], c: U.mcq(seq[mi], U.near(seq[mi], 3, 0, 120, k)),
              e: T('الخطوة {k}، فالرقم الناقص {ans}.', 'The step is {k}, so the missing number is {ans}.'), ep2: { k: k }
            });
          }]
        }
      ]
    },

    /* =============== Grade 3 =============== */
    {
      name: T('تالتة ابتدائي', 'Grade 3'), art: 'trophy', col: '#9575cd', sub: T('جداول الضرب، الكسور، المساحة', 'Times tables, fractions, area'),
      stations: [
        {
          id: 'g3table', icon: 'times', name: T('جداول الضرب', 'Times tables'),
          tip: T('لو نسيت جدول ٧، اجمعه: ٧×٦ = ٧×٥ + ٧ = ٤٢.', 'If a table slips, build it: 7×6 = 7×5 + 7 = 42.'),
          ex: T('٧ × ٨ = ٥٦', '7 × 8 = 56'),
          g: [function (tier) {
            var a = U.ri(2, 10), b = U.ri(tier === 0 ? 2 : 3, 10);
            return q({
              p: T('{a} × {b} = ؟', '{a} × {b} = ?'), ep: { a: a, b: b }, a: a * b, pad: true,
              e: T('{a} × {b} = {ans}.', '{a} × {b} = {ans}.')
            });
          }]
        },
        {
          id: 'g3div', icon: 'divide', name: T('القسمة', 'Division'),
          tip: T('القسمة عكس الضرب. لو ٦×٤=٢٤ يبقى ٢٤÷٤=٦.', 'Division undoes multiplying. If 6×4=24 then 24÷4=6.'),
          ex: T('٢٤ ÷ ٤ = ٦', '24 ÷ 4 = 6'),
          g: [function (tier) {
            var b = U.ri(2, 9), a = U.ri(2, 9), n = a * b;
            return q({
              p: T('{n} ÷ {b} = ؟', '{n} ÷ {b} = ?'), ep: { n: n, b: b }, a: a, pad: true,
              e: T('{n} ÷ {b} = {ans}، لأن {b} × {ans} = {n}.', '{n} ÷ {b} = {ans}, because {b} × {ans} = {n}.')
            });
          }]
        },
        {
          id: 'g3frac', icon: 'pie', name: T('الكسور', 'Fractions'),
          tip: T('الرقم اللي تحت (المقام) بيقول اتقسمت لكام جزء، واللي فوق (البسط) بيقول خدنا كام جزء.', 'The bottom number says how many equal parts, the top says how many we took.'),
          ex: T('١/٢ من ٨ = ٤', '1/2 of 8 = 4'),
          g: [function (tier) {
            var den = U.pick([2, 3, 4, 5, 6, 8]), num = U.ri(1, den - 1), kind = Math.random() < 0.5 ? 'pie' : 'bar';
            var opts = [{ v: num + '/' + den, frac: [num, den] }];
            var pool = [], dd, nn;
            for (dd = 2; dd <= 8; dd++) for (nn = 1; nn < dd; nn++) if (nn / dd !== num / den) pool.push([nn, dd]);
            pool = U.shuf(pool);
            var i = 0;
            while (opts.length < 4 && i < pool.length) {
              var p = pool[i]; i++;
              if (opts.some(function (o) { return o.frac[0] / o.frac[1] === p[0] / p[1]; })) continue;
              opts.push({ v: p[0] + '/' + p[1], frac: p });
            }
            return q({
              p: T('إيه الكسر الملوّن؟', 'Which fraction is shaded?'),
              v: S.fraction(num, den, kind, 118), a: num + '/' + den, c: U.shuf(opts),
              e: T('الشكل اتقسم {den} أجزاء وملوّن {num}، يبقى الكسر {f}.', 'The shape has {den} parts and {num} are shaded, so the fraction is {f}.'),
              ep: { den: den, num: num, f: { frac: [num, den] } }
            });
          }, function (tier) {
            var den = U.pick([2, 3, 4, 5]), num = 1, whole = den * U.ri(2, 6);
            return q({
              p: T('{f} من {n} = ؟', '{f} of {n} = ?'), ep: { f: { frac: [num, den] }, n: whole }, a: whole / den, pad: true,
              e: T('{n} ÷ {den} = {ans}.', '{n} ÷ {den} = {ans}.'), ep2: { den: den }
            });
          }, function (tier) {
            var den = U.ri(3, 8), a = U.ri(1, den - 1), b = U.ri(1, den - 1);
            while (b === a) b = U.ri(1, den - 1);
            var ans = Math.max(a, b), small = Math.min(a, b);
            return q({
              p: T('أنهي كسر أكبر؟', 'Which fraction is bigger?'),
              a: ans + '/' + den,
              c: [{ v: ans + '/' + den, frac: [ans, den] }, { v: small + '/' + den, frac: [small, den] }],
              e: T('المقام زي بعضه، فالأكبر هو اللي بسطه أكبر: {f}.', 'Same bottom number, so the bigger top number wins: {f}.'), ep: { f: { frac: [ans, den] } }
            });
          }]
        },
        {
          id: 'g3place', icon: 'tiles', name: T('الأعداد والتقريب', 'Place value and rounding'),
          tip: T('٤٧٢: الـ٢ آحاد، الـ٧ عشرات، الـ٤ مئات. التقريب: ٥ وأكبر ترفع، وأقل من ٥ تنزّل.', 'In 472 the 2 is ones, the 7 is tens, the 4 is hundreds. Rounding: 5 or more rounds up.'),
          ex: T('٤٧ لأقرب عشرة = ٥٠', '47 to the nearest ten = 50'),
          g: [function (tier) {
            if (Math.random() < 0.5) {
              var h = U.ri(1, 9), t = U.ri(1, 9), o = U.ri(1, 9), n = h * 100 + t * 10 + o;
              var pos = U.pick(['h', 't', 'o']);
              var dg = pos === 'h' ? h : pos === 't' ? t : o;
              var val = pos === 'h' ? h * 100 : pos === 't' ? t * 10 : o;
              return q({
                p: T('في العدد {n}، إيه قيمة الرقم {dg}؟', 'In {n}, what is the value of the digit {dg}?'),
                ep: { n: n, dg: dg }, a: val, c: U.mcq(val, [dg, dg * 10, dg * 100, dg * 1000].filter(function (x) { return x !== val; }).slice(0, 3)),
                e: T('الرقم {dg} قيمته {ans} في المكان ده.', 'The digit {dg} is worth {ans} there.'), ep2: {}
              });
            }
            var toHundred = Math.random() < 0.4;
            var base = toHundred ? U.ri(1, 9) * 100 + U.ri(0, 99) : U.ri(10, 99);
            var step = toHundred ? 100 : 10;
            var ans = Math.round(base / step) * step;
            return q({
              p: toHundred ? T('قرّب {n} لأقرب مية.', 'Round {n} to the nearest hundred.') : T('قرّب {n} لأقرب عشرة.', 'Round {n} to the nearest ten.'),
              ep: { n: base }, a: ans, pad: true,
              e: T('{n} أقرب لـ {ans} من أي رقم تاني.', '{n} is closer to {ans} than to any other one.')
            });
          }]
        },
        {
          id: 'g3area', icon: 'grid', name: T('المساحة والمحيط', 'Area and perimeter'),
          tip: T('المساحة = الطول × العرض (اللي جوه). المحيط = مجموع الأضلاع (اللي حوالين).', 'Area = length × width (the inside). Perimeter = all the sides added (the edge).'),
          ex: T('مساحة ٤×٥ = ٢٠', 'Area of 4×5 = 20'),
          g: [function (tier) {
            var w = U.ri(2, tier === 0 ? 7 : 12), h = U.ri(2, tier === 0 ? 6 : 10);
            var area = Math.random() < 0.5;
            return q({
              p: area ? T('كام مساحة المستطيل؟', 'What is the area of the rectangle?') : T('كام محيط المستطيل؟', 'What is the perimeter of the rectangle?'),
              v: S.rectSides(w, h, 172), a: area ? w * h : 2 * (w + h), pad: true,
              e: area ? T('المساحة = {w} × {h} = {ans}.', 'Area = {w} × {h} = {ans}.') : T('المحيط = ({w}+{h}) × ٢ = {ans}.', 'Perimeter = ({w}+{h}) × 2 = {ans}.'),
              ep: { w: w, h: h }
            });
          }]
        },
        {
          id: 'g3two', icon: 'bulb', name: T('مسائل بخطوتين', 'Two-step problems'),
          tip: T('خد المسألة خطوة خطوة: احسب الأول، وبعدين اعمل العملية التانية.', 'Take it one step at a time: work out the first part, then the second.'),
          ex: T('٣×٦=١٨، ١٨−٤=١٤', '3×6=18, 18-4=14'),
          g: [function (tier) {
            var boxes = U.ri(2, 6), each = U.ri(3, 9), used = U.ri(2, 6);
            if (Math.random() < 0.5) {
              var price = U.pick([5, 10, 15]);
              return q({
                p: T('عند {k} {n} صناديق، في كل صندوق {each} أقلام، واتاخد منهم {used} قلم. فاضل كام قلم؟',
                  '{k} has {n} boxes with {each} pencils in each, and {used} pencils are taken out. How many pencils are left?'),
                ep: { k: U.pick([KID, KID2]), n: boxes, each: each, used: used },
                a: boxes * each - used, pad: true,
                e: T('الأول {n} × {each} = {t}، وبعدين {t} − {used} = {ans}.', 'First {n} × {each} = {t}, then {t} − {used} = {ans}.'),
                ep2: { t: boxes * each }
              });
            }
            var unit = U.pick([5, 10]);
            return q({
              p: T('تمن {n} صناديق عند {k} هو {paid} جنيه، وفي كل صندوق {each} كرة. الصندوق الواحد بكام؟',
                '{n} boxes cost {k} {paid} pounds, and each box has {each} balls. How much is one box?'),
              ep: { k: U.pick([KID, KID2]), n: boxes, each: each, paid: boxes * unit },
              a: unit, pad: true,
              e: T('{paid} ÷ {n} = {ans} جنيه للصندوق.', '{paid} ÷ {n} = {ans} pounds for one box.')
            });
          }]
        }
      ]
    },

    /* =============== Grade 4 =============== */
    {
      name: T('رابعة ابتدائي', 'Grade 4'), art: 'starfill', col: '#f06292', sub: T('ضرب وقسمة كبيرة، كسور، عشرية', 'Big multiply and divide, fractions, decimals'),
      stations: [
        {
          id: 'g4mult', icon: 'times', name: T('الضرب الكبير', 'Big multiplication'),
          tip: T('اضرب الآحاد الأول، وبعدين العشرات، واجمع الناتجين.', 'Multiply the ones first, then the tens, then add both answers.'),
          ex: T('٢٣ × ٤ = ٩٢', '23 × 4 = 92'),
          g: [function (tier) {
            if (tier >= 2 && Math.random() < 0.5) {
              var x = U.ri(11, 25), y = U.ri(11, 19);
              return q({
                p: T('{x} × {y} = ؟', '{x} × {y} = ?'), ep: { x: x, y: y }, a: x * y, pad: true,
                e: T('{x} × {y} = {ans}. فكّكها: {x} × {y1} + {x} × {y2}.', '{x} × {y} = {ans}.'),
                ep2: { y1: Math.floor(y / 10) * 10, y2: y % 10 }
              });
            }
            var a = U.ri(12, 49), b = U.ri(3, 9);
            return q({
              p: T('{a} × {b} = ؟', '{a} × {b} = ?'), ep: { a: a, b: b }, a: a * b, pad: true,
              e: T('{a} × {b} = {ans}: {t1}×{b} = {p1} و{o1}×{b} = {p2}.', '{a} × {b} = {ans}: {t1}×{b} = {p1} and {o1}×{b} = {p2}.'),
              ep2: { t1: Math.floor(a / 10) * 10, o1: a % 10, p1: Math.floor(a / 10) * 10 * b, p2: (a % 10) * b }
            });
          }]
        },
        {
          id: 'g4div', icon: 'divide', name: T('القسمة والباقي', 'Division and remainder'),
          tip: T('شوف الكام مرة يقدر المقسوم عليه يدخل في الرقم، والباقي لازم يكون أصغر منه.', 'See how many times the divisor fits, and the remainder must be smaller than it.'),
          ex: T('٣٧ ÷ ٥ = ٧ والباقي ٢', '37 ÷ 5 = 7 remainder 2'),
          g: [function (tier) {
            var b = U.ri(3, 9), qt = U.ri(4, 12), r = U.ri(1, b - 1), n = b * qt + r;
            if (Math.random() < 0.5) {
              return q({
                p: T('{n} ÷ {b} = {q} والباقي كام؟', '{n} ÷ {b} = {q} remainder ?'), ep: { n: n, b: b, q: qt }, a: r,
                c: U.mcq(r, U.near(r, 3, 0, 12)),
                e: T('{b} × {q} = {p}، و{n} − {p} = {ans}.', '{b} × {q} = {p}, and {n} − {p} = {ans}.'), ep2: { p: b * qt }
              });
            }
            return q({
              p: T('كام مرة يدخل {b} في {n}؟', 'How many times does {b} go into {n}?'), ep: { n: n, b: b }, a: qt, pad: true,
              e: T('{b} × {q} = {p}، والباقي {r}.', '{b} × {q} = {p}, remainder {r}.'), ep2: { q: qt, p: b * qt, r: r }
            });
          }]
        },
        {
          id: 'g4frac', icon: 'pie', name: T('الكسور المتكافئة', 'Equivalent fractions'),
          tip: T('لو ضربت البسط والمقام في نفس الرقم، الكسر بيفضل زي ما هو.', 'Multiply the top and the bottom by the same number and the fraction stays equal.'),
          ex: T('١/٢ = ٢/٤', '1/2 = 2/4'),
          g: [function (tier) {
            if (Math.random() < 0.4) {
              var d1 = U.pick([2, 3, 4]), n1 = 1, k = U.ri(2, 4), d2 = d1 * k, n2 = n1 * k;
              return q({
                p: T('{f} = ؟ / {d2}', '{f} = ? / {d2}'), ep: { f: { frac: [n1, d1] }, d2: d2 }, a: n2,
                c: U.mcq(n2, U.near(n2, 3, 1, d2 + 2)),
                e: T('{d1} × {k} = {d2}، فنضرب البسط في {k} كمان: {ans}.', '{d1} × {k} = {d2}, so the top is multiplied by {k} too: {ans}.'), ep2: { d1: d1, k: k }
              });
            }
            if (Math.random() < 0.5) {
              var den = U.ri(4, 9), a = U.ri(1, den - 2), b = U.ri(1, den - a - 1), s = a + b;
              var addOpts = [{ v: s + '/' + den, frac: [s, den] }];
              var cands = [[s + 1, den], [s, den * 2], [a * b, den], [s + 2, den], [s - 1, den], [s + 1, den * 2]];
              for (var ci = 0; ci < cands.length && addOpts.length < 4; ci++) {
                var cp = cands[ci];
                if (cp[0] < 1) continue;
                if (addOpts.some(function (o) { return o.frac[0] / o.frac[1] === cp[0] / cp[1]; })) continue;
                addOpts.push({ v: cp[0] + '/' + cp[1], frac: cp });
              }
              return q({
                p: T('{f1} + {f2} = ؟', '{f1} + {f2} = ?'),
                ep: { f1: { frac: [a, den] }, f2: { frac: [b, den] } }, a: s + '/' + den,
                c: U.shuf(addOpts),
                e: T('المقام زي بعضه، فبنجمع البسط: {a} + {b} = {s}، يبقى {f}.', 'Same bottom, so add the tops: {a} + {b} = {s}, giving {f}.'),
                ep2: { a: a, b: b, s: s, f: { frac: [s, den] }, den: den }
              });
            }
            var p1 = U.pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]]), p2 = U.pick([[1, 5], [1, 6], [1, 8], [2, 5], [3, 8]]);
            var v1 = p1[0] / p1[1], v2 = p2[0] / p2[1];
            var bigger = v1 > v2 ? p1 : p2, smaller = v1 > v2 ? p2 : p1;
            return q({
              p: T('أنهي كسر أكبر؟', 'Which fraction is bigger?'),
              a: bigger[0] + '/' + bigger[1],
              c: U.shuf([{ v: bigger[0] + '/' + bigger[1], frac: bigger }, { v: smaller[0] + '/' + smaller[1], frac: smaller }]),
              e: T('{f} هو الأكبر.', '{f} is the bigger one.'), ep: { f: { frac: bigger } }
            });
          }]
        },
        {
          id: 'g4dec', icon: 'point', name: T('الأعداد العشرية', 'Decimals'),
          tip: T('الفاصلة بتفصل الوحدة عن الأعشار. ٢٫٣ يعني ٢ و٣ أعشار.', 'The point separates whole numbers from tenths. 2.3 is 2 and 3 tenths.'),
          ex: T('٢٫٣ + ١٫٤ = ٣٫٧', '2.3 + 1.4 = 3.7'),
          g: [function (tier) {
            if (Math.random() < 0.4) {
              var x = U.ri(10, 95) / 10, y = U.ri(10, 95) / 10;
              while (y === x) y = U.ri(10, 95) / 10;
              var hi = Math.max(x, y), lo = Math.min(x, y);
              return q({
                p: T('أنهي رقم أكبر؟', 'Which number is bigger?'), a: hi,
                c: U.shuf([hi, lo]),
                e: T('{ans} هو الأكبر.', '{ans} is the bigger one.')
              });
            }
            var a1 = U.ri(11, 59) / 10, b1 = U.ri(11, 39) / 10, add = Math.random() < 0.5;
            var res = add ? Math.round((a1 + b1) * 10) / 10 : Math.round((a1 - b1) * 10) / 10;
            if (res < 0) { a1 = b1 + 1.5; res = Math.round((a1 - b1) * 10) / 10; }
            return q({
              p: add ? T('{a} + {b} = ؟', '{a} + {b} = ?') : T('{a} − {b} = ؟', '{a} − {b} = ?'),
              ep: { a: a1, b: b1 }, a: res, pad: true, dec: true,
              e: T('{a} {op} {b} = {ans}.', '{a} {op} {b} = {ans}.'), ep2: { op: add ? '+' : '−' }
            });
          }]
        },
        {
          id: 'g4fac', icon: 'puzzle', name: T('العوامل والمضاعفات', 'Factors and multiples'),
          tip: T('العامل بيقسم الرقم من غير باقي. المضاعف بيتضرب. الأولي مش بيتقسم غير على ١ ونفسه.', 'A factor divides exactly. A multiple is the times table. A prime only divides by 1 and itself.'),
          ex: T('عوامل ١٢: ١ ٢ ٣ ٤ ٦ ١٢', 'factors of 12: 1 2 3 4 6 12'),
          g: [function (tier) {
            var mode = U.ri(0, 2), i;
            if (mode === 0) {
              var n = U.ri(12, 48), divs = [], cand = U.ri(2, 9);
              for (i = 2; i <= 9; i++) if (n % i === 0) divs.push(i);
              if (!divs.length) { n = 24; divs = [2, 3, 4, 6, 8]; }
              var ans = U.pick(divs), others = [];
              for (i = 2; i <= 9 && others.length < 3; i++) if (n % i !== 0) others.push(i);
              return q({
                p: T('أنهي رقم يقسم {n} من غير باقي؟', 'Which number divides {n} exactly?'),
                ep: { n: n }, a: ans, c: U.shuf([ans].concat(others.slice(0, 3))),
                e: T('{n} ÷ {ans} = {q} من غير باقي.', '{n} ÷ {ans} = {q} with nothing left.'), ep2: { q: n / ans }
              });
            }
            if (mode === 1) {
              var m = U.ri(2, 9), st = m;
              var seq = [st, st + m, st + 2 * m, st + 3 * m];
              return q({
                p: T('كمّل مضاعفات {m}: {s}', 'Multiples of {m}: {s}'),
                ep: { m: m, s: { seq: seq.slice(0, 3).concat(['؟']) } }, a: seq[3],
                c: U.mcq(seq[3], U.near(seq[3], 3, 1, 60, m)),
                e: T('بنزيد {m} كل مرة، فاللي بعده {ans}.', 'We add {m} each time, so the next is {ans}.')
              });
            }
            var primes = [2, 3, 5, 7, 11, 13, 17, 19], comps = [9, 15, 21, 25, 27, 33, 35, 49];
            var p = U.pick(primes), cs = U.shuf(comps).slice(0, 3);
            return q({
              p: T('أنهي رقم أولي؟', 'Which number is prime?'),
              a: p, c: U.shuf([p].concat(cs)),
              e: T('{ans} مش بيتقسم غير على ١ ونفسه، فهو أولي.', '{ans} only divides by 1 and itself, so it is prime.')
            });
          }]
        },
        {
          id: 'g4multi', icon: 'bulb', name: T('مسائل متعددة الخطوات', 'Multi-step problems'),
          tip: T('اكتب الخطوات بالترتيب على ورقة قبل ما تحسب. المتوسط = المجموع ÷ العدد.', 'Write the steps in order first. Average = total ÷ how many.'),
          ex: T('(٨٠+٩٠+٧٠) ÷ ٣ = ٨٠', '(80+90+70) ÷ 3 = 80'),
          g: [function (tier) {
            if (Math.random() < 0.5) {
              var a = U.ri(3, 8) * 10, b = U.ri(3, 8) * 10, c = U.ri(3, 8) * 10;
              var sum = a + b + c;
              while (sum % 3 !== 0) { a += 10; sum = a + b + c; }
              return q({
                p: T('درجات {k} في ٣ اختبارات: {a} و{b} و{c}. إيه المتوسط؟', 'The scores of {k} in three tests are {a}, {b} and {c}. What is the average?'),
                ep: { k: U.pick([KID, KID2]), a: a, b: b, c: c }, a: sum / 3, pad: true,
                e: T('المجموع {s}، نقسمه على ٣ = {ans}.', 'The total is {s}; divide by 3 to get {ans}.'), ep2: { s: sum }
              });
            }
            var boxes = U.ri(4, 9), per = U.ri(6, 12), sold = U.ri(5, 20), price = U.pick([5, 10, 15]);
            return q({
              p: T('عند {k} {n} صناديق فيها {t} بيضة. اتباع {sold} بيضة بـ {price} جنيه للواحدة. المقابل كام؟',
                '{k} has {n} boxes holding {t} eggs. {sold} eggs are sold at {price} pounds each. How much do they bring in?'),
              ep: { k: U.pick([KID, KID2]), n: boxes, per: per, sold: sold, price: price, t: boxes * per },
              a: sold * price, pad: true,
              e: T('اللي بيتباع {sold} بيضة × {price} = {ans} جنيه. (العلبة كلها كانت {t} بيضة.)',
                '{sold} eggs × {price} = {ans} pounds. (All the boxes held {t} eggs.)'),
              ep2: { t: boxes * per }
            });
          }]
        }
      ]
    }
  ];
})(window.MG);
