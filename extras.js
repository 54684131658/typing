/* ============================================================
   指尖练习 v2.0 · 扩展中心
   游戏专区 / 自定义课程 / 数据报告 / 打字测试 / 数字小键盘 / 小鹤双拼
   纯本地运行：无账号、无社交、无比赛、无广告、无收费；不复制第三方素材。
   ============================================================ */
(function () {
  'use strict';

  var VERSION = '2.0.0';
  var EX_KEY = 'typing_extras_v2';
  var CUSTOM_KEY = 'typing_custom_courses_v1';
  var MAIN_KEY = 'typing_trainer_v1';
  var MAX_CUSTOM = 4000;
  var MAX_SESSIONS = 400;

  var TABS = [
    { id: 'games', label: '🎮 游戏专区' },
    { id: 'custom', label: '✍️ 自定义课程' },
    { id: 'report', label: '📊 数据报告' },
    { id: 'test', label: '⏱️ 打字测试' },
    { id: 'keypad', label: '🔢 数字小键盘' },
    { id: 'shuangpin', label: '🀄 双拼练习' }
  ];

  var TEST_TEXTS = {
    zh: [
      '学习打字最重要的是保持正确的指法，眼睛看着屏幕，手指自然放在主键位上。刚开始时速度慢一点没有关系，只要每一次按键都准确，肌肉记忆就会逐渐形成。每天坚持练习十分钟，比一次练很久更有用。',
      '指尖落在键盘上，思绪随着文字流动。准确、稳定、有节奏，是盲打训练的三个关键词。遇到容易出错的字词不要着急，放慢速度，看清拼音和键位，再连续练习几遍，错误就会越来越少。',
      '在信息时代，打字是每个人都应该掌握的基础技能。无论是写作业、做笔记，还是编写程序、与人交流，流畅的输入都能节省时间，让我们把注意力放在思考本身，而不是低头寻找按键。'
    ],
    en: [
      'Typing well is not about moving your fingers as fast as possible. It is about keeping a steady rhythm, trusting your muscle memory, and looking at the screen instead of the keyboard. Start slowly, stay accurate, and speed will follow.',
      'Every practice session is a small investment in your future. Ten focused minutes each day will teach your fingers where each key lives. When mistakes appear, slow down and notice the pattern; then repeat the troublesome words until they feel natural.',
      'Good typing habits free your mind from the keyboard. With practice, words flow from thought to screen without effort. Keep your wrists relaxed, sit up straight, and take short breaks. Consistency matters more than intensity.'
    ],
    code: [
      'function countWords(text) {\n  return text.trim().split(/\\s+/).filter(Boolean).length;\n}\n\nconst result = countWords("typing practice every day");\nconsole.log(result);',
      'def average(numbers):\n    if not numbers:\n        return 0\n    return sum(numbers) / len(numbers)\n\nscores = [72, 85, 91, 88]\nprint(round(average(scores), 1))',
      'for (int i = 0; i < 10; i++) {\n  printf("%d\\n", i * i);\n}\n\nint sum = 0;\nfor (int i = 1; i <= 100; i++) {\n  sum += i;\n}\nprintf("sum = %d\\n", sum);'
    ]
  };

  var GAME_WORDS = ['cat', 'dog', 'sun', 'run', 'top', 'key', 'map', 'red', 'blue', 'type', 'code', 'fast', 'game', 'word', 'play', 'home', 'note', 'desk', 'hand', 'mind', 'star', 'rain', 'fish', 'bird', 'tree', 'book', 'time', 'jump', 'good', 'cool', 'light', 'music', 'paper', 'apple', 'water', 'happy', 'learn', 'smart', 'focus', 'speed'];

  var SP_INITIALS = { zh: 'v', ch: 'i', sh: 'u' };
  var SP_FINALS = {
    a: 'a', o: 'o', e: 'e', i: 'i', u: 'u', v: 'v',
    ai: 'd', ei: 'w', ao: 'c', ou: 'z', an: 'j', en: 'f', ang: 'h', eng: 'g', ong: 's', er: 'r',
    ia: 'x', ie: 'p', iao: 'n', iu: 'q', ian: 'm', in: 'b', iang: 'l', ing: 'k', iong: 's',
    ua: 'x', uo: 'o', uai: 'k', ui: 'v', uan: 'r', un: 'y', uang: 'l', ue: 't', ve: 't',
    'u:e': 't'
  };
  var SP_SYLLABLES = ['ni', 'hao', 'zhong', 'guo', 'xue', 'xi', 'shuang', 'pin', 'da', 'zi', 'ya', 'la', 'ma', 'ba', 'ta', 'de', 'shi', 'jie', 'kuai', 'le', 'cheng', 'xu', 'yuan', 'ying', 'weng', 'you', 'wei', 'wo', 'yi', 'wu', 'yu', 'ai', 'an', 'ang', 'er', 'en', 'ou', 'e', 'a', 'o', 'jue', 'jun', 'quan', 'qiu', 'xiao', 'zhuang', 'chuan', 'shui', 'ren', 'min', 'tian', 'di', 'hua', 'feng', 'yue', 'liu', 'qian', 'wen', 'ming', 'ri', 'zi'];

  var state = {
    built: false, open: false, view: 'games', tab: 'games',
    pushed: false, cleanup: null, typing: null, sp: null
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) {
        var v = JSON.parse(raw);
        if (v != null) return v;
      }
    } catch (e) { }
    return fallback;
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { }
  }
  function loadEx() {
    var d = loadJSON(EX_KEY, null) || {};
    if (!Array.isArray(d.sessions)) d.sessions = [];
    if (!d.games || typeof d.games !== 'object') d.games = {};
    ['rain', 'match', 'mole'].forEach(function (k) {
      if (!d.games[k]) d.games[k] = { best: 0, plays: 0 };
      if (typeof d.games[k].best !== 'number') d.games[k].best = 0;
      if (typeof d.games[k].plays !== 'number') d.games[k].plays = 0;
    });
    return d;
  }
  function loadCustom() {
    var c = loadJSON(CUSTOM_KEY, []);
    if (!Array.isArray(c)) c = [];
    return c.filter(function (x) { return x && x.text && x.title; });
  }
  var ex = loadEx();
  var custom = loadCustom();
  function saveEx() {
    if (ex.sessions.length > MAX_SESSIONS) ex.sessions = ex.sessions.slice(-MAX_SESSIONS);
    saveJSON(EX_KEY, ex);
  }
  function saveCustom() { saveJSON(CUSTOM_KEY, custom); }
  function getMain() {
    var s = loadJSON(MAIN_KEY, null) || {};
    return {
      sessions: Array.isArray(s.sessions) ? s.sessions.filter(function (x) { return x && typeof x.speed === 'number'; }) : [],
      keyErrors: s.keyErrors && typeof s.keyErrors === 'object' ? s.keyErrors : {},
      charErrors: s.charErrors && typeof s.charErrors === 'object' ? s.charErrors : {}
    };
  }
  function fmtInt(n) { n = Number(n) || 0; return String(Math.round(n)); }
  function fmtUnit(n, unit) { return fmtInt(n) + ' ' + (unit || ''); }
  function catLabel(c) { return c === 'zh' ? '中文' : c === 'en' ? '英文' : c === 'code' ? '编程' : '其他'; }
  function dateKey(t) {
    var d = new Date(t);
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function shortDate(t) {
    var d = new Date(t);
    var m = d.getMonth() + 1, day = d.getDate();
    return (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    if (sec < 60) return sec + ' 秒';
    var m = Math.floor(sec / 60), h = Math.floor(m / 60);
    if (h > 0) return h + ' 小时 ' + (m % 60) + ' 分';
    return m + ' 分 ' + (sec % 60) + ' 秒';
  }
  function normalizeText(s) {
    return String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
  function choose(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* ============================================================
     外壳 / 入口
     ============================================================ */
  function buildOverlay() {
    if ($('#txExtras')) return;
    var root = el('div', '', '');
    root.id = 'txExtras';
    root.innerHTML =
      '<div class="tx-mask" id="txMask">' +
        '<div class="tx-panel" role="dialog" aria-modal="true" aria-label="扩展中心">' +
          '<div class="tx-head">' +
            '<div class="tx-head-ico">🧩</div>' +
            '<div class="tx-head-t"><h2>扩展中心 <span style="font-size:11px;color:var(--k-muted);font-weight:600">v' + VERSION + ' · 本地版</span></h2>' +
            '<p>游戏 · 自定义课程 · 数据报告 · 打字测试 · 小键盘 · 双拼 —— 无广告 · 无收费 · 无需登录</p></div>' +
            '<button class="tx-close" id="txClose" type="button" aria-label="关闭">✕</button>' +
          '</div>' +
          '<div class="tx-tabs" id="txTabs"></div>' +
          '<div class="tx-body" id="txBody"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    $('#txClose').addEventListener('click', requestClose);
    $('#txMask').addEventListener('click', function (e) { if (e.target === this) requestClose(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.open && !e.isComposing) { try { e.preventDefault(); } catch (err) { } requestClose(); }
    });
    renderTabs();
    state.built = true;
  }

  function renderTabs() {
    var wrap = $('#txTabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    TABS.forEach(function (t) {
      var b = el('button', 'tx-tab' + (state.tab === t.id ? ' on' : ''), t.label);
      b.type = 'button';
      b.setAttribute('data-tx-tab', t.id);
      b.addEventListener('click', function () { switchView(t.id); });
      wrap.appendChild(b);
    });
  }

  function injectSide() {
    var side = document.getElementById('kSide');
    if (!side) return;
    if (side.querySelector('[data-tx-view]')) return;
    var anchor = null;
    var hs = side.querySelectorAll('.k-side-h');
    for (var i = 0; i < hs.length; i++) {
      if ((hs[i].textContent || '').indexOf('设置') >= 0) { anchor = hs[i]; break; }
    }
    var frag = document.createDocumentFragment();
    var h = el('div', 'k-side-h', '扩展中心');
    frag.appendChild(h);
    var items = [
      ['games', '🎮 游戏专区'],
      ['custom', '✍️ 自定义课程'],
      ['report', '📊 数据报告'],
      ['test', '⏱️ 打字测试'],
      ['keypad', '🔢 数字小键盘'],
      ['shuangpin', '🀄 双拼练习']
    ];
    items.forEach(function (it) {
      var b = el('button', 'k-side-item', it[1]);
      b.type = 'button';
      b.setAttribute('data-tx-view', it[0]);
      frag.appendChild(b);
    });
    if (anchor && anchor.parentNode === side) side.insertBefore(frag, anchor);
    else side.appendChild(frag);
  }

  function ensureFab() {
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-tx-view]') : null;
      if (b) {
        e.preventDefault();
        openExtras(b.getAttribute('data-tx-view') || 'games');
      }
    });
  }

  function ensureTopBtn() {
    var bar = document.getElementById('kBar');
    if (!bar || document.getElementById('txTopBtn')) return;
    var gear = document.getElementById('kGear');
    var b = el('button', 'k-bar-btn', '🧩');
    b.id = 'txTopBtn';
    b.type = 'button';
    b.title = '扩展中心：游戏 / 自定义课程 / 数据报告 / 测试';
    b.setAttribute('aria-label', '打开扩展中心');
    b.addEventListener('click', function () { openExtras('games'); });
    if (gear && gear.parentNode === bar) bar.insertBefore(b, gear);
    else bar.appendChild(b);
  }

  function openExtras(view) {
    buildOverlay();
    if (!state.open) {
      state.open = true;
      document.getElementById('txExtras').classList.add('show');
      document.body.classList.add('tx-open');
      if (!state.pushed) {
        try { history.pushState({ txExtras: true }, ''); state.pushed = true; } catch (e) { state.pushed = false; }
      }
    }
    switchView(view || 'games');
  }

  function requestClose() {
    if (!state.open) return;
    if (state.pushed) {
      state.pushed = false;
      try { history.back(); return; } catch (e) { }
    }
    closeNow();
  }

  function closeNow() {
    if (!state.open) return;
    cleanupCurrent();
    state.open = false;
    state.pushed = false;
    var root = document.getElementById('txExtras');
    if (root) root.classList.remove('show');
    document.body.classList.remove('tx-open');
  }

  function cleanupCurrent() {
    if (typeof state.cleanup === 'function') {
      try { state.cleanup(); } catch (e) { }
    }
    state.cleanup = null;
    state.endGame = null;
    state.typing = null;
    state.sp = null;
  }

  function switchView(view) {
    cleanupCurrent();
    state.view = view;
    state.tab = view === 'game' ? 'games' : view;
    renderTabs();
    var body = document.getElementById('txBody');
    if (!body) return;
    body.scrollTop = 0;
    if (view === 'games') renderGames();
    else if (view === 'custom') renderCustom();
    else if (view === 'report') renderReport();
    else if (view === 'test') renderTestSetup();
    else if (view === 'keypad') renderKeypadSetup();
    else if (view === 'shuangpin') renderShuangpinSetup();
    else renderGames();
  }

  /* ============================================================
     游戏专区
     ============================================================ */
  function renderGames() {
    var body = document.getElementById('txBody');
    var g = ex.games;
    function card(key, emoji, name, desc) {
      return '<button class="tx-game-card" type="button" data-game="' + key + '">' +
        '<span class="tx-game-emoji">' + emoji + '</span>' +
        '<b>' + name + '</b><small>' + desc + '</small>' +
        '<div class="tx-best"><span class="tx-pill y">最高分 ' + fmtInt(g[key].best) + '</span> <span class="tx-pill">已玩 ' + fmtInt(g[key].plays) + ' 次</span></div>' +
        '</button>';
    }
    body.innerHTML =
      '<p class="tx-note"><b>游戏专区</b>：三款原创打字小游戏，边玩边练。成绩只保存在本机，无排行榜、无对战。点击卡片开始。</p>' +
      '<div class="tx-game-list">' +
        card('rain', '🌧️', '字母雨', '英文单词从天而降，在落到底前把它敲出来。3 条命，60 秒。') +
        card('match', '🫧', '单词消消乐', '在九宫格里找到高亮单词并打出，消除得分，60 秒挑战。') +
        card('mole', '🐹', '键位打地鼠', '高亮哪个键就按哪个键；电脑按键盘，手机点按键。练反应也练键位。') +
      '</div>' +
      '<div class="tx-note" style="margin-top:14px">提示：手机端进入游戏后，先点「开始」，再点输入框即可调出键盘。</div>';
    $$('[data-game]', body).forEach(function (b) {
      b.addEventListener('click', function () { startGame(b.getAttribute('data-game')); });
    });
  }

  function startGame(key) {
    cleanupCurrent();
    state.view = 'game';
    state.tab = 'games';
    renderTabs();
    var body = document.getElementById('txBody');
    if (!body) return;
    body.scrollTop = 0;
    if (key === 'rain') startRain(body);
    else if (key === 'match') startMatch(body);
    else if (key === 'mole') startMole(body);
  }

  function recordGame(key, score) {
    var g = ex.games[key] || (ex.games[key] = { best: 0, plays: 0 });
    g.plays += 1;
    if (score > g.best) g.best = score;
    saveEx();
    return g.best;
  }

  function gameHeader(title, emoji, extra) {
    return '<div class="tx-game-head"><h3>' + emoji + ' ' + title + '</h3>' +
      '<span class="tx-pill y">60 秒</span>' + (extra || '') +
      '<span class="tx-spacer"></span><button class="tx-btn sm" type="button" data-tx-endgame>结束</button><button class="tx-btn sm" type="button" data-tx-games>返回游戏列表</button></div>';
  }
  function bindGameBack(root) {
    $$('[data-tx-games]', root).forEach(function (b) {
      b.addEventListener('click', function () { switchView('games'); });
    });
    $$('[data-tx-endgame]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        if (typeof state.endGame === 'function') state.endGame();
      });
    });
  }

  /* ---------- 字母雨 ---------- */
  function startRain(body) {
    body.innerHTML =
      gameHeader('字母雨', '🌧️') +
      '<div class="tx-hud"><div class="tx-hud-item">得分<b id="txRainScore">0</b></div><div class="tx-hud-item">生命<b id="txRainLives">3</b></div><div class="tx-hud-item">时间<b id="txRainTime">60.0</b></div><div class="tx-hud-item">最高<b id="txRainBest">' + fmtInt(ex.games.rain.best) + '</b></div></div>' +
      '<div class="tx-canvas-wrap"><canvas id="txRainCanvas"></canvas></div>' +
      '<input id="txRainInput" class="tx-game-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="开始后在这里输入掉落的单词" disabled>' +
      '<p class="tx-game-hint">输入单词即可击落；输入错误会清空当前输入。单词落到底扣 1 条命，3 条命用完或 60 秒结束。</p>' +
      '<div id="txRainOver" class="tx-game-over"></div>';
    bindGameBack(body);
    var canvas = $('#txRainCanvas', body), input = $('#txRainInput', body);
    var scoreEl = $('#txRainScore', body), livesEl = $('#txRainLives', body), timeEl = $('#txRainTime', body), bestEl = $('#txRainBest', body), overEl = $('#txRainOver', body);
    var raf = 0, running = false, started = false, lives = 3, score = 0, timeLeft = 60, words = [], spawnIn = 0, lastTs = 0, W = 600, H = 360, dpr = 1;
    var lastUi = 0;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      W = Math.max(240, rect.width);
      H = Math.max(220, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function light() { return document.body.classList.contains('light'); }
    function draw() {
      var ctx = canvas.getContext('2d');
      var lt = light();
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = lt ? '#f7f7f9' : '#23242a';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = lt ? '#ececf0' : '#2b2d34';
      ctx.lineWidth = 1;
      for (var gx = 0; gx < W; gx += 48) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      ctx.fillStyle = lt ? '#e9e9ee' : '#2b2d34';
      ctx.fillRect(0, H - 6, W, 6);
      var buf = (input.value || '').trim().toLowerCase();
      words.forEach(function (w) {
        var active = buf && w.text.indexOf(buf) === 0;
        ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.textBaseline = 'middle';
        var tw = ctx.measureText(w.text).width;
        if (active) {
          ctx.fillStyle = lt ? '#ffd60a' : '#ffd60a';
          ctx.beginPath();
          if (ctx.roundRect) { ctx.roundRect(w.x - 8, w.y - 17, tw + 16, 34, 10); ctx.fill(); }
          else { ctx.fillRect(w.x - 8, w.y - 17, tw + 16, 34); }
          ctx.fillStyle = '#1c1c1e';
        } else {
          ctx.fillStyle = lt ? '#1c1c1e' : '#f1f2f4';
        }
        ctx.fillText(w.text, w.x, w.y);
      });
    }
    function spawnWord() {
      var ctx = canvas.getContext('2d');
      ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif';
      var text = choose(GAME_WORDS);
      var tw = ctx.measureText(text).width;
      words.push({
        text: text,
        x: 10 + Math.random() * Math.max(10, W - tw - 20),
        y: -18,
        speed: 36 + Math.random() * 26 + (60 - timeLeft) * 0.55
      });
    }
    function updateUi() {
      scoreEl.textContent = fmtInt(score);
      livesEl.textContent = lives > 0 ? new Array(lives + 1).join('♥') : '—';
      timeEl.textContent = Math.max(0, timeLeft).toFixed(1);
    }
    function end(reason) {
      if (!running) return;
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      input.disabled = true;
      var best = recordGame('rain', score);
      bestEl.textContent = fmtInt(best);
      var title = reason === 'dead' ? '生命用完了' : (reason === 'quit' ? '已结束' : '时间到');
      overEl.innerHTML =
        '<div><div class="tx-big">' + fmtInt(score) + ' 分</div><small>' + title + ' · 最高 ' + fmtInt(best) + ' 分</small></div>' +
        '<span class="tx-spacer"></span>' +
        '<button class="tx-btn primary" type="button" id="txRainAgain">再来一局</button>' +
        '<button class="tx-btn" type="button" data-tx-games>返回游戏列表</button>';
      bindGameBack(overEl);
      var again = $('#txRainAgain', overEl);
      if (again) again.addEventListener('click', start);
    }
    state.endGame = function () { end('quit'); };
    function finishEarly() {
      if (!running) return;
      end('quit');
    }
    function loop(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(0.06, (ts - lastTs) / 1000);
      lastTs = ts;
      timeLeft -= dt;
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawnWord();
        spawnIn = Math.max(0.52, 1.02 - (60 - timeLeft) * 0.007);
      }
      var ctx = canvas.getContext('2d');
      ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif';
      for (var i = words.length - 1; i >= 0; i--) {
        var w = words[i];
        w.y += w.speed * dt;
        if (w.y >= H - 14) {
          words.splice(i, 1);
          lives -= 1;
        }
      }
      if (lives <= 0) { updateUi(); draw(); end('dead'); return; }
      if (ts - lastUi > 150) { lastUi = ts; updateUi(); }
      draw();
      if (timeLeft <= 0) { timeLeft = 0; updateUi(); draw(); end('time'); return; }
      raf = requestAnimationFrame(loop);
    }
    function start() {
      resize();
      running = true; started = true; lives = 3; score = 0; timeLeft = 60; words = []; spawnIn = 0; lastTs = 0; lastUi = 0;
      input.disabled = false; input.value = '';
      input.placeholder = '输入掉落的单词';
      overEl.innerHTML = '';
      updateUi();
      draw();
      input.focus();
      raf = requestAnimationFrame(loop);
    }
    input.addEventListener('input', function () {
      if (!running) return;
      var v = (input.value || '').trim().toLowerCase();
      if (!v) { draw(); return; }
      var exact = null, hasPrefix = false;
      for (var i = 0; i < words.length; i++) {
        if (words[i].text === v) { exact = words[i]; break; }
        if (words[i].text.indexOf(v) === 0) hasPrefix = true;
      }
      if (exact) {
        var idx = words.indexOf(exact);
        if (idx >= 0) words.splice(idx, 1);
        score += exact.text.length * 10;
        input.value = '';
        updateUi();
      } else if (!hasPrefix) {
        input.value = '';
      }
      draw();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === 'Escape') e.preventDefault();
    });
    overEl.innerHTML =
      '<div><div class="tx-big">字母雨</div><small>3 条命 · 60 秒 · 看准单词再输入</small></div>' +
      '<span class="tx-spacer"></span><button class="tx-btn primary" type="button" id="txRainStart">开始游戏</button>';
    var startBtn = $('#txRainStart', overEl);
    if (startBtn) startBtn.addEventListener('click', start);
    var onResize = function () { if (!running) { resize(); draw(); } };
    window.addEventListener('resize', onResize);
    resize(); draw();
    state.cleanup = function () {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }

  /* ---------- 单词消消乐 ---------- */
  function startMatch(body) {
    body.innerHTML =
      gameHeader('单词消消乐', '🫧') +
      '<div class="tx-hud"><div class="tx-hud-item">得分<b id="txMatchScore">0</b></div><div class="tx-hud-item">连击<b id="txMatchCombo">0</b></div><div class="tx-hud-item">时间<b id="txMatchTime">60.0</b></div><div class="tx-hud-item">最高<b id="txMatchBest">' + fmtInt(ex.games.match.best) + '</b></div></div>' +
      '<div class="tx-word-grid" id="txMatchGrid"></div>' +
      '<input id="txMatchInput" class="tx-game-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="开始后输入高亮单词" disabled>' +
      '<p class="tx-game-hint">输入高亮显示的单词即可消除；打错不会结束，但会打断连击。60 秒内尽可能多消。</p>' +
      '<div id="txMatchOver" class="tx-game-over"></div>';
    bindGameBack(body);
    var grid = $('#txMatchGrid', body), input = $('#txMatchInput', body);
    var scoreEl = $('#txMatchScore', body), comboEl = $('#txMatchCombo', body), timeEl = $('#txMatchTime', body), bestEl = $('#txMatchBest', body), overEl = $('#txMatchOver', body);
    var running = false, tiles = [], targetIdx = 0, score = 0, combo = 0, timeLeft = 60, timer = 0, lastTs = 0;
    var pool = GAME_WORDS.slice();

    function newWord(avoid) {
      for (var tries = 0; tries < 20; tries++) {
        var w = choose(pool);
        if (w !== avoid && tiles.indexOf(w) < 0) return w;
      }
      return choose(pool);
    }
    function pickTarget() {
      var candidates = [];
      for (var i = 0; i < tiles.length; i++) if (i !== targetIdx) candidates.push(i);
      targetIdx = choose(candidates);
    }
    function renderGrid(pop) {
      grid.innerHTML = '';
      tiles.forEach(function (w, i) {
        var d = el('div', 'tx-word' + (i === targetIdx ? ' target' : '') + (pop === i ? ' pop' : ''), esc(w));
        grid.appendChild(d);
      });
      if (pop != null) {
        setTimeout(function () { if (state.view === 'game' && document.getElementById('txMatchGrid')) renderGrid(); }, 150);
      }
    }
    function updateUi() {
      scoreEl.textContent = fmtInt(score);
      comboEl.textContent = fmtInt(combo);
      timeEl.textContent = Math.max(0, timeLeft).toFixed(1);
    }
    function end(reason) {
      if (!running) return;
      running = false;
      clearInterval(timer); timer = 0;
      input.disabled = true;
      var best = recordGame('match', score);
      bestEl.textContent = fmtInt(best);
      overEl.innerHTML =
        '<div><div class="tx-big">' + fmtInt(score) + ' 分</div><small>' + (reason === 'quit' ? '已结束' : '时间到') + ' · 最高 ' + fmtInt(best) + ' 分</small></div>' +
        '<span class="tx-spacer"></span>' +
        '<button class="tx-btn primary" type="button" id="txMatchAgain">再来一局</button>' +
        '<button class="tx-btn" type="button" data-tx-games>返回游戏列表</button>';
      bindGameBack(overEl);
      var again = $('#txMatchAgain', overEl);
      if (again) again.addEventListener('click', start);
    }
    state.endGame = function () { end('quit'); };
    function start() {
      running = true; score = 0; combo = 0; timeLeft = 60; targetIdx = 0;
      tiles = [];
      for (var i = 0; i < 9; i++) tiles.push(newWord(i ? tiles[i - 1] : ''));
      renderGrid();
      input.disabled = false; input.value = '';
      overEl.innerHTML = '';
      updateUi();
      input.focus();
      lastTs = Date.now();
      timer = setInterval(function () {
        if (!running) return;
        var now = Date.now();
        var dt = Math.min(0.5, (now - lastTs) / 1000);
        lastTs = now;
        timeLeft -= dt;
        if (timeLeft <= 0) { timeLeft = 0; updateUi(); end('time'); return; }
        updateUi();
      }, 100);
    }
    input.addEventListener('input', function () {
      if (!running) return;
      var v = (input.value || '').trim().toLowerCase();
      if (!v) return;
      var target = tiles[targetIdx] || '';
      if (v === target) {
        combo += 1;
        score += 10 + Math.min(20, combo * 2);
        input.value = '';
        var old = targetIdx;
        tiles[old] = newWord(target);
        var popIdx = old;
        renderGrid(popIdx);
        pickTarget();
        renderGrid(popIdx);
        updateUi();
      } else if (target.indexOf(v) !== 0) {
        input.value = '';
        combo = 0;
        updateUi();
      }
    });
    overEl.innerHTML =
      '<div><div class="tx-big">单词消消乐</div><small>60 秒 · 输入高亮单词 · 连击有加成</small></div>' +
      '<span class="tx-spacer"></span><button class="tx-btn primary" type="button" id="txMatchStart">开始游戏</button>';
    var startBtn = $('#txMatchStart', overEl);
    if (startBtn) startBtn.addEventListener('click', start);
    state.cleanup = function () { running = false; if (timer) clearInterval(timer); timer = 0; };
  }

  /* ---------- 键位打地鼠 ---------- */
  function startMole(body) {
    var keys = [
      ['A', '左小指'], ['S', '左无名指'], ['D', '左中指'], ['F', '左食指'],
      ['J', '右食指'], ['K', '右中指'], ['L', '右无名指'], [';', '右小指']
    ];
    body.innerHTML =
      gameHeader('键位打地鼠', '🐹') +
      '<div class="tx-hud"><div class="tx-hud-item">得分<b id="txMoleScore">0</b></div><div class="tx-hud-item">连击<b id="txMoleCombo">0</b></div><div class="tx-hud-item">命中<b id="txMoleHits">0</b></div><div class="tx-hud-item">时间<b id="txMoleTime">60.0</b></div><div class="tx-hud-item">最高<b id="txMoleBest">' + fmtInt(ex.games.mole.best) + '</b></div></div>' +
      '<div class="tx-key-grid" id="txMoleGrid"></div>' +
      '<p class="tx-game-hint">高亮哪个键，就按键盘上的那个键；手机也可以直接点。按错会打断连击。60 秒内尽量多命中。</p>' +
      '<div id="txMoleOver" class="tx-game-over"></div>';
    bindGameBack(body);
    var grid = $('#txMoleGrid', body), overEl = $('#txMoleOver', body);
    var scoreEl = $('#txMoleScore', body), comboEl = $('#txMoleCombo', body), hitsEl = $('#txMoleHits', body), timeEl = $('#txMoleTime', body), bestEl = $('#txMoleBest', body);
    var running = false, timer = 0, cur = 0, score = 0, combo = 0, hits = 0, timeLeft = 60, lastTs = 0, keyHandler = null;

    grid.innerHTML = keys.map(function (k, i) {
      return '<button class="tx-key" type="button" data-key="' + esc(k[0]) + '" data-idx="' + i + '">' + esc(k[0]) + '<small>' + esc(k[1]) + '</small></button>';
    }).join('');
    var keyEls = $$('.tx-key', grid);
    function setLit(idx) {
      cur = idx;
      keyEls.forEach(function (e, i) { e.classList.toggle('lit', i === idx); });
    }
    function flash(idx, ok) {
      var e = keyEls[idx];
      if (!e) return;
      e.classList.add(ok ? 'hit' : 'miss');
      setTimeout(function () { e.classList.remove('hit'); e.classList.remove('miss'); }, 160);
    }
    function updateUi() {
      scoreEl.textContent = fmtInt(score);
      comboEl.textContent = fmtInt(combo);
      hitsEl.textContent = fmtInt(hits);
      timeEl.textContent = Math.max(0, timeLeft).toFixed(1);
    }
    function pickNext() {
      var n = Math.floor(Math.random() * keys.length);
      if (n === cur) n = (n + 1 + Math.floor(Math.random() * (keys.length - 1))) % keys.length;
      setLit(n);
    }
    function hit(idx) {
      if (!running) return;
      if (idx === cur) {
        hits += 1; combo += 1;
        score += 10 + Math.min(20, combo * 2);
        flash(idx, true);
        pickNext();
        updateUi();
      } else {
        combo = 0;
        flash(idx, false);
        updateUi();
      }
    }
    function end(reason) {
      if (!running) return;
      running = false;
      if (timer) clearInterval(timer); timer = 0;
      if (keyHandler) { document.removeEventListener('keydown', keyHandler, true); keyHandler = null; }
      var best = recordGame('mole', score);
      bestEl.textContent = fmtInt(best);
      overEl.innerHTML =
        '<div><div class="tx-big">' + fmtInt(score) + ' 分</div><small>' + (reason === 'quit' ? '已结束' : '时间到') + ' · 命中 ' + fmtInt(hits) + ' · 最高 ' + fmtInt(best) + ' 分</small></div>' +
        '<span class="tx-spacer"></span>' +
        '<button class="tx-btn primary" type="button" id="txMoleAgain">再来一局</button>' +
        '<button class="tx-btn" type="button" data-tx-games>返回游戏列表</button>';
      bindGameBack(overEl);
      var again = $('#txMoleAgain', overEl);
      if (again) again.addEventListener('click', start);
    }
    state.endGame = function () { end('quit'); };
    function start() {
      running = true; score = 0; combo = 0; hits = 0; timeLeft = 60; cur = 0;
      keyEls.forEach(function (e) { e.classList.remove('lit', 'hit', 'miss'); });
      setLit(Math.floor(Math.random() * keys.length));
      overEl.innerHTML = '';
      updateUi();
      lastTs = Date.now();
      if (timer) clearInterval(timer);
      timer = setInterval(function () {
        if (!running) return;
        var now = Date.now();
        var dt = Math.min(0.5, (now - lastTs) / 1000);
        lastTs = now;
        timeLeft -= dt;
        if (timeLeft <= 0) { timeLeft = 0; updateUi(); end('time'); return; }
        updateUi();
      }, 100);
      keyHandler = function (e) {
        if (!running || state.view !== 'game' || !state.open) return;
        if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
        var k = String(e.key || '');
        if (k.length !== 1) return;
        k = k.toUpperCase();
        var idx = -1;
        keys.forEach(function (kk, i) { if (kk[0] === k) idx = i; });
        if (idx >= 0) {
          e.preventDefault();
          e.stopPropagation();
          hit(idx);
        }
      };
      document.addEventListener('keydown', keyHandler, true);
    }
    grid.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-idx]') : null;
      if (!b) return;
      hit(parseInt(b.getAttribute('data-idx'), 10));
    });
    overEl.innerHTML =
      '<div><div class="tx-big">键位打地鼠</div><small>60 秒 · 高亮哪个按哪个 · 手机可点按</small></div>' +
      '<span class="tx-spacer"></span><button class="tx-btn primary" type="button" id="txMoleStart">开始游戏</button>';
    var startBtn = $('#txMoleStart', overEl);
    if (startBtn) startBtn.addEventListener('click', start);
    state.cleanup = function () {
      running = false;
      if (timer) clearInterval(timer); timer = 0;
      if (keyHandler) { document.removeEventListener('keydown', keyHandler, true); keyHandler = null; }
    };
  }

  /* ============================================================
     自定义课程
     ============================================================ */
  function renderCustom() {
    var body = document.getElementById('txBody');
    custom = loadCustom();
    body.innerHTML =
      '<p class="tx-note"><b>自定义课程</b>：把你自己的文章、单词表或代码片段添加到本机，随时拿来练打字。最多 ' + MAX_CUSTOM + ' 字，数据只保存在当前设备。</p>' +
      '<div class="tx-form-card">' +
        '<h4 style="margin:0 0 10px;font-size:14px;font-weight:850">＋ 新建课程</h4>' +
        '<div class="tx-form-grid">' +
          '<div class="tx-field"><label>课程名称</label><input class="tx-input" id="txCusTitle" maxlength="40" placeholder="例如：我的英语单词表"></div>' +
          '<div class="tx-field"><label>内容类型</label><select class="tx-select" id="txCusCat"><option value="zh">中文</option><option value="en">英文</option><option value="code">编程</option></select></div>' +
        '</div>' +
        '<div class="tx-field"><label>练习内容（换行会保留）</label><textarea class="tx-textarea" id="txCusText" maxlength="' + MAX_CUSTOM + '" placeholder="把想练的文字粘贴到这里…"></textarea></div>' +
        '<div class="tx-between"><span class="tx-char-count" id="txCusCount">0 / ' + MAX_CUSTOM + ' 字</span><span class="tx-spacer"></span><button class="tx-btn primary" type="button" id="txCusAdd">保存课程</button></div>' +
        '<p id="txCusMsg" style="margin:8px 0 0;font-size:11.5px;color:var(--k-muted);min-height:16px"></p>' +
      '</div>' +
      '<div class="tx-section-title">我的课程 <small id="txCusNum"></small></div>' +
      '<div id="txCusList"></div>';
    var titleEl = $('#txCusTitle', body), catEl = $('#txCusCat', body), textEl = $('#txCusText', body), countEl = $('#txCusCount', body), msgEl = $('#txCusMsg', body), addBtn = $('#txCusAdd', body), listEl = $('#txCusList', body);
    function updateCount() { countEl.textContent = Array.from(textEl.value || '').length + ' / ' + MAX_CUSTOM + ' 字'; }
    textEl.addEventListener('input', updateCount);
    updateCount();
    function refreshList() {
      custom = loadCustom();
      $('#txCusNum', body).textContent = custom.length ? '共 ' + custom.length + ' 个' : '';
      if (!custom.length) {
        listEl.innerHTML = '<div class="tx-empty">还没有自定义课程。<br>在上面填好名称和内容，点「保存课程」就能开始练习。</div>';
        return;
      }
      listEl.innerHTML = custom.slice().reverse().map(function (c) {
        return '<div class="tx-course">' +
          '<div><b>' + esc(c.title) + '</b><small>' + catLabel(c.cat) + ' · ' + Array.from(c.text).length + ' 字 · ' + shortDate(c.created) + '</small></div>' +
          '<div class="tx-actions"><button class="tx-btn primary sm" type="button" data-cus-go="' + esc(c.id) + '">开始练习</button><button class="tx-btn danger sm" type="button" data-cus-del="' + esc(c.id) + '">删除</button></div>' +
        '</div>';
      }).join('');
    }
    addBtn.addEventListener('click', function () {
      var title = (titleEl.value || '').trim();
      var text = normalizeText(textEl.value);
      if (title.length < 1) { msgEl.textContent = '请先填写课程名称。'; titleEl.focus(); return; }
      if (text.length < 2) { msgEl.textContent = '内容太短，至少输入 2 个字。'; textEl.focus(); return; }
      if (Array.from(text).length > MAX_CUSTOM) { msgEl.textContent = '内容超过 ' + MAX_CUSTOM + ' 字，请缩短。'; return; }
      var item = { id: 'c' + Date.now() + Math.floor(Math.random() * 999), title: title.slice(0, 40), cat: catEl.value, text: text, created: Date.now() };
      custom.push(item);
      saveCustom();
      titleEl.value = ''; textEl.value = ''; updateCount();
      msgEl.textContent = '已保存课程「' + item.title + '」，可以开始了。';
      refreshList();
    });
    listEl.addEventListener('click', function (e) {
      var go = e.target.closest ? e.target.closest('[data-cus-go]') : null;
      var del = e.target.closest ? e.target.closest('[data-cus-del]') : null;
      if (go) {
        var id = go.getAttribute('data-cus-go');
        var c = custom.filter(function (x) { return x.id === id; })[0];
        if (c) {
          openTyping({
            kind: 'custom', title: c.title, text: c.text, cat: c.cat,
            tab: 'custom', originView: 'custom', timeLimit: null, keypad: false,
            unit: c.cat === 'zh' ? '字/分' : '词/分'
          });
        }
      } else if (del) {
        var did = del.getAttribute('data-cus-del');
        var d = custom.filter(function (x) { return x.id === did; })[0];
        if (d && window.confirm('删除自定义课程「' + d.title + '」？')) {
          custom = custom.filter(function (x) { return x.id !== did; });
          saveCustom();
          refreshList();
          msgEl.textContent = '已删除课程。';
        }
      }
    });
    refreshList();
  }

  /* ============================================================
     数据报告
     ============================================================ */
  function sessionLabel(s) {
    if (s.kind === 'test') return '打字测试';
    if (s.kind === 'custom') return '自定义：' + (s.title || '课程');
    if (s.kind === 'keypad') return '数字小键盘';
    if (s.kind === 'shuangpin') return '双拼练习';
    if (s.content === 'zh') return '中文文章';
    if (s.content === 'en') return '英文单词';
    if (s.content === 'code') return '编程代码';
    return s.title || '练习';
  }
  function allSessions() {
    var main = getMain();
    var arr = [];
    main.sessions.forEach(function (s) {
      arr.push({ t: s.t || 0, speed: Number(s.speed) || 0, acc: Number(s.acc) || 0, sec: Number(s.sec) || 0, chars: Number(s.chars) || 0, unit: s.unit || '', label: sessionLabel(s), src: 'main' });
    });
    ex.sessions.forEach(function (s) {
      arr.push({ t: s.t || 0, speed: Number(s.speed) || 0, acc: Number(s.acc) || 0, sec: Number(s.sec) || 0, chars: Number(s.chars) || 0, unit: s.unit || '', label: sessionLabel(s), src: 'ext' });
    });
    return arr.filter(function (s) { return isFinite(s.speed); }).sort(function (a, b) { return a.t - b.t; });
  }
  function computeReport() {
    var all = allSessions();
    var total = all.length;
    var totalSec = 0, totalChars = 0, accSum = 0, speedSum = 0, best = 0, bestUnit = '';
    var dayset = {};
    all.forEach(function (s) {
      totalSec += s.sec;
      totalChars += s.chars;
      accSum += s.acc * Math.max(1, s.chars || 1);
      speedSum += s.speed;
      if (s.speed > best) { best = s.speed; bestUnit = s.unit; }
      dayset[dateKey(s.t)] = true;
    });
    var weights = 0;
    all.forEach(function (s) { weights += Math.max(1, s.chars || 1); });
    var avgAcc = weights ? accSum / weights : 0;
    var avgSpeed = total ? speedSum / total : 0;
    var dates = Object.keys(dayset).sort();
    var streak = 0;
    if (dates.length) {
      var d = new Date();
      var today = dateKey(d.getTime());
      var cursor = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      var hasToday = !!dayset[today];
      if (!hasToday) cursor.setDate(cursor.getDate() - 1);
      while (dayset[dateKey(cursor.getTime())]) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      }
    }
    var main = getMain();
    var keyErrors = main.keyErrors || {};
    var weak = Object.keys(keyErrors).map(function (k) { return [k, Number(keyErrors[k]) || 0]; })
      .filter(function (p) { return p[1] > 0; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8);
    var gamePlays = 0;
    ['rain', 'match', 'mole'].forEach(function (k) { gamePlays += (ex.games[k] && ex.games[k].plays) || 0; });
    var allGames = ex.games.rain.plays > 0 && ex.games.match.plays > 0 && ex.games.mole.plays > 0;
    return {
      all: all, total: total, totalSec: totalSec, totalChars: totalChars,
      avgAcc: avgAcc, avgSpeed: avgSpeed, best: best, bestUnit: bestUnit,
      days: dates.length, streak: streak, weak: weak, customCount: custom.length,
      gamePlays: gamePlays, allGames: allGames, dates: dates
    };
  }
  function trendSvg(all) {
    var list = all.slice(-14);
    if (list.length < 2) return '<div class="tx-empty">完成 2 次以上练习后显示速度趋势。<br>主界面练习和扩展中心里的测试/自定义练习都会计入这里。</div>';
    var W = 640, H = 170, padL = 34, padR = 16, padT = 18, padB = 26;
    var vals = list.map(function (s) { return s.speed; });
    var max = Math.max.apply(null, vals), min = Math.min.apply(null, vals);
    if (max === min) { max += 1; min = Math.max(0, min - 1); }
    var iw = W - padL - padR, ih = H - padT - padB;
    var pts = list.map(function (s, i) {
      var x = padL + (list.length === 1 ? iw / 2 : i * iw / (list.length - 1));
      var y = padT + ih - (s.speed - min) / (max - min) * ih;
      return { x: x, y: y, s: s };
    });
    var poly = pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ');
    var html = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="速度趋势">';
    for (var g = 0; g < 4; g++) {
      var gy = padT + ih * g / 3;
      html += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="var(--k-line)" stroke-width="1"/>';
    }
    html += '<polyline points="' + poly + '" fill="none" stroke="#0e9fb2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    pts.forEach(function (p) {
      html += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.4" fill="#ffd60a" stroke="#0e9fb2" stroke-width="1.4"/>';
    });
    html += '<text x="4" y="' + (padT + 4) + '" font-size="10" fill="var(--k-muted)">' + fmtInt(max) + '</text>';
    html += '<text x="4" y="' + (H - padB) + '" font-size="10" fill="var(--k-muted)">' + fmtInt(min) + '</text>';
    html += '<text x="' + padL + '" y="' + (H - 6) + '" font-size="10" fill="var(--k-muted)">' + shortDate(list[0].t) + '</text>';
    html += '<text x="' + (W - padR) + '" y="' + (H - 6) + '" font-size="10" fill="var(--k-muted)" text-anchor="end">' + shortDate(list[list.length - 1].t) + '</text>';
    html += '</svg>';
    return html;
  }
  function weakLabel(k) {
    return k === ' ' ? '空格' : k === '\n' ? '回车' : k === 'Tab' ? 'Tab' : k === 'Enter' ? 'Enter' : k === 'Backspace' ? '退格' : k;
  }
  function renderReport() {
    var body = document.getElementById('txBody');
    var r = computeReport();
    var games = ex.games;
    var ach = [
      { icon: '🌱', name: '启程', desc: '完成第 1 次练习', got: r.total >= 1 },
      { icon: '🔥', name: '坚持', desc: '累计练习 10 次', got: r.total >= 10 },
      { icon: '⚡', name: '速度达人', desc: '单次速度 ≥ 40', got: r.best >= 40 },
      { icon: '🎯', name: '精准大师', desc: '平均准确率 ≥ 98%', got: r.total >= 5 && r.avgAcc >= 98 },
      { icon: '🎮', name: '游戏玩家', desc: '玩过任意游戏', got: r.gamePlays > 0 },
      { icon: '🏆', name: '全能玩家', desc: '三款游戏都玩过', got: r.allGames },
      { icon: '✍️', name: '自创课程', desc: '创建 1 个自定义课程', got: r.customCount >= 1 },
      { icon: '📅', name: '三日不辍', desc: '累计练习 3 天', got: r.days >= 3 }
    ];
    var recent = r.all.slice(-8).reverse();
    body.innerHTML =
      '<p class="tx-note"><b>数据报告</b>：汇总主界面的练习记录与扩展中心里的测试、自定义课程、小键盘、双拼和游戏。全部保存在本机，无需账号，也不会上传云端。</p>' +
      '<div class="tx-stats">' +
        '<div class="tx-stat"><span>练习次数</span><b>' + fmtInt(r.total) + '</b><small>含主界面与扩展练习</small></div>' +
        '<div class="tx-stat"><span>平均速度</span><b>' + fmtInt(r.avgSpeed) + '</b><small>各项按原单位平均</small></div>' +
        '<div class="tx-stat"><span>平均准确率</span><b>' + r.avgAcc.toFixed(1) + '%</b><small>按练习字符数加权</small></div>' +
        '<div class="tx-stat"><span>累计时长</span><b style="font-size:18px;padding-top:4px">' + fmtDuration(r.totalSec) + '</b><small>有效练习时间</small></div>' +
      '</div>' +
      '<div class="tx-row" style="margin-bottom:12px">' +
        '<span class="tx-pill">最快 ' + fmtInt(r.best) + ' ' + esc(r.bestUnit || '') + '</span>' +
        '<span class="tx-pill">共 ' + fmtInt(r.totalChars) + ' 字/词</span>' +
        '<span class="tx-pill">练习 ' + fmtInt(r.days) + ' 天</span>' +
        '<span class="tx-pill">连续 ' + fmtInt(r.streak) + ' 天</span>' +
        '<span class="tx-pill">自定义课程 ' + fmtInt(r.customCount) + '</span>' +
        '<span class="tx-spacer"></span><button class="tx-btn sm" type="button" id="txRepRefresh">↻ 刷新</button>' +
      '</div>' +
      '<div class="tx-chart-box"><div class="tx-between" style="margin-bottom:6px"><div class="tx-section-title" style="margin:0">速度趋势 <small>最近 14 次</small></div></div>' + trendSvg(r.all) + '</div>' +
      '<div class="tx-grid g2" style="margin-bottom:14px">' +
        '<div class="tx-card"><div class="tx-section-title" style="margin-bottom:8px">🎮 游戏最高分</div>' +
          '<div class="tx-row"><span class="tx-pill">🌧️ 字母雨 ' + fmtInt(games.rain.best) + '</span><span class="tx-pill">🫧 消消乐 ' + fmtInt(games.match.best) + '</span><span class="tx-pill">🐹 打地鼠 ' + fmtInt(games.mole.best) + '</span></div>' +
          '<p style="margin-top:8px">游戏局数：' + fmtInt(r.gamePlays) + ' 局。无排行榜，只和自己比。</p></div>' +
        '<div class="tx-card"><div class="tx-section-title" style="margin-bottom:8px">🎯 易错按键</div>' +
          (r.weak.length ? '<div class="tx-weak">' + r.weak.map(function (p) { return '<span>' + esc(weakLabel(p[0])) + '<b>' + fmtInt(p[1]) + '</b></span>'; }).join('') + '</div>' : '<p>还没有易错按键数据。完成主界面打字练习后，这里会显示你最常按错的键。</p>') +
        '</div>' +
      '</div>' +
      '<div class="tx-section-title">🏅 成长成就</div>' +
      '<div class="tx-ach" style="margin-bottom:16px">' +
        ach.map(function (a) {
          return '<div class="tx-ach-item' + (a.got ? ' got' : '') + '"><i>' + a.icon + '</i><b>' + a.name + '</b><small>' + a.desc + '</small></div>';
        }).join('') +
      '</div>' +
      '<div class="tx-section-title">🕘 最近练习</div>' +
      (recent.length ?
        '<div class="tx-recent">' + recent.map(function (s) {
          return '<div class="tx-recent-row"><b>' + esc(s.label) + '</b><span>' + shortDate(s.t) + '</span><em>' + fmtInt(s.speed) + ' ' + esc(s.unit || '') + '</em><em>' + fmtInt(s.acc) + '%</em></div>';
        }).join('') + '</div>'
        : '<div class="tx-empty">还没有练习记录。去主界面或「打字测试」练一次，这里就会有数据。</div>') +
      '<p class="tx-note" style="margin-top:14px">提示：主界面右侧的「易错点分析 / 进步曲线」仍会单独显示主界面练习；这里汇总得更完整。数据保存在浏览器 localStorage（APK 内保存在应用数据）中，清除数据会丢失。</p>';
    $('#txRepRefresh', body).addEventListener('click', function () { renderReport(); });
  }

  /* ============================================================
     打字测试
     ============================================================ */
  function renderTestSetup() {
    var body = document.getElementById('txBody');
    body.innerHTML =
      '<p class="tx-note"><b>打字测试</b>：选一种内容和时长，开始后从第一次输入计时。中文按「字/分」，英文与代码按「词/分」（5 个字符 = 1 词）。结果会计入数据报告。</p>' +
      '<div class="tx-card">' +
        '<h4 style="margin-bottom:12px">⏱️ 开始一次测试</h4>' +
        '<div class="tx-test-opts">' +
          '<div class="tx-field" style="margin:0"><label>内容</label><select class="tx-select" id="txTestCat"><option value="zh">中文文章</option><option value="en">英文文章</option><option value="code">编程代码</option></select></div>' +
          '<div class="tx-field" style="margin:0"><label>时长</label><select class="tx-select" id="txTestTime"><option value="30">30 秒</option><option value="60" selected>60 秒</option></select></div>' +
          '<span class="tx-spacer"></span><button class="tx-btn primary" type="button" id="txTestGo" style="padding:10px 18px">开始测试</button>' +
        '</div>' +
        '<p style="margin:10px 0 0">测试中可随时按「结束」提前结算；按「重来」换一篇同类型内容。测试不计入主界面的易错按键热力图，但会计入本扩展中心的数据报告。</p>' +
      '</div>' +
      '<div class="tx-grid g3" style="margin-top:14px">' +
        '<div class="tx-card"><h4>⏱️ 30 秒</h4><p>短时冲刺，适合每天热身。</p></div>' +
        '<div class="tx-card"><h4>⏱️ 60 秒</h4><p>标准测试，速度与稳定兼顾。</p></div>' +
        '<div class="tx-card"><h4>📊 数据报告</h4><p>测试完成后自动保存，可在「数据报告」查看趋势。</p></div>' +
      '</div>';
    $('#txTestGo', body).addEventListener('click', function () {
      var cat = $('#txTestCat', body).value;
      var time = parseInt($('#txTestTime', body).value, 10) || 60;
      var text = choose(TEST_TEXTS[cat] || TEST_TEXTS.zh);
      openTyping({ kind: 'test', title: '打字测试 · ' + catLabel(cat), text: text, cat: cat, tab: 'test', originView: 'test', timeLimit: time, keypad: false, unit: cat === 'zh' ? '字/分' : '词/分' });
    });
  }

  /* ---------- 通用打字引擎 ---------- */
  function renderTypingShell(title, opts, extraClass) {
    return '<div class="tx-typing-top"><span class="tx-pill y">' + esc(title) + '</span>' +
      '<span class="tx-pill">' + (opts.timeLimit ? (opts.timeLimit + ' 秒') : '不限时') + '</span>' +
      '<span class="tx-spacer"></span><button class="tx-btn sm" type="button" id="txTypeRestart">重来</button><button class="tx-btn sm" type="button" id="txTypeBack">返回</button></div>' +
      '<div class="tx-live"><div class="tx-hud-item">时间<b id="txLiveTime">' + (opts.timeLimit ? opts.timeLimit.toFixed(1) : '0.0') + '</b></div>' +
      '<div class="tx-hud-item">速度<b id="txLiveSpeed">0</b></div>' +
      '<div class="tx-hud-item">准确率<b id="txLiveAcc">100%</b></div>' +
      '<div class="tx-hud-item">进度<b id="txLiveProg">0 / ' + (opts.chars ? opts.chars.length : 0) + '</b></div></div>' +
      '<div class="tx-target' + (extraClass ? ' ' + extraClass : '') + '" id="txTarget" tabindex="0"></div>' +
      '<textarea class="tx-typing-input" id="txTypeInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (opts.keypad ? '用下方数字键盘或电脑数字键输入…' : (opts.textKind === 'zh' ? '在这里输入文字（中文可用输入法）…' : '在这里输入…')) + '"></textarea>' +
      (opts.keypad ? '<div class="tx-numpad" id="txNumpad">' + [7, 8, 9, 4, 5, 6, 1, 2, 3].map(function (n) { return '<button type="button" data-num="' + n + '">' + n + '</button>'; }).join('') + '<button type="button" class="wide" data-num="0">0</button><button type="button" data-num="back">⌫</button></div>' : '') +
      '<div class="tx-typing-actions"><button class="tx-btn" type="button" id="txTypeEnd">结束</button></div>' +
      '<div id="txTypeResult" class="tx-typing-result" style="display:none"></div>';
  }

  function openTyping(opts) {
    cleanupCurrent();
    state.view = 'typing';
    state.tab = opts.tab || 'test';
    renderTabs();
    var body = document.getElementById('txBody');
    body.scrollTop = 0;
    renderTyping(body, opts);
  }

  function renderTyping(body, opts) {
    var raw = normalizeText(opts.text);
    var chars = Array.from(raw);
    if (!chars.length) {
      body.innerHTML = '<div class="tx-empty">内容为空，无法开始练习。</div>';
      return;
    }
    var isZh = /[\u3400-\u9fff]/.test(raw);
    var unit = opts.unit || (opts.kind === 'keypad' ? '字符/分' : (isZh ? '字/分' : '词/分'));
    var textKind = opts.cat || (isZh ? 'zh' : 'en');
    var targetMode = opts.kind === 'keypad' ? 'digits' : (isZh ? 'zh' : 'en');
    body.innerHTML = renderTypingShell(opts.title || '练习', { timeLimit: opts.timeLimit || 0, chars: chars, keypad: !!opts.keypad, textKind: textKind }, targetMode === 'zh' ? 'zh' : '');
    var targetBox = $('#txTarget', body), input = $('#txTypeInput', body), timeEl = $('#txLiveTime', body), speedEl = $('#txLiveSpeed', body), accEl = $('#txLiveAcc', body), progEl = $('#txLiveProg', body), resEl = $('#txTypeResult', body);
    var spans = [];
    targetBox.innerHTML = '';
    chars.forEach(function (ch) {
      var sp = document.createElement('span');
      sp.textContent = ch;
      targetBox.appendChild(sp);
      spans.push(sp);
    });
    var started = false, finished = false, startTs = 0, timer = 0, composing = false, lastPaint = 0;
    var finishReason = '';

    function typedArr() { return Array.from(input.value || ''); }
    function calc(elapsedSec) {
      var typed = typedArr();
      var correct = 0;
      for (var i = 0; i < typed.length; i++) {
        if (i < chars.length && typed[i] === chars[i]) correct++;
      }
      var typedCount = typed.length;
      var acc = typedCount > 0 ? correct / typedCount * 100 : 100;
      var sec = Math.max(1.0, elapsedSec);
      var min = sec / 60;
      var speed;
      if (opts.kind === 'keypad') speed = Math.round(correct / min);
      else if (isZh) speed = Math.round(correct / min);
      else speed = Math.round((correct / 5) / min);
      return { typed: typed, correct: correct, typedCount: typedCount, acc: acc, speed: speed, sec: sec };
    }
    function paint() {
      var typed = typedArr();
      for (var i = 0; i < spans.length; i++) {
        var cls = '';
        if (i < typed.length) cls = typed[i] === chars[i] ? 'ok' : 'bad';
        else if (i === typed.length) cls = 'cur';
        spans[i].className = cls;
      }
      var cur = spans[Math.min(typed.length, spans.length - 1)];
      if (cur && typed.length < spans.length) {
        var top = cur.offsetTop;
        if (top > targetBox.scrollTop + targetBox.clientHeight - 34) {
          targetBox.scrollTop = Math.max(0, top - targetBox.clientHeight + 70);
        }
      }
      progEl.textContent = Math.min(typed.length, chars.length) + ' / ' + chars.length;
    }
    function updateLive(elapsed) {
      var c = calc(elapsed);
      speedEl.textContent = c.speed;
      accEl.textContent = (c.typedCount ? c.acc : 100).toFixed(0) + '%';
      return c;
    }
    function begin() {
      if (started) return;
      started = true;
      startTs = performance.now();
      timer = setInterval(function () {
        if (finished) return;
        var elapsed = (performance.now() - startTs) / 1000;
        if (opts.timeLimit) {
          var left = Math.max(0, opts.timeLimit - elapsed);
          timeEl.textContent = left.toFixed(1) + 's';
          if (left <= 0) { finish('time'); return; }
          updateLive(elapsed);
        } else {
          timeEl.textContent = elapsed.toFixed(1) + 's';
          updateLive(elapsed);
        }
      }, 100);
    }
    function stopTimer() {
      if (timer) clearInterval(timer);
      timer = 0;
    }
    function finish(reason) {
      if (finished) return;
      finished = true;
      finishReason = reason;
      stopTimer();
      input.readOnly = true;
      var elapsed = started ? (performance.now() - startTs) / 1000 : 0;
      if (opts.timeLimit && reason === 'time') elapsed = opts.timeLimit;
      var c = calc(elapsed);
      if (!c.typedCount && (reason === 'quit' || reason === 'end')) {
        switchView(opts.originView || 'test');
        return;
      }
      timeEl.textContent = elapsed.toFixed(1) + 's';
      var finalAcc = c.typedCount ? c.acc : 100;
      var sec = Math.round(c.sec * 10) / 10;
      var session = { t: Date.now(), kind: opts.kind || 'test', title: opts.title || '练习', unit: unit, speed: c.speed, acc: Math.round(finalAcc), sec: sec, chars: c.correct, score: Math.round(c.speed * finalAcc / 10) };
      ex.sessions.push(session);
      saveEx();
      paint();
      resEl.style.display = 'block';
      var label = opts.kind === 'custom' ? '自定义课程练习' : opts.kind === 'keypad' ? '数字小键盘练习' : '打字测试';
      var reasonText = reason === 'time' ? '时间到' : (reason === 'quit' || reason === 'end' ? '已提前结束' : '完成');
      resEl.innerHTML =
        '<h4>✅ ' + label + ' · ' + reasonText + '</h4>' +
        '<div class="tx-result-grid">' +
          '<div class="tx-res"><span>速度</span><b>' + fmtInt(c.speed) + '</b><small>' + esc(unit) + '</small></div>' +
          '<div class="tx-res"><span>准确率</span><b>' + fmtInt(finalAcc) + '%</b><small>' + fmtInt(c.correct) + ' / ' + fmtInt(c.typedCount) + ' 正确</small></div>' +
          '<div class="tx-res"><span>用时</span><b>' + sec.toFixed(1) + '</b><small>秒</small></div>' +
          '<div class="tx-res"><span>正确字符</span><b>' + fmtInt(c.correct) + '</b><small>目标 ' + fmtInt(chars.length) + '</small></div>' +
        '</div>' +
        '<div class="tx-row"><button class="tx-btn primary" type="button" id="txResAgain">再来一次</button><button class="tx-btn" type="button" id="txResBack">返回</button><button class="tx-btn" type="button" id="txResReport">查看数据报告</button></div>';
      $('#txResAgain', resEl).addEventListener('click', function () { openTyping(opts); });
      $('#txResBack', resEl).addEventListener('click', function () { switchView(opts.originView || 'test'); });
      $('#txResReport', resEl).addEventListener('click', function () { switchView('report'); });
    }
    function onInput() {
      if (finished) return;
      if (!started) {
        if (!(input.value || '').length) return;
        begin();
      }
      paint();
      var elapsed = started ? (performance.now() - startTs) / 1000 : 0;
      updateLive(elapsed);
      if (opts.timeLimit) {
        var left = Math.max(0, opts.timeLimit - elapsed);
        timeEl.textContent = left.toFixed(1) + 's';
      }
      var typed = typedArr();
      if (typed.length >= chars.length) finish('done');
    }
    input.addEventListener('compositionstart', function () { composing = true; });
    input.addEventListener('compositionend', function () { composing = false; onInput(); });
    input.addEventListener('input', function () { if (!composing) onInput(); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') { e.preventDefault(); input.value += '\t'; onInput(); }
    });
    targetBox.addEventListener('click', function () { input.focus(); });
    var endBtn = $('#txTypeEnd', body);
    if (endBtn) endBtn.addEventListener('click', function () { finish('quit'); });
    $('#txTypeRestart', body).addEventListener('click', function () { openTyping(opts); });
    $('#txTypeBack', body).addEventListener('click', function () { switchView(opts.originView || 'test'); });
    if (opts.keypad) {
      var pad = $('#txNumpad', body);
      pad.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-num]') : null;
        if (!b || finished) return;
        var v = b.getAttribute('data-num');
        if (v === 'back') input.value = (input.value || '').slice(0, -1);
        else input.value = (input.value || '') + v;
        if (!started && input.value.length) begin();
        onInput();
        input.focus();
      });
    }
    paint();
    var isMobile = document.body.classList.contains('is-mobile');
    if (!isMobile) setTimeout(function () { try { input.focus(); } catch (e) { } }, 60);
    state.cleanup = function () { finished = true; stopTimer(); };
  }

  function renderKeypadSetup() {
    var body = document.getElementById('txBody');
    body.innerHTML =
      '<p class="tx-note"><b>数字小键盘</b>：练习 0–9 数字键的盲打。电脑可用主键盘数字区或数字行，手机可直接点屏幕上的数字键盘。每次 60 秒，按正确数字个数计算速度。</p>' +
      '<div class="tx-card">' +
        '<h4 style="margin-bottom:10px">🔢 数字小键盘 · 60 秒</h4>' +
        '<p style="margin-bottom:12px">随机生成一串 96 位数字，从第一个数字开始计时。不要看键盘，尽量用右手数字区输入。</p>' +
        '<button class="tx-btn primary" type="button" id="txKeypadGo">开始练习</button>' +
      '</div>' +
      '<div class="tx-grid g3" style="margin-top:14px">' +
        '<div class="tx-card"><h4>👆 指法建议</h4><p>食指放 4 / 7，中指放 5 / 8，无名指放 6 / 9，小指负责 0 和回车；拇指负责空格。</p></div>' +
        '<div class="tx-card"><h4>⌨️ 键盘输入</h4><p>物理键盘可直接按数字；手机点下方数字键盘，点 ⌫ 删除。</p></div>' +
        '<div class="tx-card"><h4>📊 记录</h4><p>完成后自动记入数据报告；速度单位为「字符/分」。</p></div>' +
      '</div>';
    $('#txKeypadGo', body).addEventListener('click', function () {
      startKeypad();
    });
  }
  var keypadTimer = 0;
  function startKeypad() {
    openTyping({
      kind: 'keypad', title: '数字小键盘', text: null, tab: 'keypad', originView: 'keypad',
      timeLimit: 60, keypad: true, unit: '字符/分',
      _digits: true
    });
  }
  function generateDigits(n) {
    var out = '';
    for (var i = 0; i < n; i++) out += Math.floor(Math.random() * 10);
    return out;
  }
  var _origOpenTyping = openTyping;
  openTyping = function (opts) {
    if (opts && opts._digits) { opts.text = generateDigits(96); opts.unit = '字符/分'; }
    return _origOpenTyping(opts);
  };

  /* ============================================================
     小鹤双拼
     ============================================================ */
  function spCode(py) {
    py = String(py || '').toLowerCase().replace(/ü/g, 'v');
    var ini = '', fin = py;
    if (py.indexOf('zh') === 0 || py.indexOf('ch') === 0 || py.indexOf('sh') === 0) {
      ini = py.slice(0, 2); fin = py.slice(2);
    } else if (/^[bpmfdtnlgkhjqxrzcsyw]/.test(py)) {
      ini = py.slice(0, 1); fin = py.slice(1);
    }
    if (!ini) {
      if (py === 'a' || py === 'o' || py === 'e') return py + py;
      if (py === 'ai' || py === 'ei' || py === 'ao' || py === 'ou' || py === 'an' || py === 'en' || py === 'er') return py;
      if (py === 'ang') return 'ah';
      if (py === 'eng') return 'eg';
      return py.slice(0, 2);
    }
    var iniKey = SP_INITIALS[ini] || ini;
    if (/^[jqxy]$/.test(ini)) {
      if (fin === 'u') fin = 'v';
      else if (fin === 'ue') fin = 'ue';
      else if (fin === 'uan') fin = 'uan';
      else if (fin === 'un') fin = 'un';
      else if (fin === 'u') fin = 'v';
    }
    if (fin === '') return iniKey + (iniKey || '');
    var finKey;
    if (fin === 'u' && /^[jqxy]$/.test(ini)) finKey = 'v';
    else finKey = SP_FINALS[fin] || fin.slice(0, 2);
    if (/^[jqxy]$/.test(ini)) {
      if (fin === 'v') finKey = 'v';
      if (fin === 've') finKey = 't';
      if (fin === 'ue') finKey = 't';
      if (fin === 'uan') finKey = 'r';
      if (fin === 'un') finKey = 'y';
    }
    if (finKey.length > 1) finKey = finKey[0];
    return iniKey + finKey;
  }

  function renderShuangpinSetup() {
    var body = document.getElementById('txBody');
    var rows = [
      ['Q', 'iu'], ['W', 'ei'], ['E', 'e'], ['R', 'uan / er'], ['T', 'ue'], ['Y', 'un'], ['U', 'sh'], ['I', 'ch'], ['O', 'uo'], ['P', 'ie'],
      ['A', 'a'], ['S', 'ong / iong'], ['D', 'ai'], ['F', 'en'], ['G', 'eng'], ['H', 'ang'], ['J', 'an'], ['K', 'ing / uai'], ['L', 'iang / uang'],
      ['Z', 'ou'], ['X', 'ia / ua'], ['C', 'ao'], ['V', 'zh / ui / ü'], ['B', 'in'], ['N', 'iao'], ['M', 'ian']
    ];
    body.innerHTML =
      '<p class="tx-note"><b>双拼练习</b>：采用<b>小鹤双拼</b>方案，每个音节固定两键：第一键声母（zh→v、ch→i、sh→u），第二键韵母。零声母：a→aa、o→oo、e→ee；ai/an/en/er 等直接写，ang→ah、eng→eg。手机练习时请切到英文键盘。</p>' +
      '<div class="tx-card">' +
        '<h4 style="margin-bottom:8px">🀄 小鹤双拼 · 60 秒</h4>' +
        '<p style="margin-bottom:12px">屏幕出现一个拼音音节，输入对应的两键双拼码。答对自动进入下一个，答错会显示正确码。</p>' +
        '<div class="tx-row"><button class="tx-btn primary" type="button" id="txSpStart">开始练习</button><button class="tx-btn" type="button" id="txSpMapBtn">显示 / 隐藏键位表</button></div>' +
      '</div>' +
      '<div class="tx-card" id="txSpMapCard" style="margin-top:12px;display:none">' +
        '<h4 style="margin-bottom:8px">小鹤双拼键位表</h4>' +
        '<div class="tx-mapping">' + rows.map(function (r) { return '<span><b>' + r[0] + '</b> ' + r[1] + '</span>'; }).join('') + '</div>' +
        '<p style="margin:9px 0 0">声母：zh→v，ch→i，sh→u；其余声母不变。零声母：a→aa、o→oo、e→ee、ai→ai、an→an、en→en、er→er、ang→ah、eng→eg。</p>' +
      '</div>';
    $('#txSpMapBtn', body).addEventListener('click', function () {
      var card = $('#txSpMapCard', body);
      card.style.display = card.style.display === 'none' ? 'block' : 'none';
    });
    $('#txSpStart', body).addEventListener('click', function () { startShuangpin(); });
  }

  function startShuangpin() {
    cleanupCurrent();
    state.view = 'game';
    state.tab = 'shuangpin';
    renderTabs();
    var body = document.getElementById('txBody');
    body.scrollTop = 0;
    body.innerHTML =
      '<div class="tx-game-head"><h3>🀄 小鹤双拼 · 60 秒</h3><span class="tx-pill y">60 秒</span><span class="tx-spacer"></span><button class="tx-btn sm" type="button" id="txSpEnd">结束</button><button class="tx-btn sm" type="button" id="txSpBack">返回</button></div>' +
      '<div class="tx-hud"><div class="tx-hud-item">得分<b id="txSpScore">0</b></div><div class="tx-hud-item">正确<b id="txSpCorrect">0</b></div><div class="tx-hud-item">连击<b id="txSpCombo">0</b></div><div class="tx-hud-item">时间<b id="txSpTime">60.0</b></div><div class="tx-hud-item">最高<b id="txSpBest">' + fmtInt(ex.games.shp ? ex.games.shp.best : 0) + '</b></div></div>' +
      '<div class="tx-sp-wrap" id="txSpWrap">' +
        '<div class="tx-sp-head"><span class="tx-sp-syllable" id="txSpSyl">—</span><span class="tx-pill y" id="txSpHint">输入两键码</span></div>' +
        '<input class="tx-sp-input" id="txSpInput" type="text" maxlength="2" autocomplete="off" autocapitalize="off" spellcheck="false" disabled placeholder="··">' +
        '<div class="tx-sp-feedback" id="txSpFeed"></div>' +
        '<div class="tx-note" style="margin:12px 0 0">' + '提示：a→a、o→o、e→e、i→i、u→u、ü→v；iu→q、ei→w、uan→r、ue→t、un→y、uo→o、ie→p、ai→d、en→f、eng→g、ang→h、an→j、ing→k、iang→l、ou→z、ia/ua→x、ao→c、ui→v、in→b、iao→n、ian→m、ong→s、er→r。' + '</div>' +
      '</div>' +
      '<div class="tx-game-over" id="txSpOver"></div>';
    $('#txSpBack', body).addEventListener('click', function () { switchView('shuangpin'); });
    $('#txSpEnd', body).addEventListener('click', function () { if (running) end('quit'); });
    var sylEl = $('#txSpSyl', body), input = $('#txSpInput', body), feed = $('#txSpFeed', body), over = $('#txSpOver', body);
    var scoreEl = $('#txSpScore', body), correctEl = $('#txSpCorrect', body), comboEl = $('#txSpCombo', body), timeEl = $('#txSpTime', body);
    var running = false, timer = 0, cur = '', expected = '', score = 0, correct = 0, combo = 0, attempts = 0, timeLeft = 60, lastTs = 0;
    function pick() {
      var pool = SP_SYLLABLES.filter(function (s) { return s !== cur; });
      cur = choose(pool);
      expected = spCode(cur);
      sylEl.textContent = cur;
      input.value = '';
      feed.className = 'tx-sp-feedback';
      feed.textContent = '';
    }
    function updateUi() {
      scoreEl.textContent = fmtInt(score);
      correctEl.textContent = fmtInt(correct);
      comboEl.textContent = fmtInt(combo);
      timeEl.textContent = Math.max(0, timeLeft).toFixed(1);
    }
    function end(reason) {
      if (!running) return;
      running = false;
      if (timer) clearInterval(timer); timer = 0;
      input.disabled = true;
      var best = recordGame('shp', score);
      var acc = attempts ? Math.round(correct / attempts * 100) : 100;
      var elapsedSp = 60 - Math.max(0, timeLeft);
      ex.sessions.push({ t: Date.now(), kind: 'shuangpin', title: '小鹤双拼', unit: '码/分', speed: Math.round(correct / Math.max(1, elapsedSp) * 60), acc: acc, sec: Math.round(elapsedSp * 10) / 10, chars: correct, score: score });
      saveEx();
      var bEl = $('#txSpBest', body);
      if (bEl) bEl.textContent = fmtInt(best);
      over.innerHTML = '<div><div class="tx-big">' + fmtInt(score) + ' 分</div><small>' + (reason === 'quit' ? '已结束' : '时间到') + ' · 正确 ' + fmtInt(correct) + ' · 准确率 ' + acc + '% · 最高 ' + fmtInt(best) + ' 分</small></div><span class="tx-spacer"></span><button class="tx-btn primary" type="button" id="txSpAgain">再来一局</button><button class="tx-btn" type="button" id="txSpBack2">返回</button>';
      $('#txSpAgain', over).addEventListener('click', start);
      $('#txSpBack2', over).addEventListener('click', function () { switchView('shuangpin'); });
    }
    function start() {
      running = true; score = 0; correct = 0; combo = 0; attempts = 0; timeLeft = 60; cur = '';
      over.innerHTML = '';
      input.disabled = false;
      pick();
      updateUi();
      input.focus();
      lastTs = Date.now();
      timer = setInterval(function () {
        if (!running) return;
        var now = Date.now();
        var dt = Math.min(0.5, (now - lastTs) / 1000);
        lastTs = now;
        timeLeft -= dt;
        if (timeLeft <= 0) { timeLeft = 0; updateUi(); end('time'); return; }
        updateUi();
      }, 100);
    }
    input.addEventListener('input', function () {
      if (!running) return;
      var v = (input.value || '').trim().toLowerCase();
      if (v.length < 2) return;
      attempts += 1;
      if (v === expected) {
        correct += 1; combo += 1;
        score += 10 + Math.min(20, combo * 2);
        feed.className = 'tx-sp-feedback ok';
        feed.textContent = '✓ ' + cur + ' → ' + expected;
        updateUi();
        setTimeout(function () { if (running) pick(); }, 180);
      } else {
        combo = 0;
        feed.className = 'tx-sp-feedback bad';
        feed.textContent = '✗ ' + cur + ' 的双拼码是 ' + expected + '，再试一次';
        input.value = '';
        updateUi();
      }
    });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
    over.innerHTML = '';
    state.endGame = function () { end('quit'); };
    state.cleanup = function () { running = false; if (timer) clearInterval(timer); timer = 0; };
    start();
  }

  /* ============================================================
     启动
     ============================================================ */
  function init() {
    if (state.built) return;
    ensureFab();
    buildOverlay();
    injectSide();
    ensureTopBtn();
    try {
      var obs = new MutationObserver(function () { injectSide(); ensureTopBtn(); });
      obs.observe(document.body, { childList: true, subtree: true });
    } catch (e) { }
    window.addEventListener('popstate', function () {
      if (state.open) { state.pushed = false; closeNow(); }
    });
    window.TypingExtras = {
      version: VERSION,
      open: openExtras,
      close: requestClose,
      spCode: spCode,
      report: computeReport
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
