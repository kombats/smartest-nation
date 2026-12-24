(function () {
  'use strict';

  const { BASE_COUNTRIES, RIVAL_HANDLES, CATEGORIES, QUESTIONS, flagSvg } = window.SN_DATA;
  const STORAGE_KEY = 'smartest_nation_web_v1';
  const THEME_KEY = 'smartest_nation_theme';
  const QUESTION_TIME_MS = 12000;
  const QUESTIONS_PER_MATCH = 5;

  function defaultState() {
    return {
      countryCode: 'NG',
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
      return { ...defaultState(), ...parsed };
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
  let oppTimeout = null;
  let advanceTimeout = null;
  let toastTimeout = null;
  let resetConfirming = false;

  // Theme management
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) {
    applyTheme(savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    applyTheme('dark');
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
    toastTimeout = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function clearMatchTimers() {
    clearInterval(timerInterval);
    clearTimeout(oppTimeout);
    clearTimeout(advanceTimeout);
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
    if (view === 'rankings') renderRankings();
    if (view === 'stats') renderStats();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHeader() {
    const c = getCountry(state.countryCode);
    document.getElementById('header-flag').textContent = c.flag;
    document.getElementById('header-country-code').textContent = c.code;
    document.getElementById('header-elo').textContent = state.elo;
    document.getElementById('reported-count').textContent = `${state.reportedIds.length} question${state.reportedIds.length === 1 ? '' : 's'} flagged locally`;
  }

  function renderHome() {
    renderHeader();
    const me = getCountry(state.countryCode);
    document.getElementById('setup-flag-box').textContent = me.flag;
    document.getElementById('setup-country-name').textContent = `${me.name} (${me.code})`;

    const catGrid = document.getElementById('category-grid');
    catGrid.innerHTML = CATEGORIES.map(cat => `
      <button data-cat="${cat.id}" class="cat-btn ${state.selectedCategory === cat.id ? 'active' : ''}">${cat.name}</button>
    `).join('');
    const activeCat = CATEGORIES.find(c => c.id === state.selectedCategory) || CATEGORIES[0];
    document.getElementById('category-hint').textContent = activeCat.desc;

    catGrid.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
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

  function openCountryPicker() {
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

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickQuestions(catId, diff) {
    let pool;
    if (catId === 'general' || catId === 'random') {
      pool = [...shuffle(QUESTIONS.filter(q => q.diff === diff)), ...shuffle(QUESTIONS.filter(q => q.diff !== diff))];
    } else {
      pool = [
        ...shuffle(QUESTIONS.filter(q => q.cat === catId && q.diff === diff)),
        ...shuffle(QUESTIONS.filter(q => q.cat === catId && q.diff !== diff)),
        ...shuffle(QUESTIONS.filter(q => q.cat !== catId && q.diff === diff))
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
    return out;
  }

  function startMatchmaking() {
    clearMatchTimers();
    const resolvedCat = state.selectedCategory === 'random'
      ? CATEGORIES[Math.floor(Math.random() * (CATEGORIES.length - 1))].id
      : state.selectedCategory;
    const catObj = CATEGORIES.find(c => c.id === resolvedCat) || CATEGORIES[0];

    const meCountry = getCountry(state.countryCode);
    const others = state.countries.filter(c => c.code !== state.countryCode);
    const oppCountry = others[Math.floor(Math.random() * others.length)];
    const oppHandle = RIVAL_HANDLES[Math.floor(Math.random() * RIVAL_HANDLES.length)];
    const oppElo = Math.max(980, Math.round(state.elo + (Math.random() * 260 - 130)));

    match = {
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

    document.getElementById('mm-status').textContent = 'Pairing with a stranger...';
    document.getElementById('mm-category').textContent = `${catObj.name} · ${state.difficulty === 'hard' ? 'Hard' : 'Standard'} · 5 questions`;
    document.getElementById('mm-you-flag').textContent = meCountry.flag;
    document.getElementById('mm-you-country').textContent = `${meCountry.name} (You)`;
    document.getElementById('mm-you-sub').textContent = `${state.elo} Elo`;
    document.getElementById('mm-opp-country').textContent = 'Scanning...';
    document.getElementById('mm-opp-sub').textContent = '---';
    document.getElementById('mm-stakes').textContent = '';
    document.getElementById('mm-opp-flag').classList.add('pulse-soft');

    setView('matchmaking');

    let ticks = 0;
    const spin = setInterval(() => {
      ticks++;
      document.getElementById('mm-opp-flag').textContent = others[Math.floor(Math.random() * others.length)].flag;
      if (ticks >= 8) {
        clearInterval(spin);
        const wGain = calcEloDelta(state.elo, oppElo, 1, state.games);
        const lDrop = calcEloDelta(state.elo, oppElo, 0, state.games);
        document.getElementById('mm-opp-flag').textContent = oppCountry.flag;
        document.getElementById('mm-opp-flag').classList.remove('pulse-soft');
        document.getElementById('mm-status').textContent = 'Opponent found!';
        document.getElementById('mm-opp-country').textContent = `${oppCountry.name} · ${oppHandle}`;
        document.getElementById('mm-opp-sub').textContent = `${oppElo} Elo`;
        document.getElementById('mm-stakes').innerHTML = `Win <strong class="mono trend-pos">+${wGain}</strong> · Loss <strong class="mono trend-neg">${lDrop}</strong>`;
        advanceTimeout = setTimeout(() => {
          setView('duel');
          renderQuestion();
        }, 900);
      }
    }, 115);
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

    const baseAcc = match.difficulty === 'hard' ? 0.54 : 0.68;
    const oppChance = Math.min(0.88, Math.max(0.32, baseAcc + (match.oppElo - 1200) / 1400));
    match.currentOppPick = Math.random() < oppChance
      ? q.a
      : [0, 1, 2, 3].filter(i => i !== q.a)[Math.floor(Math.random() * 3)];
    const oppDelayMs = Math.round(1800 + Math.random() * 6200);

    renderDuelScoreboard();
    document.getElementById('duel-you-status').textContent = 'Choosing...';
    document.getElementById('duel-opp-status').textContent = 'Thinking...';
    document.getElementById('duel-q-category').textContent = (CATEGORIES.find(c => c.id === q.cat) || { name: q.cat }).name;
    document.getElementById('duel-q-diff').textContent = q.diff === 'hard' ? 'Hard' : 'Standard';
    document.getElementById('duel-q-text').textContent = q.q;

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
      <button data-opt="${i}" class="opt-btn">
        <span class="opt-key">${i + 1}</span>
        <span>${label}</span>
      </button>
    `).join('');
    optWrap.querySelectorAll('.opt-btn').forEach(btn => {
      btn.addEventListener('click', () => handleMyAnswer(parseInt(btn.dataset.opt, 10)));
    });

    document.getElementById('duel-feedback').classList.add('hidden');

    const bar = document.getElementById('duel-timer-bar');
    const txt = document.getElementById('duel-timer-text');
    bar.style.width = '100%';
    bar.classList.remove('danger');
    txt.textContent = '12.0s';

    timerInterval = setInterval(() => {
      const rem = Math.max(0, QUESTION_TIME_MS - (Date.now() - match.qStart));
      bar.style.width = `${(rem / QUESTION_TIME_MS) * 100}%`;
      txt.textContent = `${(rem / 1000).toFixed(1)}s`;
      if (rem < 4000) bar.classList.add('danger');
      if (rem <= 0) {
        clearInterval(timerInterval);
        if (!match.answered) handleMyAnswer(-1);
      }
    }, 100);

    oppTimeout = setTimeout(() => {
      match.oppAnswered = true;
      if (!match.answered) document.getElementById('duel-opp-status').textContent = 'Locked in ✓';
      else revealRoundResult();
    }, oppDelayMs);
  }

  function handleMyAnswer(idx) {
    if (!match || match.answered) return;
    match.answered = true;
    match.currentMyPick = idx;
    match.currentMyMs = idx === -1 ? QUESTION_TIME_MS : Math.max(200, Date.now() - match.qStart);
    clearInterval(timerInterval);

    const q = match.questions[match.index];
    const isRight = idx === q.a;
    document.getElementById('duel-you-status').textContent = idx === -1 ? 'Timed out' : `${(match.currentMyMs / 1000).toFixed(1)}s`;

    document.querySelectorAll('.opt-btn').forEach((btn, i) => {
      btn.disabled = true;
      if (i === q.a) btn.classList.add('correct');
      else if (i === idx && !isRight) btn.classList.add('wrong');
      else btn.classList.add('dimmed');
    });

    if (!match.oppAnswered) {
      clearTimeout(oppTimeout);
      oppTimeout = setTimeout(() => {
        match.oppAnswered = true;
        revealRoundResult();
      }, 520);
    } else {
      revealRoundResult();
    }
  }

  function revealRoundResult() {
    const q = match.questions[match.index];
    const myCorrect = match.currentMyPick === q.a;
    const oppCorrect = match.currentOppPick === q.a;
    if (myCorrect) { match.myScore++; match.myTimes.push(match.currentMyMs); }
    if (oppCorrect) match.oppScore++;

    document.getElementById('duel-opp-status').textContent = oppCorrect ? 'Correct ✓' : 'Missed ✕';
    match.rounds.push({ q, myCorrect, oppCorrect });
    renderDuelScoreboard();

    const oppBtn = document.querySelector(`[data-opt="${match.currentOppPick}"]`);
    if (oppBtn && !oppBtn.querySelector('.opp-tag')) {
      const tag = document.createElement('span');
      tag.className = 'opp-tag';
      tag.textContent = match.oppCountry.flag;
      oppBtn.appendChild(tag);
    }

    const fbText = document.getElementById('duel-feedback-text');
    fbText.innerHTML = myCorrect
      ? `<strong class="trend-pos">Correct!</strong> ${oppCorrect ? `${match.oppHandle} got it too.` : `${match.oppHandle} missed it.`}`
      : `<strong class="trend-neg">${match.currentMyPick === -1 ? "Time's up!" : 'Not quite.'}</strong> Answer: ${q.o[q.a]}`;

    document.getElementById('duel-next-btn').textContent = match.index + 1 >= QUESTIONS_PER_MATCH ? 'See Results →' : 'Next →';
    document.getElementById('duel-feedback').classList.remove('hidden');
    advanceTimeout = setTimeout(advanceQuestion, 1900);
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
    const cDelta = outcome === 1 ? Math.max(1, rawC) : outcome === 0 ? Math.min(-1, rawC) : rawC;
    myC.season += cDelta; myC.weekly += cDelta; myC.alltime += Math.round(cDelta * 0.5); myC.trend += cDelta; myC.games++;
    oppC.season -= cDelta; oppC.weekly -= cDelta; oppC.games++;

    if (!state.vsCountries[oppC.code]) state.vsCountries[oppC.code] = { w: 0, l: 0, d: 0 };
    if (outcome === 1) state.vsCountries[oppC.code].w++;
    else if (outcome === 0) state.vsCountries[oppC.code].l++;
    else state.vsCountries[oppC.code].d++;

    state.eloHistory.push(state.elo);
    if (state.eloHistory.length > 30) state.eloHistory.shift();

    state.history.unshift({
      outcome: outcomeLabel, myScore, oppScore, oppCode: oppC.code, oppHandle: match.oppHandle,
      category: match.categoryName, diff: match.difficulty, delta: myDelta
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
        if (!state.reportedIds.includes(btn.dataset.flagQ)) {
          state.reportedIds.push(btn.dataset.flagQ);
          saveState();
          renderHeader();
          btn.textContent = 'Flagged';
          showToast('Question flagged for review locally.');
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
    document.getElementById('rank-subtitle').textContent = subs[tf];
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
              <div><strong>${oc.name} · ${h.oppHandle}</strong><div class="muted-text">${h.category} · ${h.diff === 'hard' ? 'Hard' : 'Standard'}</div></div>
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
  document.querySelectorAll('[data-nav]').forEach(btn => btn.addEventListener('click', () => { clearMatchTimers(); setView(btn.dataset.nav); }));
  document.querySelectorAll('[data-goto]').forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.goto)));
  document.getElementById('brand-btn').addEventListener('click', () => { clearMatchTimers(); setView('play'); });
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });
  document.getElementById('open-country-picker').addEventListener('click', openCountryPicker);
  document.getElementById('change-country-btn').addEventListener('click', openCountryPicker);
  document.getElementById('close-country-modal').addEventListener('click', closeCountryPicker);
  document.getElementById('country-modal').addEventListener('click', (e) => { if (e.target.id === 'country-modal') closeCountryPicker(); });
  document.getElementById('country-search-input').addEventListener('input', (e) => renderCountryList(e.target.value));
  document.querySelectorAll('.seg-btn').forEach(btn => btn.addEventListener('click', () => { state.difficulty = btn.dataset.diff; saveState(); renderHome(); }));
  document.getElementById('play-btn').addEventListener('click', startMatchmaking);
  document.getElementById('duel-next-btn').addEventListener('click', advanceQuestion);
  document.getElementById('forfeit-btn').addEventListener('click', () => { clearMatchTimers(); match = null; setView('play'); });
  document.getElementById('res-play-again').addEventListener('click', startMatchmaking);
  document.getElementById('res-home').addEventListener('click', () => setView('play'));
  document.getElementById('res-share').addEventListener('click', () => {
    const text = match?.lastShareText || 'Playing Smartest Nation!';
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => showToast('Challenge card copied!')).catch(() => showToast('Unable to copy automatically.'));
    else showToast('Result ready to screenshot & share!');
  });
  document.querySelectorAll('.tf-btn').forEach(btn => btn.addEventListener('click', () => { state.timeframe = btn.dataset.tf; saveState(); renderRankings(); }));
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
    if (e.key === 'Escape') closeCountryPicker();
    if (activeView === 'duel' && match) {
      if (['1', '2', '3', '4'].includes(e.key) && !match.answered) handleMyAnswer(parseInt(e.key, 10) - 1);
      else if (e.key === 'Enter' && match.answered && !document.getElementById('duel-feedback').classList.contains('hidden')) advanceQuestion();
    }
  });

  setView('play');
})();
