/* 原生人物關係圖模組（S0 無劇透・依勢力背景分區・支援拖曳與日間／夜間切換重繪） */
(function () {
  var data = window.PORTAL_DATA;
  var relSvg = document.getElementById('relations-svg');
  var relTabsEl = document.getElementById('rel-tabs');
  var relNoteEl = document.getElementById('rel-note');
  var dName = document.getElementById('dossier-name');
  var dRole = document.getElementById('dossier-role');
  var dNote = document.getElementById('dossier-note');
  var dLinks = document.getElementById('dossier-links');
  if (!data || !data.relations || !relSvg || !relTabsEl) return;

  var CHARACTER_ICONS = {
    crescent_tower: function (c, a) {
      return '<path d="M-4,-11 L4,-11 L5,6 L-5,6 Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M-7,6 L7,6 L8,11 L-8,11 Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M-6,-9 A7,7 0 1,1 5,1 A5.2,5.2 0 1,0 -6,-9 Z" fill="' + a + '" fill-opacity="0.28" stroke="' + a + '" stroke-width="1.4"/>';
    },
    white_lily: function (c, a) {
      return '<path d="M0,12 L0,-2" stroke="' + c + '" stroke-width="1.6"/>' +
        '<path d="M0,-2 C-8,-6 -9,-12 -2,-13 C0,-10 0,-6 0,-2 Z" fill="' + a + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="1.4"/>' +
        '<path d="M0,-2 C8,-6 9,-12 2,-13 C0,-10 0,-6 0,-2 Z" fill="' + a + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="1.4"/>' +
        '<path d="M0,-3 C-3,-11 3,-11 0,-3 Z" fill="none" stroke="' + a + '" stroke-width="1.4"/>' +
        '<path d="M-6,5 C-2,2 0,4 0,7 M6,5 C2,2 0,4 0,7" fill="none" stroke="' + c + '" stroke-width="1.3"/>';
    },
    halo_cross: function (c, a) {
      return '<ellipse cx="0" cy="-9" rx="9" ry="3.2" fill="none" stroke="' + a + '" stroke-width="1.5"/>' +
        '<path d="M0,-4 L0,12 M-7,2 L7,2" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="0" cy="2" r="2.2" fill="' + a + '"/>';
    },
    dragon_wing: function (c, a) {
      return '<path d="M-11,7 C-10,-4 -4,-10 4,-11 L1,0 L9,-5 L5,4 L11,2 L2,10 C-3,8 -7,8 -11,7 Z" fill="' + a + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M-4,-7 L-1,5" stroke="' + a + '" stroke-width="1.2"/>';
    },
    book_quill: function (c, a) {
      return '<rect x="-10" y="-7" width="14" height="17" rx="1.5" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<line x1="-6" y1="-2" x2="0" y2="-2" stroke="' + c + '" stroke-width="1.3"/>' +
        '<line x1="-6" y1="2" x2="1" y2="2" stroke="' + c + '" stroke-width="1.3"/>' +
        '<path d="M2,8 L11,-10 C7,-11 4,-7 3,-2 L2,8 Z" fill="' + a + '" fill-opacity="0.25" stroke="' + a + '" stroke-width="1.4"/>';
    },
    flower_wreath: function (c, a) {
      return '<circle cx="0" cy="1" r="9" fill="none" stroke="' + c + '" stroke-width="1.4" stroke-dasharray="3 2"/>' +
        '<circle cx="0" cy="-8" r="2.8" fill="' + a + '" fill-opacity="0.3" stroke="' + a + '" stroke-width="1.3"/>' +
        '<circle cx="-8" cy="2" r="2.5" fill="' + a + '" fill-opacity="0.25" stroke="' + c + '" stroke-width="1.3"/>' +
        '<circle cx="8" cy="2" r="2.5" fill="' + a + '" fill-opacity="0.25" stroke="' + c + '" stroke-width="1.3"/>' +
        '<path d="M-4,10 L0,7 L4,10" fill="none" stroke="' + c + '" stroke-width="1.3"/>';
    },
    flame_chalice: function (c, a) {
      return '<path d="M-7,1 L7,1 C6,7 3,9 0,9 C-3,9 -6,7 -7,1 Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M0,9 L0,13 M-5,13 L5,13" stroke="' + c + '" stroke-width="1.6"/>' +
        '<path d="M0,-12 C4,-8 5,-4 0,-1 C-5,-4 -4,-8 0,-12 Z" fill="' + a + '" fill-opacity="0.3" stroke="' + a + '" stroke-width="1.4"/>';
    },
    steel_crown: function (c, a) {
      return '<path d="M-11,6 L-9,-6 L-4,0 L0,-9 L4,0 L9,-6 L11,6 Z" fill="' + a + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<rect x="-11" y="6" width="22" height="4" rx="1" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<circle cx="0" cy="-1" r="1.8" fill="' + a + '"/>';
    },
    flame_summoner: function (c, a) {
      return '<circle cx="0" cy="1" r="10.5" fill="none" stroke="' + c + '" stroke-width="1.2" stroke-dasharray="2.5 2"/>' +
        '<polygon points="0,-9 8,6 -8,6" fill="none" stroke="' + c + '" stroke-width="1.3"/>' +
        '<path d="M0,-6 C4,-2 4,3 0,5 C-4,3 -4,-2 0,-6 Z" fill="' + a + '" fill-opacity="0.35" stroke="' + a + '" stroke-width="1.3"/>';
    },
    knight_shield: function (c, a) {
      return '<path d="M-9,-9 L9,-9 L9,0 C9,7 0,12 0,12 C0,12 -9,7 -9,0 Z" fill="' + a + '" fill-opacity="0.16" stroke="' + c + '" stroke-width="1.6"/>' +
        '<path d="M0,-9 L0,12 M-9,-2 L9,-2" stroke="' + a + '" stroke-width="1.4"/>';
    },
    shadow_crown: function (c, a) {
      return '<path d="M-10,7 L-10,-4 L-5,1 L0,-8 L5,1 L10,-4 L10,7 Z" fill="' + c + '" fill-opacity="0.16" stroke="' + c + '" stroke-width="1.5"/>' +
        '<circle cx="0" cy="-1" r="2.2" fill="none" stroke="' + a + '" stroke-width="1.4"/>' +
        '<path d="M-6,11 L6,11" stroke="' + a + '" stroke-width="1.5"/>';
    },
    frost_crown: function (c, a) {
      return '<path d="M0,-11 L0,11 M-10,-5 L10,5 M-10,5 L10,-5" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M-3,-9 L0,-6 L3,-9 M-3,9 L0,6 L3,9" fill="none" stroke="' + a + '" stroke-width="1.3"/>' +
        '<circle cx="0" cy="0" r="2.4" fill="' + a + '" fill-opacity="0.35" stroke="' + a + '" stroke-width="1.2"/>';
    },
    coin_slime: function (c, a) {
      return '<path d="M-10,5 C-10,-4 -5,-8 0,-8 C5,-8 10,-4 10,5 C10,9 5,10 0,10 C-5,10 -10,9 -10,5 Z" fill="' + a + '" fill-opacity="0.2" stroke="' + c + '" stroke-width="1.5"/>' +
        '<circle cx="-3" cy="1" r="1.2" fill="' + c + '"/>' +
        '<circle cx="3" cy="1" r="1.2" fill="' + c + '"/>' +
        '<circle cx="8" cy="-7" r="4" fill="' + a + '" fill-opacity="0.3" stroke="' + a + '" stroke-width="1.3"/>';
    },
    valkyrie_spear: function (c, a) {
      return '<line x1="-8" y1="10" x2="8" y2="-10" stroke="' + c + '" stroke-width="1.7" stroke-linecap="round"/>' +
        '<polygon points="10,-12 4,-9 8,-5" fill="' + a + '" stroke="' + c + '" stroke-width="1.3"/>' +
        '<path d="M-10,1 C-6,-4 -2,-2 1,2" fill="none" stroke="' + a + '" stroke-width="1.4"/>';
    },
    spirit_staff: function (c, a) {
      return '<line x1="-2" y1="12" x2="4" y2="-4" stroke="' + c + '" stroke-width="1.7" stroke-linecap="round"/>' +
        '<circle cx="6" cy="-7" r="4.5" fill="none" stroke="' + a + '" stroke-width="1.5"/>' +
        '<circle cx="6" cy="-7" r="1.8" fill="' + a + '"/>' +
        '<path d="M-7,-6 L-4,-8 L-3,-4" fill="none" stroke="' + c + '" stroke-width="1.2"/>';
    },
    suitcase: function (c, a) {
      return '<rect x="-10" y="-4" width="20" height="14" rx="2" fill="' + a + '" fill-opacity="0.16" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M-4,-4 L-4,-8 L4,-8 L4,-4" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<line x1="-5" y1="-4" x2="-5" y2="10" stroke="' + a + '" stroke-width="1.3"/>' +
        '<line x1="5" y1="-4" x2="5" y2="10" stroke="' + a + '" stroke-width="1.3"/>';
    },
    puppet_gear: function (c, a) {
      return '<circle cx="0" cy="0" r="6" fill="none" stroke="' + c + '" stroke-width="1.6"/>' +
        '<circle cx="0" cy="0" r="2" fill="' + a + '"/>' +
        '<path d="M0,-10 L0,-6 M0,6 L0,10 M-10,0 L-6,0 M6,0 L10,0 M-7,-7 L-4,-4 M4,4 L7,7 M-7,7 L-4,4 M4,-4 L7,-7" stroke="' + a + '" stroke-width="1.6" stroke-linecap="round"/>';
    },
    summer_parasol: function (c, a) {
      return '<path d="M-11,-1 C-9,-9 9,-9 11,-1 Z" fill="' + a + '" fill-opacity="0.24" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M0,-9 L0,9 C0,11 3,11 3,9" fill="none" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M-5,-7 L-3,-1 M5,-7 L3,-1" stroke="' + a + '" stroke-width="1.1"/>';
    },
    silver_blade: function (c, a) {
      return '<path d="M-9,10 L7,-10 L10,-10 L10,-7 L-6,10 Z" fill="' + a + '" fill-opacity="0.2" stroke="' + c + '" stroke-width="1.4"/>' +
        '<line x1="-8" y1="3" x2="-2" y2="9" stroke="' + a + '" stroke-width="1.8" stroke-linecap="round"/>';
    },
    crimson_lantern: function (c, a) {
      return '<path d="M0,-12 L0,-8 M-5,-8 L5,-8" stroke="' + c + '" stroke-width="1.5"/>' +
        '<rect x="-6" y="-6" width="12" height="14" rx="4" fill="' + a + '" fill-opacity="0.26" stroke="' + c + '" stroke-width="1.5"/>' +
        '<line x1="0" y1="-2" x2="0" y2="4" stroke="' + a + '" stroke-width="1.6"/>' +
        '<path d="M-4,8 L4,8 M0,8 L0,12" stroke="' + c + '" stroke-width="1.3"/>';
    },
    bride_bow: function (c, a) {
      return '<circle cx="0" cy="-1" r="2.6" fill="' + a + '" stroke="' + c + '" stroke-width="1.3"/>' +
        '<path d="M-2,-2 C-9,-8 -12,2 -3,2 C-12,4 -9,10 -2,2" fill="' + a + '" fill-opacity="0.2" stroke="' + c + '" stroke-width="1.4"/>' +
        '<path d="M2,-2 C9,-8 12,2 3,2 C12,4 9,10 2,2" fill="' + a + '" fill-opacity="0.2" stroke="' + c + '" stroke-width="1.4"/>' +
        '<path d="M-3,3 L-6,11 M3,3 L6,11" stroke="' + c + '" stroke-width="1.3"/>';
    },
    sun_blossom: function (c, a) {
      return '<circle cx="0" cy="0" r="4.2" fill="' + a + '" fill-opacity="0.35" stroke="' + c + '" stroke-width="1.4"/>' +
        '<path d="M0,-11 L0,-7 M0,7 L0,11 M-11,0 L-7,0 M7,0 L11,0 M-8,-8 L-5,-5 M5,5 L8,8 M-8,8 L-5,5 M5,-5 L8,-8" stroke="' + a + '" stroke-width="1.5" stroke-linecap="round"/>';
    },
    war_bow: function (c, a) {
      return '<path d="M-6,-10 C4,-7 4,7 -6,10" fill="none" stroke="' + c + '" stroke-width="1.7"/>' +
        '<line x1="-6" y1="-10" x2="-6" y2="10" stroke="' + c + '" stroke-width="1.1"/>' +
        '<line x1="-9" y1="0" x2="10" y2="0" stroke="' + a + '" stroke-width="1.5"/>' +
        '<polyline points="6,-3 10,0 6,3" fill="none" stroke="' + a + '" stroke-width="1.5"/>';
    },
    ruby_rings: function (c, a) {
      return '<circle cx="-3.5" cy="1" r="6" fill="none" stroke="' + c + '" stroke-width="1.6"/>' +
        '<circle cx="4" cy="1" r="6" fill="none" stroke="' + a + '" stroke-width="1.6"/>' +
        '<polygon points="4,-8 6.5,-5 4,-2 1.5,-5" fill="' + a + '"/>';
    },
    eagle_rose: function (c, a) {
      return '<path d="M-10,-4 C-6,-10 0,-6 0,0 C0,-6 6,-10 10,-4 C6,0 3,0 0,3 C-3,0 -6,0 -10,-4 Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<circle cx="0" cy="6" r="4.2" fill="' + a + '" fill-opacity="0.3" stroke="' + a + '" stroke-width="1.4"/>';
    },
    blue_ring: function (c, a) {
      return '<circle cx="0" cy="2" r="7" fill="none" stroke="' + c + '" stroke-width="1.7"/>' +
        '<polygon points="0,-9 3.5,-5 0,-1 -3.5,-5" fill="' + a + '" fill-opacity="0.45" stroke="' + a + '" stroke-width="1.3"/>';
    },
    poison_flask: function (c, a) {
      return '<rect x="-3" y="-10" width="6" height="4" rx="1" fill="none" stroke="' + c + '" stroke-width="1.4"/>' +
        '<path d="M-3,-6 L-8,3 C-9,7 -6,10 0,10 C6,10 9,7 8,3 L3,-6 Z" fill="' + a + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="1.5"/>' +
        '<line x1="-5" y1="4" x2="5" y2="4" stroke="' + a + '" stroke-width="1.3"/>';
    },
    canary_cage: function (c, a) {
      return '<path d="M-8,-1 C-8,-8 8,-8 8,-1 L8,9 L-8,9 Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<line x1="-3" y1="-6" x2="-3" y2="9" stroke="' + c + '" stroke-width="1.1"/>' +
        '<line x1="3" y1="-6" x2="3" y2="9" stroke="' + c + '" stroke-width="1.1"/>' +
        '<path d="M-4,4 C-1,0 3,1 5,4" fill="none" stroke="' + a + '" stroke-width="1.6"/>' +
        '<circle cx="0" cy="-10" r="1.8" fill="none" stroke="' + a + '" stroke-width="1.3"/>';
    },
    black_cat: function (c, a) {
      return '<path d="M-7,-3 L-8,-10 L-2,-6 L2,-6 L8,-10 L7,-3 C9,2 7,8 0,9 C-7,8 -9,2 -7,-3 Z" fill="' + c + '" fill-opacity="0.16" stroke="' + c + '" stroke-width="1.5"/>' +
        '<circle cx="-3" cy="0" r="1.4" fill="' + a + '"/>' +
        '<circle cx="3" cy="0" r="1.4" fill="' + a + '"/>';
    },
    elf_harp: function (c, a) {
      return '<path d="M-6,10 L-6,-9 C2,-10 9,-4 6,5 L-6,10 Z" fill="' + a + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="1.5"/>' +
        '<line x1="-2" y1="-7" x2="-2" y2="8" stroke="' + a + '" stroke-width="1.1"/>' +
        '<line x1="2" y1="-5" x2="2" y2="6" stroke="' + a + '" stroke-width="1.1"/>';
    },
    pocket_watch: function (c, a) {
      return '<circle cx="0" cy="2" r="8.5" fill="' + a + '" fill-opacity="0.14" stroke="' + c + '" stroke-width="1.5"/>' +
        '<circle cx="0" cy="-9" r="2.2" fill="none" stroke="' + c + '" stroke-width="1.4"/>' +
        '<polyline points="0,-3 0,2 4,4" fill="none" stroke="' + a + '" stroke-width="1.5" stroke-linecap="round"/>';
    },
    raven_soup: function (c, a) {
      return '<path d="M-9,0 L9,0 C8,7 4,9 0,9 C-4,9 -8,7 -9,0 Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M-4,-3 C-5,-6 -3,-7 -4,-10 M2,-3 C1,-6 3,-7 2,-10" fill="none" stroke="' + a + '" stroke-width="1.3" stroke-linecap="round"/>' +
        '<line x1="4" y1="0" x2="9" y2="-7" stroke="' + c + '" stroke-width="1.5"/>';
    },
    tavern_mug: function (c, a) {
      return '<rect x="-7" y="-4" width="11" height="13" rx="1.5" fill="' + a + '" fill-opacity="0.18" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M4,-1 L8,-1 L8,6 L4,6" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M-7,-4 C-6,-8 -1,-8 0,-6 C2,-9 5,-8 4,-4" fill="none" stroke="' + a + '" stroke-width="1.4"/>';
    },
    warm_lantern: function (c, a) {
      return '<path d="M-4,-7 L4,-7 L6,7 L-6,7 Z" fill="' + a + '" fill-opacity="0.22" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M-3,-7 C-3,-11 3,-11 3,-7" fill="none" stroke="' + c + '" stroke-width="1.4"/>' +
        '<path d="M0,-3 C2,-1 2,2 0,3 C-2,2 -2,-1 0,-3 Z" fill="' + a + '"/>';
    },
    stag_crown: function (c, a) {
      return '<path d="M0,1 L0,10 M-5,-1 L0,3 L5,-1" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M-2,0 C-7,-3 -10,-7 -9,-11 M-6,-5 L-11,-5 M2,0 C7,-3 10,-7 9,-11 M6,-5 L11,-5" fill="none" stroke="' + a + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<circle cx="0" cy="-6" r="2.2" fill="' + a + '" fill-opacity="0.35" stroke="' + c + '" stroke-width="1.2"/>';
    },
    sun_wheel: function (c, a) {
      return '<circle cx="0" cy="0" r="6.5" fill="' + a + '" fill-opacity="0.2" stroke="' + c + '" stroke-width="1.5"/>' +
        '<circle cx="0" cy="0" r="2" fill="' + a + '"/>' +
        '<path d="M0,-11 L0,-6.5 M0,6.5 L0,11 M-11,0 L-6.5,0 M6.5,0 L11,0 M-7.5,-7.5 L-4.5,-4.5 M4.5,4.5 L7.5,7.5 M-7.5,7.5 L-4.5,4.5 M4.5,-4.5 L7.5,-7.5" stroke="' + c + '" stroke-width="1.4"/>';
    },
    witch_moon: function (c, a) {
      return '<path d="M-2,-13 L3,0 L-7,0 Z" fill="' + a + '" fill-opacity="0.25" stroke="' + c + '" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M-11,2 C-5,-1 5,-1 11,2 C5,5 -5,5 -11,2 Z" fill="none" stroke="' + c + '" stroke-width="1.5"/>' +
        '<path d="M7,-11 A6,6 0 1,0 7,1 A4.6,4.6 0 1,1 7,-11 Z" fill="' + a + '" fill-opacity="0.35" stroke="' + a + '" stroke-width="1.2"/>' +
        '<path d="M-6,12 C-6,8 -3,7 0,9 C3,7 6,8 6,12" fill="none" stroke="' + c + '" stroke-width="1.3"/>';
    }
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function hexToRgba(hex, alpha) {
    var clean = String(hex || '#7a3b33').replace('#', '');
    if (clean.length === 3) clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    var r = parseInt(clean.slice(0, 2), 16) || 122;
    var g = parseInt(clean.slice(2, 4), 16) || 59;
    var b = parseInt(clean.slice(4, 6), 16) || 51;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  var NODE_R = 26, REL_W = 920, REL_H = 580;
  var relSeriesId = 'bluemoon';
  var relGroups = [], relNodes = [], relEdges = [], nodeMap = {}, groupMap = {}, selectedNodeId = null, draggingNode = null;

  function renderSeriesOverview(rel) {
    if (!rel) return;
    selectedNodeId = null;
    dName.textContent = rel.title.split('｜')[0] + '｜開局總覽';
    dRole.textContent = '勢力分區與全體人物導覽（S0 無劇透）';
    dNote.textContent = rel.note;
    dLinks.innerHTML = relNodes.map(function (n) {
      return '<li data-jump-node="' + esc(n.id) + '"><strong>' + esc(n.name) + '</strong> · ' + esc(n.role) + '</li>';
    }).join('');
  }

  function updateDossier(id) {
    var n = nodeMap[id];
    if (!n) return;
    selectedNodeId = id;
    var grp = n.group ? groupMap[n.group] : null;
    dName.textContent = n.name;
    dRole.textContent = (grp ? grp.label + ' ｜ ' : '') + n.role;
    dNote.textContent = n.note;
    var linked = relEdges.filter(function (e) { return e.source.id === id || e.target.id === id; });
    var listHtml = linked.length
      ? linked.map(function (e) {
          var other = e.source.id === id ? e.target : e.source;
          var stLabel = e.style === 'double' ? '契約／師承' : (e.style === 'dashed' ? '競爭／三角／謎團' : '日常／血緣');
          return '<li data-jump-node="' + esc(other.id) + '"><strong>' + esc(other.name) + '</strong> · ' + esc(e.label) + ' <span style="opacity:.7">[' + stLabel + ']</span></li>';
        }).join('')
      : '<li class="rel-empty">暫無其他開局連線。</li>';
    dLinks.innerHTML = listHtml + '<li data-reset-sel="1" class="rel-reset">↺ 顯示全圖連線與人物一覽</li>';
  }

  function computeGroupBox(g) {
    var mem = relNodes.filter(function (n) { return n.group === g.id; });
    if (!mem.length) return { x: g.x, y: g.y, w: g.w, h: g.h };
    var minX = g.x, minY = g.y, maxX = g.x + g.w, maxY = g.y + g.h;
    mem.forEach(function (m) {
      if (m.x - 62 < minX) minX = m.x - 62;
      if (m.y - 54 < minY) minY = m.y - 54;
      if (m.x + 62 > maxX) maxX = m.x + 62;
      if (m.y + 62 > maxY) maxY = m.y + 62;
    });
    minX = Math.max(12, minX); minY = Math.max(12, minY);
    maxX = Math.min(REL_W - 12, maxX); maxY = Math.min(REL_H - 12, maxY);
    return { x: minX, y: minY, w: Math.max(160, maxX - minX), h: Math.max(130, maxY - minY) };
  }

  function isDark() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t === 'dark') return true;
    if (t === 'light') return false;
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function drawRelGraph() {
    var cs = getComputedStyle(document.documentElement);
    var dark = isDark();
    var cardBg = cs.getPropertyValue('--surface').trim() || (dark ? '#1f1c19' : '#fcfaf5');
    var contentBg = cs.getPropertyValue('--surface-alt').trim() || (dark ? '#27231f' : '#ede7db');
    var ink = cs.getPropertyValue('--ink').trim() || (dark ? '#eae3d7' : '#24201c');
    var muted = cs.getPropertyValue('--ink-muted').trim() || (dark ? '#b5ab9c' : '#5c544b');
    var accent = cs.getPropertyValue('--accent').trim() || (dark ? '#c98878' : '#7a3b33');
    var dashedCol = dark ? '#d29b6c' : '#8c5530';
    var parts = ['<rect width="920" height="580" fill="' + esc(cardBg) + '" />'];

    relGroups.forEach(function (g) {
      var box = computeGroupBox(g);
      var tint = g.color || accent;
      var strokeTint = dark ? accent : tint;
      var label = g.label || '';
      var pw = Math.max(96, label.length * 13.5 + 22);
      var px = g.labelAlign === 'right' ? (box.x + box.w - pw - 14) : (box.x + 12);
      parts.push(
        '<rect x="' + box.x + '" y="' + box.y + '" width="' + box.w + '" height="' + box.h + '" rx="10" fill="' + hexToRgba(tint, dark ? 0.16 : 0.08) + '" stroke="' + esc(strokeTint) + '" stroke-width="1.5" stroke-dasharray="' + (g.unknown ? '3 7' : '7 5') + '" />' +
        '<rect x="' + px + '" y="' + (box.y - 12) + '" width="' + pw + '" height="24" rx="12" fill="' + esc(cardBg) + '" stroke="' + esc(strokeTint) + '" stroke-width="1.2" />' +
        '<text x="' + (px + pw / 2) + '" y="' + (box.y + 4) + '" text-anchor="middle" fill="' + esc(strokeTint) + '" font-size="11.5" font-weight="600" font-family="Noto Serif TC, serif">' + esc(label) + '</text>'
      );
    });

    relEdges.forEach(function (e) {
      var dx = e.target.x - e.source.x, dy = e.target.y - e.source.y;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / dist, uy = dy / dist, pad = Math.min(NODE_R + 5, dist * 0.25);
      var x1 = e.source.x + ux * pad, y1 = e.source.y + uy * pad;
      var x2 = e.target.x - ux * pad, y2 = e.target.y - uy * pad;
      var nx = -uy, ny = ux, curve = e.curve || 0;
      var cx = (x1 + x2) / 2 + nx * curve, cy = (y1 + y2) / 2 + ny * curve;
      var isRel = !selectedNodeId || e.source.id === selectedNodeId || e.target.id === selectedNodeId;
      var op = isRel ? '1' : '0.22';
      var col = e.style === 'double' ? accent : (e.style === 'dashed' ? dashedCol : muted);
      function pathD(ox, oy) {
        return 'M ' + (x1 + ox).toFixed(1) + ' ' + (y1 + oy).toFixed(1) +
          ' Q ' + (cx + ox).toFixed(1) + ' ' + (cy + oy).toFixed(1) +
          ' ' + (x2 + ox).toFixed(1) + ' ' + (y2 + oy).toFixed(1);
      }
      parts.push('<g opacity="' + op + '">');
      if (curve !== 0) {
        if (e.style === 'double') {
          parts.push('<path d="' + pathD(nx * 2.4, ny * 2.4) + '" fill="none" stroke="' + esc(col) + '" stroke-width="1.6" />');
          parts.push('<path d="' + pathD(-nx * 2.4, -ny * 2.4) + '" fill="none" stroke="' + esc(col) + '" stroke-width="1.6" />');
        } else {
          parts.push('<path d="' + pathD(0, 0) + '" fill="none" stroke="' + esc(col) + '" stroke-width="1.7" ' + (e.style === 'dashed' ? 'stroke-dasharray="6 4"' : '') + ' />');
        }
      } else if (e.style === 'double') {
        parts.push('<line x1="' + (x1 + nx * 2.4) + '" y1="' + (y1 + ny * 2.4) + '" x2="' + (x2 + nx * 2.4) + '" y2="' + (y2 + ny * 2.4) + '" stroke="' + esc(col) + '" stroke-width="1.6" />');
        parts.push('<line x1="' + (x1 - nx * 2.4) + '" y1="' + (y1 - ny * 2.4) + '" x2="' + (x2 - nx * 2.4) + '" y2="' + (y2 - ny * 2.4) + '" stroke="' + esc(col) + '" stroke-width="1.6" />');
      } else {
        parts.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + esc(col) + '" stroke-width="1.7" ' + (e.style === 'dashed' ? 'stroke-dasharray="6 4"' : '') + ' />');
      }
      var mx = curve ? (0.25 * x1 + 0.5 * cx + 0.25 * x2) : (e.source.x + e.target.x) / 2;
      var my = curve ? (0.25 * y1 + 0.5 * cy + 0.25 * y2) : (e.source.y + e.target.y) / 2;
      var pw = Math.max(54, e.label.length * 11 + 14);
      parts.push(
        '<rect x="' + (mx - pw / 2) + '" y="' + (my - 10) + '" width="' + pw + '" height="18" rx="9" fill="' + esc(cardBg) + '" fill-opacity="0.95" stroke="' + esc(muted) + '" stroke-opacity="0.35" stroke-width="0.8" />' +
        '<text x="' + mx + '" y="' + (my + 2.5) + '" text-anchor="middle" fill="' + esc(ink) + '" font-size="10.5" font-weight="500">' + esc(e.label) + '</text></g>'
      );
    });

    relNodes.forEach(function (n) {
      var grp = n.group ? groupMap[n.group] : null;
      var grpColor = dark ? accent : ((grp && grp.color) ? grp.color : accent);
      var isSel = n.id === selectedNodeId;
      var isCon = !selectedNodeId || isSel || relEdges.some(function (e) {
        return (e.source.id === selectedNodeId && e.target.id === n.id) || (e.target.id === selectedNodeId && e.source.id === n.id);
      });
      var iconFn = CHARACTER_ICONS[n.icon] || CHARACTER_ICONS.book_quill;
      var emblem = iconFn(ink, isSel ? accent : grpColor);
      parts.push(
        '<g data-char-id="' + esc(n.id) + '" transform="translate(' + n.x + ',' + n.y + ')" opacity="' + (isCon ? '1' : '0.38') + '" style="cursor:pointer;">' +
          (isSel ? '<circle r="' + (NODE_R + 6) + '" fill="none" stroke="' + esc(accent) + '" stroke-width="1.6" stroke-dasharray="3 3" />' : '') +
          '<circle r="' + NODE_R + '" fill="' + esc(isSel ? cardBg : contentBg) + '" stroke="' + esc(isSel ? accent : grpColor) + '" stroke-width="' + (isSel ? '2.4' : '1.7') + '"' + ((grp && grp.unknown && !isSel) ? ' stroke-dasharray="4 3"' : '') + ' />' +
          '<g pointer-events="none">' + emblem + '</g>' +
          '<text y="' + (NODE_R + 15) + '" text-anchor="middle" fill="' + esc(ink) + '" stroke="' + esc(cardBg) + '" stroke-width="4" paint-order="stroke" font-size="13" font-weight="700" font-family="Noto Serif TC, serif">' + esc(n.name) + '</text>' +
          '<text y="' + (NODE_R + 29) + '" text-anchor="middle" fill="' + esc(muted) + '" stroke="' + esc(cardBg) + '" stroke-width="3.5" paint-order="stroke" font-size="10">' + esc(n.role) + '</text>' +
        '</g>'
      );
    });
    relSvg.innerHTML = parts.join('');
  }

  function loadRelationSeries(id) {
    var target = data.relations[id] ? id : 'bluemoon';
    var rel = data.relations[target];
    if (!rel) return;
    relSeriesId = target;
    if (relNoteEl) relNoteEl.textContent = rel.title + ' — ' + rel.note;
    relTabsEl.innerHTML = (data.series || []).map(function (s) {
      var active = s.id === target;
      return '<button type="button" class="rel-tab" data-rel-series="' + esc(s.id) + '" aria-selected="' + active + '">' +
        esc(s.roman + ' · ' + s.title) + '</button>';
    }).join('');
    relGroups = (rel.groups || []).map(function (g) { return Object.assign({}, g); });
    groupMap = {}; relGroups.forEach(function (g) { groupMap[g.id] = g; });
    relNodes = (rel.nodes || []).map(function (n) { return Object.assign({}, n); });
    nodeMap = {}; relNodes.forEach(function (n) { nodeMap[n.id] = n; });
    relEdges = (rel.edges || []).map(function (e) {
      return { source: nodeMap[e.source], target: nodeMap[e.target], label: e.label, style: e.style, curve: e.curve || 0 };
    }).filter(function (e) { return e.source && e.target; });
    renderSeriesOverview(rel);
    drawRelGraph();
  }

  function clientToSvg(e) {
    var pt = relSvg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    var ctm = relSvg.getScreenCTM();
    return ctm ? pt.matrixTransform(ctm.inverse()) : { x: REL_W / 2, y: REL_H / 2 };
  }

  relSvg.addEventListener('pointerdown', function (e) {
    var g = e.target.closest && e.target.closest('[data-char-id]');
    if (!g) { renderSeriesOverview(data.relations[relSeriesId]); drawRelGraph(); return; }
    var cid = g.getAttribute('data-char-id');
    draggingNode = nodeMap[cid];
    updateDossier(cid); drawRelGraph();
    if (typeof relSvg.setPointerCapture === 'function') {
      try { relSvg.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });
  relSvg.addEventListener('pointermove', function (e) {
    if (!draggingNode) return;
    var p = clientToSvg(e);
    draggingNode.x = Math.max(NODE_R + 28, Math.min(REL_W - NODE_R - 28, p.x));
    draggingNode.y = Math.max(NODE_R + 28, Math.min(REL_H - NODE_R - 46, p.y));
    drawRelGraph();
  });
  relSvg.addEventListener('pointerup', function () { draggingNode = null; });
  relSvg.addEventListener('pointercancel', function () { draggingNode = null; });

  relTabsEl.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-rel-series]');
    if (b) loadRelationSeries(b.getAttribute('data-rel-series'));
  });
  dLinks.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-reset-sel]')) {
      renderSeriesOverview(data.relations[relSeriesId]); drawRelGraph();
      return;
    }
    var li = e.target.closest && e.target.closest('[data-jump-node]');
    if (li && nodeMap[li.getAttribute('data-jump-node')]) {
      updateDossier(li.getAttribute('data-jump-node')); drawRelGraph();
    }
  });
  var reheatBtn = document.getElementById('rel-reheat');
  if (reheatBtn) {
    reheatBtn.addEventListener('click', function () { loadRelationSeries(relSeriesId); });
  }

  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(function () { drawRelGraph(); }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  var urlParams = new URLSearchParams(window.location.search);
  var initSeries = urlParams.get('series');
  loadRelationSeries(initSeries && data.relations[initSeries] ? initSeries : 'bluemoon');

  window.RelationsKit = { loadSeries: loadRelationSeries, redraw: drawRelGraph };
})();
