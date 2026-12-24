(function () {
  'use strict';

  const { BASE_COUNTRIES, RIVAL_HANDLES, CATEGORIES, QUESTIONS, flagSvg } = window.SN_DATA;
  const SFX = window.SN_SOUND;
  const MP = window.SN_MP;

  const STORAGE_KEY = 'smartest_nation_web_v1';
  const THEME_KEY = 'smartest_nation_theme';
  const QUESTION_TIME_MS = 12000;
  const QUESTIONS_PER_MATCH = 5;

  function defaultState() {
    return {
      countryCode: 'NG',
      handle: 'Player_' + Math.floor(100 + Math.random() * 899),
      mode: 'solo',
      selectedCategory: 'general',
      difficulty: 'standard',
      timeframe: 'season',
      elo: 1200,
      bestElo: 1200,
      games: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      totalQuestions: 0,
      totalCorrect: 0,
      streak: 0,
      bestStreak: 0,
      fastestMs: null,
      history: [],
      eloHistory: [1200],
      recentIds: [],
      vsCountries: {},
      countries: BASE_COUNTRIES.map(c => ({ ...c })),
      reportedIds: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const merged = { ...defaultState(), ...parsed };
      if (!Array.isArray(merged.recentIds)) merged.recentIds = [];
      // Merge newly added countries seamlessly
      const existingCodes = new Set(merged.countries.map(c => c.code));
      for (const bc of BASE_COUNTRIES) {
        if (!existingCodes.has(bc.code)) merged.countries.push({ ...bc });
      }
      return merged;
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  let state = loadState();
  let activeView = 'play';
  let match = null;
  let timerInterval = null;
  let spinInterval = null;
  let oppTimeout = null;
  let advanceTimeout = null;
  let toastTimeout = null;
  let resetConfirming = false;
  let lastTickSec = null;

  // Theme
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  }
  const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })();
  if (savedTheme) applyTheme(savedTheme);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) applyTheme('dark');

  // Sound mute icon
  function renderMuteBtn() {
    const btn = document.getElementById('mute-toggle');
    const icon = document.getElementById('mute-icon');
    const m = SFX.isMuted();
    btn.classList.toggle('muted', m);
    btn.setAttribute('aria-label', m ? 'Unmute sound effects' : 'Mute sound effects');
    icon.innerHTML = m
      ? '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>'
      : '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
  }

  // Confetti celebration
  function launchConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#ffffff', '#16a34a'];
    const particles = Array.from({ length: 90 }, () => ({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * 0.35 + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 11,
      vy: -(6 + Math.random() * 8),
      size: 5 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      life: 1
    }));

    let frame = 0;
    const step = () => {
      frame++;
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26;
        p.vx *= 0.99;
        p.rot += p.vr;
        p.life -= 0.013;
        if (p.life > 0 && p.y < h + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          ctx.restore();
        }
      }
      if (alive && frame < 140) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(step);
  }

  // Elo helpers
  function expectedScore(rA, rB) {
    return 1 / (1 + Math.pow(10, (rB - rA) / 400));
  }

  function calcEloDelta(playerRating, oppRating, score, gamesPlayed) {
    const k = gamesPlayed < 20 ? 40 : 16;
    let delta = Math.round(k * (score - expectedScore(playerRating, oppRating)));
    if (score === 1 && delta < 1) delta = 1;
    return delta;
  }

  function getCountry(code) {
    return state.countries.find(c => c.code === code) || state.countries[0];
  }

  function sortedCountries(tf) {
    const key = tf === 'weekly' ? 'weekly' : tf === 'alltime' ? 'alltime' : 'season';
    return [...state.countries].sort((a, b) => b[key] - a[key]);
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function clearMatchTimers() {
    clearInterval(timerInterval);
    clearInterval(spinInterval);
    clearTimeout(oppTimeout);
    clearTimeout(advanceTimeout);
  }

  function triggerBump(el) {
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  // Sync live standings from Supabase if configured
  async function syncLiveLeaderboardIfReady() {
    if (!MP.isConfigured()) return;
    try {
      const liveRows = await MP.fetchLeaderboard();
      if (liveRows.length) {
        state.countries = liveRows;
        if (activeView === 'play') renderHome();
        if (activeView === 'rankings') renderRankings();
      }
    } catch {}
  }

  function setView(view) {
    activeView = view;
    ['play', 'matchmaking', 'duel', 'result', 'rankings', 'stats', 'rules'].forEach(v => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== view);
    });
    const navMatch = ['matchmaking', 'duel', 'result'].includes(view) ? 'play' : view;
    document.querySelectorAll('.nav-btn, .nav-btn-mobile').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === navMatch);
    });
    if (view === 'play') renderHome();
    if (view === 'rankings') { renderRankings(); syncLiveLeaderboardIfReady(); }
    if (view === 'stats') renderStats();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHeader() {
    const c = getCountry(state.countryCode);
    document.getElementById('header-flag').textContent = c.flag;
    document.getElementById('header-country-code').textContent = c.code;
    document.getElementById('header-elo').textContent = state.elo;
    document.getElementById('reported-count').textContent = `${state.reportedIds.length} question${state.reportedIds.length === 1 ? '' : 's'} flagged · ${QUESTIONS.length} total prompts`;
    renderMuteBtn();
  }

  function renderHome() {
    renderHeader();
    const me = getCountry(state.countryCode);
    document.getElementById('setup-flag-box').textContent = me.flag;
    document.getElementById('setup-country-name').textContent = `${me.name} (${me.code})`;

    // Mode bar
    const liveReady = MP.isConfigured();
    if (state.mode === 'live' && !liveReady) state.mode = 'solo';
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === state.mode);
    });
    document.getElementById('live-status-dot').classList.toggle('connected', liveReady);
    document.getElementById('open-live-setup').textContent = liveReady ? 'Live server connected ⚙' : 'Configure live server';
    document.getElementById('play-btn-label').textContent = state.mode === 'live' ? 'Find Live Opponent' : 'Play a Stranger';
    document.getElementById('mode-disclaimer').textContent = state.mode === 'live'
      ? `Live Supabase Realtime mode · Playing as ${state.handle} · ${QUESTIONS.length} questions`
      : `No sign-up needed. ${QUESTIONS.length} African & global trivia questions with sound effects.`;

    const catGrid = document.getElementById('category-grid');
    catGrid.innerHTML = CATEGORIES.map(cat => `
      <button data-cat="${cat.id}" class="cat-btn ${state.selectedCategory === cat.id ? 'active' : ''}">${cat.name}</button>
    `).join('');
    const activeCat = CATEGORIES.find(c => c.id === state.selectedCategory) || CATEGORIES[0];
    document.getElementById('category-hint').textContent = activeCat.desc;

    catGrid.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.play('click');
        state.selectedCategory = btn.dataset.cat;
        saveState();
        renderHome();
      });
    });

    document.querySelectorAll('.seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.diff === state.difficulty);
    });
    document.getElementById('diff-note').textContent = state.difficulty === 'hard'
      ? '5 harder questions · Same Elo stakes'
      : 'Balanced 5-question duel · 12s each';

    const ranked = sortedCountries('season');
    document.getElementById('home-top5').innerHTML = ranked.slice(0, 5).map((c, idx) => {
      const isMe = c.code === state.countryCode;
      return `<div>
        <div class="top5-left">
          <span class="mono muted-text">${idx + 1}</span>
          <span>${c.flag}</span>
          <span>${isMe ? `<strong>${c.name}</strong>` : c.name}</span>
        </div>
        <div class="top5-right">
          <span class="muted-text">${c.acc}%</span>
          <strong>${c.season}</strong>
        </div>
      </div>`;
    }).join('');

    const myIdx = ranked.findIndex(c => c.code === state.countryCode);
    document.getElementById('home-my-rank').innerHTML = myIdx >= 5
      ? `<span class="muted-text">Your country</span><strong class="mono">#${myIdx + 1} · ${me.flag} ${me.name} · ${me.season}</strong>`
      : `<span class="muted-text">In the Global Top 5</span><strong class="mono trend-pos">#${myIdx + 1} overall</strong>`;

    document.getElementById('snap-elo').textContent = state.elo;
    document.getElementById('snap-games').textContent = state.games;
    document.getElementById('snap-streak').textContent = state.streak;
  }

  // Country picker
  function openCountryPicker() {
    SFX.play('click');
    document.getElementById('country-modal').classList.remove('hidden');
    const input = document.getElementById('country-search-input');
    input.value = '';
    renderCountryList('');
    setTimeout(() => input.focus(), 40);
  }
  function closeCountryPicker() {
    document.getElementById('country-modal').classList.add('hidden');
  }
  function renderCountryList(query) {
    const q = query.trim().toLowerCase();
    const list = state.countries
      .filter(c => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
    const el = document.getElementById('country-list');
    el.innerHTML = list.length
      ? list.map(c => `<button data-pick="${c.code}" class="country-option ${c.code === state.countryCode ? 'active' : ''}">
          <span>${c.flag} &nbsp;${c.name} <span class="muted-text mono">${c.code}</span></span>
          <span class="mono muted-text">${c.season}</span>
        </button>`).join('')
      : `<p class="muted-text" style="padding:20px;text-align:center;">No matching countries found.</p>`;

    el.querySelectorAll('[data-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        SFX.play('click');
        state.countryCode = btn.dataset.pick;
        saveState();
        closeCountryPicker();
        renderHeader();
        if (activeView === 'play') renderHome();
        if (activeView === 'rankings') renderRankings();
        showToast(`Now representing ${getCountry(state.countryCode).flag} ${getCountry(state.countryCode).name}`);
      });
    });
  }

  // Live Setup Modal
  function openLiveModal() {
    SFX.play('click');
    const cfg = MP.getConfig();
    document.getElementById('sb-url-input').value = cfg ? cfg.url : '';
    document.getElementById('sb-key-input').value = cfg ? cfg.anonKey : '';
    document.getElementById('player-handle-input').value = state.handle || '';
    document.getElementById('live-setup-status').textContent = cfg ? 'Currently configured. Save to re-test connection.' : '';
    document.getElementById('live-modal').classList.remove('hidden');
  }
  function closeLiveModal() {
    document.getElementById('live-modal').classList.add('hidden');
  }

  // Question selection with anti-repeat memory
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickQuestions(catId, diff) {
    const recent = new Set(state.recentIds || []);
    const preferFresh = (arr) => [
      ...shuffle(arr.filter(q => !recent.has(q.id))),
      ...shuffle(arr.filter(q => recent.has(q.id)))
    ];

    let pool;
    if (catId === 'general' || catId === 'random') {
      pool = [...preferFresh(QUESTIONS.filter(q => q.diff === diff)), ...preferFresh(QUESTIONS.filter(q => q.diff !== diff))];
    } else {
      pool = [
        ...preferFresh(QUESTIONS.filter(q => q.cat === catId && q.diff === diff)),
        ...preferFresh(QUESTIONS.filter(q => q.cat === catId && q.diff !== diff)),
        ...preferFresh(QUESTIONS.filter(q => q.cat !== catId && q.diff === diff))
      ];
    }
    const seen = new Set();
    const out = [];
    for (const q of pool) {
      if (seen.has(q.id)) continue;
      seen.add(q.id);
      out.push(q);
      if (out.length === QUESTIONS_PER_MATCH) break;
    }
    // Track recent IDs
    state.recentIds = [...out.map(q => q.id), ...(state.recentIds || [])].slice(0, 40);
    saveState();
    return out;
  }

  function startMatchmaking() {
    SFX.unlock();
    SFX.play('click');
    clearMatchTimers();
    MP.leaveAll();

    const resolvedCat = state.selectedCategory === 'random'
      ? CATEGORIES[Math.floor(Math.random() * (CATEGORIES.length - 1))].id
      : state.selectedCategory;
    const catObj = CATEGORIES.find(c => c.id === resolvedCat) || CATEGORIES[0];
    const meCountry = getCountry(state.countryCode);

    document.getElementById('mm-category').textContent = `${catObj.name} · ${state.difficulty === 'hard' ? 'Hard' : 'Standard'} · 5 questions`;
    document.getElementById('mm-you-flag').textContent = meCountry.flag;
    document.getElementById('mm-you-country').textContent = `${meCountry.name} (You)`;
    document.getElementById('mm-you-sub').textContent = `${state.elo} Elo`;
    document.getElementById('mm-opp-country').textContent = 'Scanning...';
    document.getElementById('mm-opp-sub').textContent = '---';
    document.getElementById('mm-stakes').textContent = '';
    document.getElementById('mm-opp-flag').classList.add('pulse-soft');

    const others = state.countries.filter(c => c.code !== state.countryCode);
    setView('matchmaking');

    spinInterval = setInterval(() => {
      document.getElementById('mm-opp-flag').textContent = others[Math.floor(Math.random() * others.length)].flag;
    }, 125);

    if (state.mode === 'live' && MP.isConfigured()) {
      document.getElementById('mm-status').textContent = 'Connecting to live queue...';
      MP.findLiveOpponent({
        category: resolvedCat,
        difficulty: state.difficulty,
        countryCode: state.countryCode,
        handle: state.handle,
        elo: state.elo,
        buildQuestions: () => pickQuestions(resolvedCat, state.difficulty),
        onStatus: (msg) => {
          document.getElementById('mm-status').textContent = msg;
        },
        onError: (errMsg) => {
          clearMatchTimers();
          MP.leaveAll();
          showToast(errMsg);
          setView('play');
        },
        onMatched: async (info) => {
          clearInterval(spinInterval);
          const oppC = getCountry(info.opponent.countryCode);
          const qs = info.qIds.map(id => QUESTIONS.find(q => q.id === id)).filter(Boolean);
          match = {
            isLive: true,
            role: info.role,
            roomId: info.roomId,
            categoryId: resolvedCat,
            categoryName: catObj.name,
            difficulty: state.difficulty,
            meCountry,
            oppCountry: oppC,
            oppId: info.opponent.id,
            oppHandle: info.opponent.handle || 'Rival',
            oppElo: info.opponent.elo || 1200,
            questions: qs.length === QUESTIONS_PER_MATCH ? qs : pickQuestions(resolvedCat, state.difficulty),
            index: 0,
            myScore: 0,
            oppScore: 0,
            myTimes: [],
            rounds: [],
            answered: false,
            oppAnswered: false
          };

          await MP.joinRoom({
            roomId: match.roomId,
            onEvent: (evt, payload) => {
              if (!match || !match.isLive) return;
              if (evt === 'answer' && payload.round === match.index) {
                match.currentOppPick = payload.pick;
                match.currentOppMs = payload.ms;
                match.oppAnswered = true;
                if (!match.answered) {
                  SFX.play('lock');
                  document.getElementById('duel-opp-status').textContent = 'Locked in ✓';
                } else {
                  revealRoundResult();
                }
              } else if (evt === 'forfeit') {
                showToast(`${match.oppHandle} left the match.`);
                clearMatchTimers();
                MP.leaveAll();
                match = null;
                setView('play');
              }
            }
          });

          revealMatchedOpponent(catObj);
        }
      }).catch(err => {
        clearMatchTimers();
        showToast(err.message || 'Live matchmaking unavailable.');
        setView('play');
      });
      return;
    }

    // Solo Rivals Mode
    document.getElementById('mm-status').textContent = 'Pairing with a stranger...';
    const oppCountry = others[Math.floor(Math.random() * others.length)];
    const oppHandle = RIVAL_HANDLES[Math.floor(Math.random() * RIVAL_HANDLES.length)];
    const oppElo = Math.max(980, Math.round(state.elo + (Math.random() * 260 - 130)));

    match = {
      isLive: false,
      categoryId: resolvedCat,
      categoryName: catObj.name,
      difficulty: state.difficulty,
      meCountry,
      oppCountry,
      oppHandle,
      oppElo,
      questions: pickQuestions(resolvedCat, state.difficulty),
      index: 0,
      myScore: 0,
      oppScore: 0,
      myTimes: [],
      rounds: [],
      answered: false,
      oppAnswered: false
    };

    oppTimeout = setTimeout(() => {
      clearInterval(spinInterval);
      revealMatchedOpponent(catObj);
    }, 950);
  }

  function revealMatchedOpponent() {
    SFX.play('matchFound');
    const wGain = calcEloDelta(state.elo, match.oppElo, 1, state.games);
    const lDrop = calcEloDelta(state.elo, match.oppElo, 0, state.games);
    document.getElementById('mm-opp-flag').textContent = match.oppCountry.flag;
    document.getElementById('mm-opp-flag').classList.remove('pulse-soft');
    document.getElementById('mm-status').textContent = match.isLive ? 'Live opponent found!' : 'Opponent found!';
    document.getElementById('mm-opp-country').textContent = `${match.oppCountry.name} · ${match.oppHandle}`;
    document.getElementById('mm-opp-sub').textContent = `${match.oppElo} Elo`;
    document.getElementById('mm-stakes').innerHTML = `Win <strong class="mono trend-pos">+${wGain}</strong> · Loss <strong class="mono trend-neg">${lDrop}</strong>`;
    advanceTimeout = setTimeout(() => {
      setView('duel');
      renderQuestion();
    }, 920);
  }

  function renderDuelScoreboard() {
    document.getElementById('duel-you-flag').textContent = match.meCountry.flag;
    document.getElementById('duel-you-name').textContent = `${match.meCountry.name} (You)`;
    document.getElementById('duel-you-score').textContent = match.myScore;
    document.getElementById('duel-opp-flag').textContent = match.oppCountry.flag;
    document.getElementById('duel-opp-name').textContent = match.oppHandle;
    document.getElementById('duel-opp-score').textContent = match.oppScore;
    document.getElementById('duel-round-label').textContent = `${match.index + 1} / ${QUESTIONS_PER_MATCH}`;
    document.getElementById('duel-pips').innerHTML = Array.from({ length: QUESTIONS_PER_MATCH }, (_, i) => {
      const r = match.rounds[i];
      const cls = r ? (r.myCorrect ? 'right' : 'wrong') : (i === match.index ? 'current' : '');
      return `<span class="pip ${cls}"></span>`;
    }).join('');
  }

  function renderQuestion() {
    clearMatchTimers();
    const q = match.questions[match.index];
    match.answered = false;
    match.oppAnswered = false;
    match.qStart = Date.now();
    match.currentMyPick = null;
    match.currentMyMs = null;
    match.currentOppPick = -1;
    match.currentOppMs = QUESTION_TIME_MS;
    lastTickSec = null;

    renderDuelScoreboard();
    document.getElementById('duel-you-status').textContent = 'Choosing...';
    document.getElementById('duel-opp-status').textContent = 'Thinking...';
    document.getElementById('duel-q-category').textContent = (CATEGORIES.find(c => c.id === q.cat) || { name: q.cat }).name;
    document.getElementById('duel-q-diff').textContent = q.diff === 'hard' ? 'Hard' : 'Standard';
    document.getElementById('duel-q-text').textContent = q.q;

    const qCard = document.querySelector('.question-card');
    qCard.classList.remove('enter');
    void qCard.offsetWidth;
    qCard.classList.add('enter');

    const vis = document.getElementById('duel-q-visual');
    if (q.flag) {
      vis.classList.remove('hidden');
      vis.innerHTML = flagSvg(q.flag);
    } else if (q.expr) {
      vis.classList.remove('hidden');
      vis.innerHTML = `<div class="math-expr">${q.expr}</div>`;
    } else {
      vis.classList.add('hidden');
      vis.innerHTML = '';
    }

    const optWrap = document.getElementById('duel-options');
    optWrap.innerHTML = q.o.map((label, i) => `
      <button data-opt="${i}" class="opt-btn reveal">
        <span class="opt-key">${i + 1}</span>
        <span>${label}</span>
      </button>
    `).join('');
    optWrap.querySelectorAll('.opt-btn').forEach(btn => {
      btn.addEventListener('click', () => handleMyAnswer(parseInt(btn.dataset.opt, 10)));
    });

    document.getElementById('duel-feedback').classList.add('hidden');

    const roundBox = document.querySelector('.round-box');
    const bar = document.getElementById('duel-timer-bar');
    const txt = document.getElementById('duel-timer-text');
    bar.style.width = '100%';
    bar.classList.remove('danger');
    roundBox.classList.remove('urgent');
    txt.textContent = '12.0s';

    timerInterval = setInterval(() => {
      const rem = Math.max(0, QUESTION_TIME_MS - (Date.now() - match.qStart));
      bar.style.width = `${(rem / QUESTION_TIME_MS) * 100}%`;
      txt.textContent = `${(rem / 1000).toFixed(1)}s`;
      if (rem < 4000) {
        bar.classList.add('danger');
        roundBox.classList.add('urgent');
        const sec = Math.ceil(rem / 1000);
        if (sec > 0 && sec !== lastTickSec && !match.answered) {
          lastTickSec = sec;
          SFX.play('tick');
        }
      }
      if (rem <= 0) {
        clearInterval(timerInterval);
        roundBox.classList.remove('urgent');
        if (!match.answered) handleMyAnswer(-1);
        else if (!match.oppAnswered) revealRoundResult();
      }
    }, 100);

    // Simulated opponent only in Solo mode
    if (!match.isLive) {
      const baseAcc = match.difficulty === 'hard' ? 0.54 : 0.68;
      const oppChance = Math.min(0.88, Math.max(0.32, baseAcc + (match.oppElo - 1200) / 1400));
      match.currentOppPick = Math.random() < oppChance
        ? q.a
        : [0, 1, 2, 3].filter(i => i !== q.a)[Math.floor(Math.random() * 3)];
      const oppDelayMs = Math.round(1800 + Math.random() * 6200);
      match.currentOppMs = oppDelayMs;

      oppTimeout = setTimeout(() => {
        match.oppAnswered = true;
        if (!match.answered) {
          SFX.play('lock');
          document.getElementById('duel-opp-status').textContent = 'Locked in ✓';
        } else {
          revealRoundResult();
        }
      }, oppDelayMs);
    }
  }

  function handleMyAnswer(idx) {
    if (!match || match.answered) return;
    match.answered = true;
    match.currentMyPick = idx;
    match.currentMyMs = idx === -1 ? QUESTION_TIME_MS : Math.max(180, Date.now() - match.qStart);
    clearInterval(timerInterval);
    document.querySelector('.round-box').classList.remove('urgent');

    const q = match.questions[match.index];
    const isRight = idx === q.a;
    document.getElementById('duel-you-status').textContent = idx === -1 ? 'Timed out' : `${(match.currentMyMs / 1000).toFixed(1)}s`;

    if (isRight) SFX.play('correct');
    else SFX.play('wrong');

    document.querySelectorAll('.opt-btn').forEach((btn, i) => {
      btn.disabled = true;
      btn.classList.remove('reveal');
      if (i === q.a) btn.classList.add('correct');
      else if (i === idx && !isRight) btn.classList.add('wrong', 'shake');
      else btn.classList.add('dimmed');
    });

    if (match.isLive) {
      MP.sendRoomEvent('answer', { round: match.index, pick: idx, ms: match.currentMyMs });
      if (match.oppAnswered) revealRoundResult();
      else {
        document.getElementById('duel-opp-status').textContent = 'Finishing...';
        // Safety fallback if opponent disconnects mid-round
        oppTimeout = setTimeout(() => {
          if (!match.oppAnswered) {
            match.oppAnswered = true;
            revealRoundResult();
          }
        }, Math.max(1200, QUESTION_TIME_MS - match.currentMyMs + 800));
      }
      return;
    }

    if (!match.oppAnswered) {
      clearTimeout(oppTimeout);
      oppTimeout = setTimeout(() => {
        match.oppAnswered = true;
        revealRoundResult();
      }, 500);
    } else {
      revealRoundResult();
    }
  }

  function revealRoundResult() {
    if (!match || match.rounds[match.index]) return;
    clearTimeout(oppTimeout);
    const q = match.questions[match.index];
    const myCorrect = match.currentMyPick === q.a;
    const oppCorrect = match.currentOppPick === q.a;

    if (myCorrect) { match.myScore++; match.myTimes.push(match.currentMyMs); }
    if (oppCorrect) { match.oppScore++; }

    document.getElementById('duel-opp-status').textContent = oppCorrect ? 'Correct ✓' : 'Missed ✕';
    match.rounds.push({ q, myCorrect, oppCorrect });
    renderDuelScoreboard();

    if (myCorrect) triggerBump(document.getElementById('duel-you-score'));
    if (oppCorrect) triggerBump(document.getElementById('duel-opp-score'));

    if (match.currentOppPick >= 0) {
      const oppBtn = document.querySelector(`[data-opt="${match.currentOppPick}"]`);
      if (oppBtn && !oppBtn.querySelector('.opp-tag')) {
        const tag = document.createElement('span');
        tag.className = 'opp-tag';
        tag.textContent = match.oppCountry.flag;
        oppBtn.appendChild(tag);
      }
    }

    const fbText = document.getElementById('duel-feedback-text');
    fbText.innerHTML = myCorrect
      ? `<strong class="trend-pos">Correct!</strong> ${oppCorrect ? `${match.oppHandle} got it too.` : `${match.oppHandle} missed it.`}`
      : `<strong class="trend-neg">${match.currentMyPick === -1 ? "Time's up!" : 'Not quite.'}</strong> Answer: ${q.o[q.a]}`;

    document.getElementById('duel-next-btn').textContent = match.index + 1 >= QUESTIONS_PER_MATCH ? 'See Results →' : 'Next →';
    document.getElementById('duel-feedback').classList.remove('hidden');
    advanceTimeout = setTimeout(advanceQuestion, 1950);
  }

  function advanceQuestion() {
    clearMatchTimers();
    if (!match) return;
    if (match.index + 1 >= QUESTIONS_PER_MATCH) finishMatch();
    else { match.index++; renderQuestion(); }
  }

  function finishMatch() {
    clearMatchTimers();
    const { myScore, oppScore } = match;
    const outcome = myScore > oppScore ? 1 : myScore < oppScore ? 0 : 0.5;
    const outcomeLabel = outcome === 1 ? 'W' : outcome === 0 ? 'L' : 'D';

    if (outcome === 1) { SFX.play('victory'); launchConfetti(); }
    else if (outcome === 0) SFX.play('defeat');
    else SFX.play('draw');

    const myDelta = calcEloDelta(state.elo, match.oppElo, outcome, state.games);
    state.elo = Math.max(800, state.elo + myDelta);
    state.bestElo = Math.max(state.bestElo, state.elo);
    state.games++;
    if (outcome === 1) { state.wins++; state.streak++; state.bestStreak = Math.max(state.bestStreak, state.streak); }
    else if (outcome === 0) { state.losses++; state.streak = 0; }
    else state.draws++;

    state.totalQuestions += QUESTIONS_PER_MATCH;
    state.totalCorrect += myScore;
    if (match.myTimes.length) {
      const f = Math.min(...match.myTimes);
      state.fastestMs = state.fastestMs === null ? f : Math.min(state.fastestMs, f);
    }

    const myC = getCountry(match.meCountry.code);
    const oppC = getCountry(match.oppCountry.code);
    const rawC = Math.round(6 * (outcome - expectedScore(myC.season, oppC.season)));
    const cDelta = myC.code === oppC.code ? 0 : outcome === 1 ? Math.max(1, rawC) : outcome === 0 ? Math.min(-1, rawC) : rawC;
    if (myC.code !== oppC.code) {
      myC.season += cDelta; myC.weekly += cDelta; myC.alltime += Math.round(cDelta * 0.5); myC.trend += cDelta; myC.games++;
      oppC.season -= cDelta; oppC.weekly -= cDelta; oppC.games++;
    }

    // Persist live match to Supabase via atomic RPC (host submits once, idempotent by room_id)
    if (match.isLive && MP.isConfigured() && match.role === 'host') {
      MP.recordMatch({
        p_room_id: match.roomId,
        p_category: match.categoryId,
        p_difficulty: match.difficulty,
        p_a_id: MP.getPlayerId(),
        p_a_handle: state.handle,
        p_a_country: myC.code,
        p_a_score: myScore,
        p_b_id: match.oppId,
        p_b_handle: match.oppHandle,
        p_b_country: oppC.code,
        p_b_score: oppScore
      }).then(() => syncLiveLeaderboardIfReady()).catch(() => {});
    }
    if (match.isLive) MP.leaveAll();

    if (!state.vsCountries[oppC.code]) state.vsCountries[oppC.code] = { w: 0, l: 0, d: 0 };
    if (outcome === 1) state.vsCountries[oppC.code].w++;
    else if (outcome === 0) state.vsCountries[oppC.code].l++;
    else state.vsCountries[oppC.code].d++;

    state.eloHistory.push(state.elo);
    if (state.eloHistory.length > 30) state.eloHistory.shift();

    state.history.unshift({
      outcome: outcomeLabel, myScore, oppScore, oppCode: oppC.code, oppHandle: match.oppHandle,
      category: match.categoryName, diff: match.difficulty, delta: myDelta, live: !!match.isLive
    });
    if (state.history.length > 25) state.history.pop();
    saveState();
    renderHeader();

    const pill = document.getElementById('res-outcome-badge');
    pill.textContent = outcome === 1 ? 'Victory' : outcome === 0 ? 'Defeat' : 'Draw';
    pill.className = `outcome-pill ${outcome === 1 ? 'win' : outcome === 0 ? 'loss' : 'draw'}`;
    document.getElementById('res-headline').textContent = outcome === 1 ? `You beat ${oppC.name}!` : outcome === 0 ? `${oppC.name} took this round` : `Dead heat with ${oppC.name}`;
    document.getElementById('res-sub').textContent = outcome === 1 ? `Points locked in for ${myC.flag} ${myC.name}.` : `Run it back and climb for ${myC.flag} ${myC.name}.`;

    document.getElementById('res-you-flag').textContent = myC.flag;
    document.getElementById('res-you-name').textContent = `${myC.name} (You)`;
    document.getElementById('res-you-score').textContent = myScore;
    document.getElementById('res-opp-flag').textContent = oppC.flag;
    document.getElementById('res-opp-name').textContent = `${oppC.name} · ${match.oppHandle}`;
    document.getElementById('res-opp-score').textContent = oppScore;
    document.getElementById('res-avg-speed').textContent = match.myTimes.length
      ? `Avg ${(match.myTimes.reduce((a, b) => a + b, 0) / match.myTimes.length / 1000).toFixed(1)}s`
      : 'No right picks';

    document.getElementById('res-you-elo').textContent = state.elo;
    const yd = document.getElementById('res-you-delta');
    yd.textContent = `${myDelta >= 0 ? '+' : ''}${myDelta}`;
    yd.className = `delta-badge mono ${myDelta > 0 ? 'pos' : myDelta < 0 ? 'neg' : 'flat'}`;

    document.getElementById('res-country-label').textContent = `${myC.flag} ${myC.name} (Season)`;
    document.getElementById('res-country-elo').textContent = myC.season;
    const cd = document.getElementById('res-country-delta');
    cd.textContent = `${cDelta >= 0 ? '+' : ''}${cDelta}`;
    cd.className = `delta-badge mono ${cDelta > 0 ? 'pos' : cDelta < 0 ? 'neg' : 'flat'}`;

    const bd = document.getElementById('res-breakdown');
    bd.innerHTML = match.rounds.map((r, i) => `
      <div class="breakdown-item">
        <div>
          <div><strong class="mono muted-text">Q${i + 1}</strong> ${r.q.flag ? '[Flag] ' : ''}${r.q.expr ? `${r.q.q} <code>${r.q.expr}</code>` : r.q.q}</div>
          <div class="muted-text">Answer: <strong>${r.q.o[r.q.a]}</strong></div>
        </div>
        <div class="bd-pills">
          <span class="bd-chip ${r.myCorrect ? 'ok' : 'no'}">You ${r.myCorrect ? '✓' : '✕'}</span>
          <span class="bd-chip ${r.oppCorrect ? 'ok' : 'no'}">${oppC.flag} ${r.oppCorrect ? '✓' : '✕'}</span>
          <button data-flag-q="${r.q.id}" class="text-btn">${state.reportedIds.includes(r.q.id) ? 'Flagged' : 'Report'}</button>
        </div>
      </div>
    `).join('');

    bd.querySelectorAll('[data-flag-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.flagQ;
        if (!state.reportedIds.includes(qid)) {
          state.reportedIds.push(qid);
          saveState();
          MP.reportQuestion(qid);
          renderHeader();
          btn.textContent = 'Flagged';
          showToast('Question flagged for review.');
        }
      });
    });

    match.lastShareText = [
      `Smartest Nation · ${match.categoryName} (${match.difficulty === 'hard' ? 'Hard' : 'Std'})`,
      `${myC.flag} ${myC.name} ${myScore}–${oppScore} ${oppC.flag} ${oppC.name}`,
      match.rounds.map(r => r.myCorrect ? '🟩' : '🟥').join(''),
      `Rating: ${state.elo} (${myDelta >= 0 ? '+' : ''}${myDelta})`
    ].join('\n');

    setView('result');
  }

  function renderRankings() {
    const tf = state.timeframe;
    const key = tf === 'weekly' ? 'weekly' : tf === 'alltime' ? 'alltime' : 'season';
    const subs = {
      season: 'Calendar month rankings · resets 1st of month UTC · min 300 games',
      weekly: 'Weekly sprint rankings · resets every Monday · min 100 games',
      alltime: 'Cumulative global Elo rankings · never resets · min 1,000 games'
    };
    document.getElementById('rank-subtitle').textContent = (MP.isConfigured() ? 'Live Supabase standings · ' : '') + subs[tf];
    document.querySelectorAll('.tf-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tf === tf));

    const cat = document.getElementById('rank-category').value;
    const shift = (code) => {
      if (cat === 'all') return 0;
      let h = 0; const s = code + cat;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 41;
      return h - 20;
    };

    const ranked = state.countries.map(c => ({ ...c, displayElo: c[key] + shift(c.code) })).sort((a, b) => b.displayElo - a.displayElo);
    const myIdx = ranked.findIndex(c => c.code === state.countryCode);
    const me = ranked[myIdx];
    document.getElementById('rank-pinned-you').innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;">
        <span class="tag mono">#${myIdx + 1}</span>
        <span style="font-size:1.65rem;">${me.flag}</span>
        <div>
          <strong>${me.name}</strong>
          <div class="muted-text">${me.acc}% accuracy · ${me.games.toLocaleString()} games</div>
        </div>
      </div>
      <strong class="mono" style="font-size:1.25rem;">${me.displayElo}</strong>
    `;

    const q = document.getElementById('rank-search').value.trim().toLowerCase();
    const rows = ranked.map((c, i) => ({ ...c, rank: i + 1 })).filter(c => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q));
    document.getElementById('rank-tbody').innerHTML = rows.map(c => `
      <tr class="${c.code === state.countryCode ? 'is-me' : ''}">
        <td class="mono muted-text">${c.rank}</td>
        <td>${c.flag} &nbsp;${c.name}</td>
        <td class="text-right mono"><strong>${c.displayElo}</strong></td>
        <td class="text-right mono muted-text hide-sm">${c.acc}%</td>
        <td class="text-right mono muted-text hide-md">${c.games.toLocaleString()}</td>
        <td class="text-right mono ${c.trend > 0 ? 'trend-pos' : c.trend < 0 ? 'trend-neg' : 'trend-flat'}">${c.trend > 0 ? `+${c.trend}` : c.trend}</td>
      </tr>
    `).join('') || `<tr><td colspan="6" style="text-align:center;padding:24px;" class="muted-text">No matching countries.</td></tr>`;
  }

  function renderStats() {
    const winRate = state.games ? `${Math.round((state.wins / state.games) * 100)}%` : '–';
    const acc = state.totalQuestions ? `${Math.round((state.totalCorrect / state.totalQuestions) * 100)}%` : '–';
    const ppg = state.games ? (state.totalCorrect / state.games).toFixed(1) : '–';
    const fastest = state.fastestMs !== null ? `${(state.fastestMs / 1000).toFixed(2)}s` : '–';

    const kpis = [
      ['Games Played', state.games], ['Win Rate', winRate], ['Right Answers', acc], ['Points / Game', ppg],
      ['Current Rating', state.elo], ['Best Rating', state.bestElo], ['Best Streak', `${state.bestStreak} (now ${state.streak})`], ['Fastest Answer', fastest]
    ];
    document.getElementById('stats-kpi-grid').innerHTML = kpis.map(([l, v]) => `
      <div class="card" style="padding:14px;">
        <span class="micro-label">${l}</span>
        <div class="kpi-val mono">${v}</div>
      </div>
    `).join('');

    const pts = state.eloHistory;
    const spark = document.getElementById('stats-sparkline');
    if (pts.length < 2) {
      spark.innerHTML = `<p class="muted-text">Play at least one duel to track your live Elo curve.</p>`;
      document.getElementById('spark-range').textContent = 'Starts at 1200';
    } else {
      const minV = Math.min(...pts) - 15;
      const maxV = Math.max(...pts) + 15;
      document.getElementById('spark-range').textContent = `${Math.min(...pts)} – ${Math.max(...pts)}`;
      const w = 420, h = 110, pad = 10;
      const coords = pts.map((v, i) => [pad + (i / (pts.length - 1)) * (w - pad * 2), h - pad - ((v - minV) / Math.max(1, maxV - minV)) * (h - pad * 2)]);
      const last = coords[coords.length - 1];
      spark.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:100%;" preserveAspectRatio="none">
        <line x1="${pad}" y1="${h / 2}" x2="${w - pad}" y2="${h / 2}" stroke="var(--border)" stroke-dasharray="4 4"/>
        <polyline fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${coords.map(p => p.join(',')).join(' ')}"/>
        <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="var(--primary)"/>
      </svg>`;
    }

    const entries = Object.entries(state.vsCountries);
    const beaten = entries.filter(([, r]) => r.w > 0).length;
    const qual = entries.filter(([, r]) => r.w + r.l + r.d >= 2);
    let bestStr = '–', toughStr = '–';
    if (qual.length) {
      const s = qual.map(([code, r]) => ({ code, rate: (r.w + 0.5 * r.d) / (r.w + r.l + r.d) })).sort((a, b) => b.rate - a.rate);
      const b = getCountry(s[0].code), t = getCountry(s[s.length - 1].code);
      bestStr = `${b.flag} ${b.name} (${Math.round(s[0].rate * 100)}%)`;
      toughStr = `${t.flag} ${t.name} (${Math.round(s[s.length - 1].rate * 100)}%)`;
    }
    document.getElementById('stats-matchups').innerHTML = `
      <div class="insight-row"><span class="muted-text">Countries beaten</span><strong class="mono">${beaten} of ${entries.length}</strong></div>
      <div class="insight-row"><span class="muted-text">Best against (2+)</span><strong>${bestStr}</strong></div>
      <div class="insight-row"><span class="muted-text">Toughest rival (2+)</span><strong>${toughStr}</strong></div>
    `;

    const l10 = state.history.slice(0, 10).reverse();
    document.getElementById('stats-last10').innerHTML = l10.length
      ? l10.map(m => `<span class="outcome-chip ${m.outcome}" title="${m.myScore}-${m.oppScore} vs ${m.oppHandle}">${m.outcome}</span>`).join('')
      : `<span class="muted-text">No matches played yet.</span>`;

    document.getElementById('stats-history').innerHTML = state.history.length
      ? state.history.slice(0, 12).map(h => {
          const oc = getCountry(h.oppCode);
          return `<div class="history-row">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <strong class="mono ${h.outcome === 'W' ? 'trend-pos' : h.outcome === 'L' ? 'trend-neg' : ''}">${h.outcome}</strong>
              <span>${oc.flag}</span>
              <div><strong>${oc.name} · ${h.oppHandle}</strong>${h.live ? ' <span class="tag">LIVE</span>' : ''}<div class="muted-text">${h.category} · ${h.diff === 'hard' ? 'Hard' : 'Standard'}</div></div>
            </div>
            <div class="mono" style="display:flex;gap:12px;">
              <strong>${h.myScore}–${h.oppScore}</strong>
              <strong class="${h.delta >= 0 ? 'trend-pos' : 'trend-neg'}">${h.delta >= 0 ? '+' : ''}${h.delta}</strong>
            </div>
          </div>`;
        }).join('')
      : `<p class="muted-text" style="padding:12px 0;">Your finished duels will appear here.</p>`;
  }

  // Event bindings
  document.querySelectorAll('[data-nav]').forEach(btn => btn.addEventListener('click', () => { SFX.play('click'); clearMatchTimers(); MP.leaveAll(); setView(btn.dataset.nav); }));
  document.querySelectorAll('[data-goto]').forEach(btn => btn.addEventListener('click', () => { SFX.play('click'); setView(btn.dataset.goto); }));
  document.getElementById('brand-btn').addEventListener('click', () => { SFX.play('click'); clearMatchTimers(); MP.leaveAll(); setView('play'); });

  document.getElementById('mute-toggle').addEventListener('click', () => {
    const muted = SFX.toggleMute();
    renderMuteBtn();
    showToast(muted ? 'Sound effects muted' : 'Sound effects on');
  });

  document.getElementById('theme-toggle').addEventListener('click', () => {
    SFX.play('click');
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  document.querySelectorAll('.mode-btn').forEach(btn => btn.addEventListener('click', () => {
    SFX.play('click');
    const targetMode = btn.dataset.mode;
    if (targetMode === 'live' && !MP.isConfigured()) {
      openLiveModal();
      return;
    }
    state.mode = targetMode;
    saveState();
    renderHome();
  }));

  document.getElementById('open-live-setup').addEventListener('click', openLiveModal);
  document.getElementById('close-live-modal').addEventListener('click', closeLiveModal);
  document.getElementById('live-modal').addEventListener('click', (e) => { if (e.target.id === 'live-modal') closeLiveModal(); });

  document.getElementById('save-live-btn').addEventListener('click', async () => {
    const url = document.getElementById('sb-url-input').value.trim();
    const key = document.getElementById('sb-key-input').value.trim();
    const handle = document.getElementById('player-handle-input').value.trim();
    const status = document.getElementById('live-setup-status');
    if (handle) state.handle = handle.slice(0, 20);
    if (!url || !key) {
      status.textContent = 'Please enter both your Supabase Project URL and anon key.';
      return;
    }
    status.textContent = 'Testing connection...';
    MP.saveConfig(url, key);
    try {
      await MP.testConnection();
      state.mode = 'live';
      saveState();
      status.textContent = 'Connected! Live multiplayer is ready.';
      await syncLiveLeaderboardIfReady();
      setTimeout(() => { closeLiveModal(); renderHome(); showToast('Live Online mode connected!'); }, 550);
    } catch (err) {
      MP.clearConfig();
      state.mode = 'solo';
      saveState();
      status.textContent = `Connection failed: ${err.message || 'Verify URL, anon key, and schema.sql.'}`;
    }
  });

  document.getElementById('clear-live-btn').addEventListener('click', () => {
    MP.clearConfig();
    state.mode = 'solo';
    state.countries = BASE_COUNTRIES.map(c => ({ ...c }));
    saveState();
    closeLiveModal();
    renderHome();
    showToast('Disconnected — back in Solo Rivals mode.');
  });

  document.getElementById('open-country-picker').addEventListener('click', openCountryPicker);
  document.getElementById('change-country-btn').addEventListener('click', openCountryPicker);
  document.getElementById('close-country-modal').addEventListener('click', closeCountryPicker);
  document.getElementById('country-modal').addEventListener('click', (e) => { if (e.target.id === 'country-modal') closeCountryPicker(); });
  document.getElementById('country-search-input').addEventListener('input', (e) => renderCountryList(e.target.value));
  document.querySelectorAll('.seg-btn').forEach(btn => btn.addEventListener('click', () => { SFX.play('click'); state.difficulty = btn.dataset.diff; saveState(); renderHome(); }));
  document.getElementById('play-btn').addEventListener('click', startMatchmaking);
  document.getElementById('mm-cancel-btn').addEventListener('click', () => {
    SFX.play('click');
    clearMatchTimers();
    MP.leaveAll();
    match = null;
    setView('play');
  });
  document.getElementById('duel-next-btn').addEventListener('click', () => { SFX.play('click'); advanceQuestion(); });
  document.getElementById('forfeit-btn').addEventListener('click', () => {
    if (match?.isLive) MP.sendRoomEvent('forfeit', {});
    clearMatchTimers();
    MP.leaveAll();
    match = null;
    setView('play');
  });
  document.getElementById('res-play-again').addEventListener('click', startMatchmaking);
  document.getElementById('res-home').addEventListener('click', () => { SFX.play('click'); setView('play'); });
  document.getElementById('res-share').addEventListener('click', () => {
    SFX.play('click');
    const text = match?.lastShareText || 'Playing Smartest Nation!';
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => showToast('Challenge card copied!')).catch(() => showToast('Unable to copy automatically.'));
    else showToast('Result ready to screenshot & share!');
  });
  document.querySelectorAll('.tf-btn').forEach(btn => btn.addEventListener('click', () => { SFX.play('click'); state.timeframe = btn.dataset.tf; saveState(); renderRankings(); }));
  document.getElementById('rank-search').addEventListener('input', renderRankings);
  document.getElementById('rank-category').addEventListener('change', renderRankings);
  document.getElementById('reset-stats-btn').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (!resetConfirming) {
      resetConfirming = true;
      btn.textContent = 'Click again to confirm';
      btn.classList.add('confirm-danger');
      setTimeout(() => { resetConfirming = false; btn.textContent = 'Reset local data'; btn.classList.remove('confirm-danger'); }, 3500);
      return;
    }
    resetConfirming = false;
    state = defaultState();
    saveState();
    btn.textContent = 'Reset local data';
    btn.classList.remove('confirm-danger');
    renderHeader(); renderStats();
    showToast('Local data reset.');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCountryPicker(); closeLiveModal(); }
    if (activeView === 'duel' && match) {
      if (['1', '2', '3', '4'].includes(e.key) && !match.answered) handleMyAnswer(parseInt(e.key, 10) - 1);
      else if (e.key === 'Enter' && match.answered && !document.getElementById('duel-feedback').classList.contains('hidden')) advanceQuestion();
    }
  });

  setView('play');
  syncLiveLeaderboardIfReady();
})();
