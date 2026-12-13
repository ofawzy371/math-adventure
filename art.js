/* مغامرة الحساب — cartoon art. Every picture is inline SVG, so it draws the
   same on any phone, with no image files and no emoji font needed. */
window.MGART = (function () {
  'use strict';

  function svg(inner, size, vb) {
    var s = size || 40;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + (vb || 40) + ' ' + (vb || 40) +
      '" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  function wrap(inner, size) {
    return '<span class="obj">' + svg(inner, size) + '</span>';
  }

  /* ---------- objects used for counting ---------- */
  var OBJ = {
    apple: function () {
      return '<circle cx="14" cy="24" r="11" fill="#ef5350"/><circle cx="26" cy="24" r="11" fill="#ef5350"/>' +
        '<path d="M20 15c-1-4 1-7 4-8" stroke="#8d6e63" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M22 11c3-3 7-3 8-2 0 3-3 6-7 5z" fill="#66bb6a"/>' +
        '<ellipse cx="12" cy="20" rx="2.6" ry="3.6" fill="#fff" opacity=".45"/>';
    },
    chick: function () {
      return '<circle cx="20" cy="26" r="11" fill="#ffd23f"/><circle cx="20" cy="14" r="8" fill="#ffe066"/>' +
        '<path d="M27 12l7 3-7 3z" fill="#ff8a3d"/>' +
        '<circle cx="23" cy="12" r="1.9" fill="#3b2b1a"/>' +
        '<path d="M10 24c-3 1-4 5-4 5s4 1 6-2" fill="#f0b400"/>' +
        '<path d="M17 37l-3 2M23 37l3 2" stroke="#ff8a3d" stroke-width="2" stroke-linecap="round"/>';
    },
    star: function () {
      return '<polygon points="20,4 25,16 38,17 28,25 31,37 20,30 9,37 12,25 2,17 15,16" fill="#ffc23c"/>' +
        '<polygon points="20,9 23,17 31,18 25,23 27,31 20,26 13,31 15,23 9,18 17,17" fill="#ffd968" opacity=".7"/>';
    },
    balloon: function () {
      return '<ellipse cx="20" cy="16" rx="11" ry="13" fill="#ef5350"/>' +
        '<ellipse cx="16" cy="11" rx="3" ry="4" fill="#fff" opacity=".45"/>' +
        '<path d="M20 29l-3 4h6z" fill="#c62828"/>' +
        '<path d="M20 33c3 4-3 5 0 7" stroke="#8d6e63" stroke-width="1.6" fill="none"/>';
    },
    cookie: function () {
      return '<circle cx="20" cy="20" r="14" fill="#d7a35a"/><circle cx="20" cy="20" r="11" fill="#e8b877"/>' +
        '<circle cx="15" cy="16" r="2.2" fill="#6d4c41"/><circle cx="24" cy="15" r="2" fill="#6d4c41"/>' +
        '<circle cx="22" cy="25" r="2.4" fill="#6d4c41"/><circle cx="14" cy="25" r="1.8" fill="#6d4c41"/>';
    },
    fish: function () {
      return '<ellipse cx="19" cy="20" rx="13" ry="9" fill="#4fc3f7"/>' +
        '<path d="M32 20l7-7v14z" fill="#29b6f6"/>' +
        '<circle cx="13" cy="17" r="2" fill="#0d3b52"/>' +
        '<path d="M18 12c3 3 3 13 0 16" stroke="#0288d1" stroke-width="1.6" fill="none"/>';
    },
    flower: function () {
      var p = '', i;
      for (i = 0; i < 5; i++) {
        var a = i * 2 * Math.PI / 5 - Math.PI / 2;
        p += '<circle cx="' + (20 + 8 * Math.cos(a)).toFixed(1) + '" cy="' + (16 + 8 * Math.sin(a)).toFixed(1) + '" r="6" fill="#f06292"/>';
      }
      return p + '<circle cx="20" cy="16" r="5" fill="#ffd23f"/>' +
        '<path d="M20 22v14" stroke="#66bb6a" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M20 30c-6 0-8-3-8-3s4-3 8 1" fill="#66bb6a"/>';
    },
    car: function () {
      return '<rect x="4" y="20" width="32" height="11" rx="5" fill="#42a5f5"/>' +
        '<path d="M11 20l4-7h11l4 7z" fill="#64b5f6"/>' +
        '<rect x="16" y="14" width="8" height="6" rx="2" fill="#e3f2fd"/>' +
        '<circle cx="12" cy="32" r="4" fill="#37474f"/><circle cx="28" cy="32" r="4" fill="#37474f"/>' +
        '<circle cx="12" cy="32" r="1.6" fill="#cfd8dc"/><circle cx="28" cy="32" r="1.6" fill="#cfd8dc"/>';
    },
    bug: function () {
      return '<ellipse cx="20" cy="22" rx="11" ry="12" fill="#ef5350"/>' +
        '<circle cx="20" cy="11" r="6" fill="#37474f"/>' +
        '<path d="M20 10v24M11 20h18" stroke="#b71c1c" stroke-width="1.8"/>' +
        '<circle cx="15" cy="17" r="2" fill="#3b2b1a"/><circle cx="25" cy="17" r="2" fill="#3b2b1a"/>' +
        '<circle cx="15" cy="27" r="2" fill="#3b2b1a"/><circle cx="25" cy="27" r="2" fill="#3b2b1a"/>' +
        '<path d="M10 14l-4-4M30 14l4-4" stroke="#37474f" stroke-width="1.8" stroke-linecap="round"/>';
    },
    orange: function () {
      return '<circle cx="20" cy="22" r="13" fill="#ff9800"/><circle cx="20" cy="22" r="9" fill="#ffb74d"/>' +
        '<path d="M20 10c1-4 5-5 7-4 0 3-3 5-7 4z" fill="#66bb6a"/>' +
        '<ellipse cx="15" cy="16" rx="3" ry="4" fill="#fff" opacity=".4"/>';
    },
    berry: function () {
      return '<path d="M20 37c-8 0-13-8-12-15 1-6 6-7 12-7s11 1 12 7c1 7-4 15-12 15z" fill="#e53935"/>' +
        '<path d="M12 12c3-4 13-4 16 0-2 3-14 3-16 0z" fill="#43a047"/>' +
        '<circle cx="16" cy="18" r="1.2" fill="#fff"/><circle cx="24" cy="18" r="1.2" fill="#fff"/>' +
        '<circle cx="20" cy="24" r="1.2" fill="#fff"/><circle cx="14" cy="26" r="1.2" fill="#fff"/>' +
        '<circle cx="26" cy="26" r="1.2" fill="#fff"/>';
    },
    ball: function () {
      return '<circle cx="20" cy="20" r="14" fill="#7e57c2"/>' +
        '<path d="M6 20h28M20 6c6 8 6 20 0 28M20 6c-6 8-6 20 0 28" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>';
    },
    pencil: function () {
      return '<g transform="rotate(-35 20 20)"><rect x="16" y="4" width="8" height="24" rx="2" fill="#ffca28"/>' +
        '<path d="M16 28h8l-4 8z" fill="#ffe0b2"/><path d="M18.5 32h3l-1.5 4z" fill="#37474f"/>' +
        '<rect x="16" y="4" width="8" height="4" rx="2" fill="#ef9a9a"/></g>';
    },
    egg: function () {
      return '<ellipse cx="20" cy="22" rx="11" ry="14" fill="#fff8e1" stroke="#ffe0b2" stroke-width="1.6"/>' +
        '<ellipse cx="16" cy="17" rx="3" ry="4" fill="#fff" opacity=".9"/>';
    }
  };
  var OBJ_KEYS = ['apple', 'chick', 'star', 'balloon', 'cookie', 'fish', 'flower', 'car', 'bug', 'orange', 'berry', 'ball'];

  /* ---------- interface icons ---------- */
  var IC = {
    fox: function () {
      return '<path d="M6 12l2 12 8-5z" fill="#e8763a"/><path d="M34 12l-2 12-8-5z" fill="#e8763a"/>' +
        '<path d="M9 15l1 7 4-3z" fill="#f7c8a6"/><path d="M31 15l-1 7-4-3z" fill="#f7c8a6"/>' +
        '<ellipse cx="20" cy="24" rx="14" ry="12" fill="#f2913f"/>' +
        '<path d="M20 36c-7 0-11-5-11-9 0-3 4-4 11-4s11 1 11 4c0 4-4 9-11 9z" fill="#fff3e0"/>' +
        '<circle cx="14.5" cy="21" r="2.1" fill="#3b2b1a"/><circle cx="25.5" cy="21" r="2.1" fill="#3b2b1a"/>' +
        '<path d="M18 27h4l-2 2.6z" fill="#3b2b1a"/>' +
        '<path d="M20 29.5c-1.4 1.6-3 1.4-3.6.4M20 29.5c1.4 1.6 3 1.4 3.6.4" stroke="#3b2b1a" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
        '<circle cx="9.5" cy="26" r="2" fill="#ffb3a7" opacity=".8"/><circle cx="30.5" cy="26" r="2" fill="#ffb3a7" opacity=".8"/>';
    },
    sprout: function () {
      return '<path d="M20 34V18" stroke="#43a047" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M20 20c-9 0-12-5-12-5s7-4 12 2z" fill="#66bb6a"/>' +
        '<path d="M20 17c8 0 11-5 11-5s-6-4-11 2z" fill="#81c784"/>' +
        '<path d="M10 34h20" stroke="#8d6e63" stroke-width="3" stroke-linecap="round"/>';
    },
    rocket: function () {
      return '<path d="M20 4c6 6 8 14 8 20l-8 6-8-6c0-6 2-14 8-20z" fill="#eceff1"/>' +
        '<circle cx="20" cy="17" r="4" fill="#42a5f5"/>' +
        '<path d="M12 22l-5 8 6-1zM28 22l5 8-6-1z" fill="#ef5350"/>' +
        '<path d="M17 30h6l-3 7z" fill="#ffb300"/>';
    },
    trophy: function () {
      return '<path d="M13 7h14v9a7 7 0 0 1-14 0z" fill="#ffca28"/>' +
        '<path d="M13 9H8v3a5 5 0 0 0 5 5M27 9h5v3a5 5 0 0 1-5 5" stroke="#ffca28" stroke-width="2.4" fill="none"/>' +
        '<rect x="18" y="23" width="4" height="7" fill="#ffb300"/>' +
        '<rect x="12" y="30" width="16" height="4.5" rx="2" fill="#f9a825"/>' +
        '<path d="M20 10l1.4 2.8 3 .4-2.2 2.1.6 3-2.8-1.5-2.8 1.5.6-3-2.2-2.1 3-.4z" fill="#fff8e1"/>';
    },
    bulb: function () {
      return '<path d="M20 5a9 9 0 0 0-5 16.4V26h10v-4.6A9 9 0 0 0 20 5z" fill="#ffd54f"/>' +
        '<rect x="15" y="27" width="10" height="3" rx="1.5" fill="#b0bec5"/>' +
        '<rect x="16" y="31" width="8" height="3" rx="1.5" fill="#90a4ae"/>' +
        '<path d="M17 15c1-2 5-2 6 0" stroke="#f9a825" stroke-width="2" fill="none" stroke-linecap="round"/>';
    },
    book: function () {
      return '<path d="M4 8c5-2 11-2 16 2 5-4 11-4 16-2v24c-5-2-11-2-16 2-5-4-11-4-16-2z" fill="#fff3e0" stroke="#d7a35a" stroke-width="1.6"/>' +
        '<path d="M20 10v24" stroke="#d7a35a" stroke-width="1.6"/>' +
        '<path d="M8 15h8M8 20h8M24 15h8M24 20h8" stroke="#cfd8dc" stroke-width="1.6" stroke-linecap="round"/>';
    },
    clock: function () {
      return '<circle cx="20" cy="20" r="15" fill="#fffdf7" stroke="#2b2118" stroke-width="2.6"/>' +
        '<path d="M20 20V10M20 20l7 4" stroke="#2b2118" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="20" cy="20" r="1.8" fill="#ef5350"/>';
    },
    basket: function () {
      return '<path d="M5 16h30l-4 15H9z" fill="#c98b3f"/>' +
        '<path d="M5 16h30" stroke="#a9713a" stroke-width="3"/>' +
        '<path d="M12 16l3-9h10l3 9" stroke="#a9713a" stroke-width="2.6" fill="none"/>' +
        '<path d="M13 21v6M20 21v6M27 21v6" stroke="#8d5b2a" stroke-width="1.8" stroke-linecap="round"/>';
    },
    scale: function () {
      return '<path d="M20 7v22" stroke="#8d6e63" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M6 12h28" stroke="#8d6e63" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M6 12l-4 8h8z" fill="#4fc3f7"/><path d="M34 12l-4 8h8z" fill="#ff8a65"/>' +
        '<path d="M10 33h20" stroke="#8d6e63" stroke-width="3" stroke-linecap="round"/>';
    },
    shapes: function () {
      return '<circle cx="12" cy="26" r="8" fill="#4fc3f7"/>' +
        '<rect x="20" y="18" width="15" height="15" rx="2.5" fill="#66bb6a"/>' +
        '<path d="M20 4l8 12H12z" fill="#ffca28"/>';
    },
    plus: function () {
      return '<circle cx="20" cy="20" r="15" fill="#66bb6a"/>' +
        '<path d="M20 11v18M11 20h18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>';
    },
    minus: function () {
      return '<circle cx="20" cy="20" r="15" fill="#ef9a9a"/>' +
        '<path d="M11 20h18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/>';
    },
    times: function () {
      return '<circle cx="20" cy="20" r="15" fill="#7e57c2"/>' +
        '<path d="M14 14l12 12M26 14L14 26" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
    },
    divide: function () {
      return '<circle cx="20" cy="20" r="15" fill="#26a69a"/>' +
        '<path d="M12 20h16" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>' +
        '<circle cx="20" cy="13.5" r="2.2" fill="#fff"/><circle cx="20" cy="26.5" r="2.2" fill="#fff"/>';
    },
    order: function () {
      return '<path d="M6 14h20l-5-5M34 26H14l5 5" stroke="#5c6bc0" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    pattern: function () {
      return '<circle cx="16" cy="16" r="6" fill="#ef5350"/><circle cx="27" cy="16" r="6" fill="#42a5f5"/>' +
        '<circle cx="16" cy="27" r="6" fill="#42a5f5"/><circle cx="27" cy="27" r="6" fill="#ef5350"/>';
    },
    ten: function () {
      var h = '', i;
      for (i = 0; i < 10; i++) {
        h += '<rect x="' + (5 + (i % 5) * 6.2) + '" y="' + (12 + Math.floor(i / 5) * 8) + '" width="5" height="6.6" rx="1.2" fill="' +
          (i < 7 ? '#ffca28' : '#ffe0b2') + '"/>';
      }
      return '<rect x="3" y="9" width="34" height="22" rx="4" fill="#fff8e1" stroke="#d7a35a" stroke-width="1.6"/>' + h;
    },
    steps: function () {
      return '<rect x="5" y="24" width="8" height="10" rx="2" fill="#4fc3f7"/>' +
        '<rect x="16" y="17" width="8" height="17" rx="2" fill="#66bb6a"/>' +
        '<rect x="27" y="9" width="8" height="25" rx="2" fill="#ffca28"/>';
    },
    ruler: function () {
      return '<g transform="rotate(-30 20 20)"><rect x="4" y="15" width="32" height="10" rx="2.5" fill="#ffe082" stroke="#d7a35a" stroke-width="1.4"/>' +
        '<path d="M10 15v4M15 15v6M20 15v4M25 15v6M30 15v4" stroke="#a9713a" stroke-width="1.6"/></g>';
    },
    grid: function () {
      var h = '', i, j;
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
        h += '<rect x="' + (6 + j * 9.5) + '" y="' + (6 + i * 9.5) + '" width="8" height="8" rx="1.4" fill="' +
          ((i + j) % 2 ? '#a5d6a7' : '#66bb6a') + '"/>';
      }
      return h;
    },
    tiles: function () {
      return '<rect x="3" y="12" width="11" height="16" rx="3" fill="#ffca28"/>' +
        '<rect x="14.5" y="12" width="11" height="16" rx="3" fill="#66bb6a"/>' +
        '<rect x="26" y="12" width="11" height="16" rx="3" fill="#4fc3f7"/>' +
        '<text x="8.5" y="24" font-size="11" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">1</text>' +
        '<text x="20" y="24" font-size="11" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">2</text>' +
        '<text x="31.5" y="24" font-size="11" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">3</text>';
    },
    pie: function () {
      return '<circle cx="20" cy="20" r="15" fill="#ffe082"/>' +
        '<path d="M20 20V5a15 15 0 0 1 13 7.5z" fill="#ffca28"/>' +
        '<path d="M20 20l13 7.5A15 15 0 0 1 20 35z" fill="#ffb300"/>' +
        '<path d="M20 5v30M5 20h30" stroke="#fff" stroke-width="1.4" opacity=".7"/>';
    },
    coin: function () {
      return '<ellipse cx="20" cy="26" rx="14" ry="6" fill="#f9a825"/>' +
        '<ellipse cx="20" cy="21" rx="14" ry="6" fill="#ffca28"/>' +
        '<ellipse cx="20" cy="15" rx="14" ry="6" fill="#ffd54f"/>' +
        '<ellipse cx="20" cy="15" rx="8" ry="3" fill="#ffecb3"/>';
    },
    puzzle: function () {
      return '<path d="M6 6h12v5a4 4 0 1 0 8 0V6h8v12h-5a4 4 0 1 0 0 8h5v8H22v-5a4 4 0 1 0-8 0v5H6V22h5a4 4 0 1 0 0-8H6z" fill="#9575cd"/>';
    },
    point: function () {
      return '<rect x="2" y="12" width="36" height="17" rx="4" fill="#e3f2fd" stroke="#64b5f6" stroke-width="1.6"/>' +
        '<text x="20" y="25" font-size="12" font-weight="700" text-anchor="middle" fill="#1565c0" font-family="sans-serif">2.5</text>';
    },
    check: function () {
      return '<path d="M7 21l9 9 17-19" stroke="#2fb27a" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    speaker: function () {
      return '<path d="M6 16h6l8-6v20l-8-6H6z" fill="#e8a33d"/>' +
        '<path d="M25 14a7 7 0 0 1 0 12M29 10a12 12 0 0 1 0 20" stroke="#e8a33d" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    },
    globe: function () {
      return '<circle cx="20" cy="20" r="14" fill="#4fc3f7"/>' +
        '<path d="M6 20h28M20 6c6 8 6 20 0 28M20 6c-6 8-6 20 0 28" stroke="#fff" stroke-width="1.8" fill="none"/>';
    },
    medal: function () {
      return '<path d="M13 4l7 12 7-12" stroke="#ef5350" stroke-width="3" fill="none"/>' +
        '<circle cx="20" cy="26" r="10" fill="#ffca28"/>' +
        '<path d="M20 19l2 4 4.5.5-3.3 3 .9 4.5-4.1-2.3-4.1 2.3.9-4.5-3.3-3 4.5-.5z" fill="#fff8e1"/>';
    },
    lock: function () {
      return '<rect x="9" y="18" width="22" height="17" rx="4" fill="#b0bec5"/>' +
        '<path d="M14 18v-4a6 6 0 0 1 12 0v4" stroke="#90a4ae" stroke-width="3" fill="none"/>' +
        '<circle cx="20" cy="26" r="2.4" fill="#eceff1"/>';
    },
    flame: function () {
      return '<path d="M20 4c6 7 10 10 10 17a10 10 0 0 1-20 0c0-4 2-6 4-9 1 3 3 4 4 3 1-4 0-7 2-11z" fill="#ff8a3d"/>' +
        '<path d="M20 20c3 4 5 5 5 8a5 5 0 0 1-10 0c0-3 2-5 5-8z" fill="#ffca28"/>';
    },
    play: function () {
      return '<path d="M12 7l18 13-18 13z" fill="currentColor"/>';
    },
    refresh: function () {
      return '<path d="M31 20a11 11 0 1 1-3.4-8" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        '<path d="M31 5v8h-8" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    },
    starfill: function () {
      return '<polygon points="20,4 25,16 38,17 28,25 31,37 20,30 9,37 12,25 2,17 15,16" fill="currentColor"/>';
    },
    sound: function () {
      return '<path d="M5 16h5l7-5v18l-7-5H5z" fill="currentColor"/>' +
        '<path d="M21 15a6 6 0 0 1 0 10" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    },
    mute: function () {
      return '<path d="M5 16h5l7-5v18l-7-5H5z" fill="currentColor"/>' +
        '<path d="M22 15l7 10M29 15l-7 10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
    }
  };

  return {
    keys: OBJ_KEYS,
    obj: function (name, size) { return OBJ[name] ? wrap(OBJ[name](), size) : wrap(OBJ.star(), size); },
    objSVG: function (name, size) { return svg(OBJ[name] ? OBJ[name]() : OBJ.star(), size); },
    icon: function (name, size) { return svg(IC[name] ? IC[name]() : IC.star, size); },
    iconW: function (name, size) { return wrap(IC[name] ? IC[name]() : '', size); },
    has: function (name) { return !!OBJ[name]; },
    any: function (name, size) {
      if (IC[name]) return wrap(IC[name](), size);
      if (OBJ[name]) return wrap(OBJ[name](), size);
      return wrap(IC.bulb(), size);
    }
  };
})();
