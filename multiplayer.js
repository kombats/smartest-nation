window.SN_MP = (() => {
  'use strict';

  const CONFIG_KEY = 'smartest_nation_supabase_cfg';
  const CLIENT_ID_KEY = 'smartest_nation_player_id';
  const SUPABASE_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  let client = null;
  let lobbyChannel = null;
  let roomChannel = null;
  let sdkPromise = null;

  function getPlayerId() {
    try {
      let id = localStorage.getItem(CLIENT_ID_KEY);
      if (!id) {
        id = (crypto.randomUUID ? crypto.randomUUID() : `p_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`);
        localStorage.setItem(CLIENT_ID_KEY, id);
      }
      return id;
    } catch {
      return `p_${Date.now()}`;
    }
  }

  function getConfig() {
    // Allow optional build-time / committed public config via window.SN_CONFIG
    if (window.SN_CONFIG && window.SN_CONFIG.supabaseUrl && window.SN_CONFIG.supabaseAnonKey) {
      return {
        url: window.SN_CONFIG.supabaseUrl.trim(),
        anonKey: window.SN_CONFIG.supabaseAnonKey.trim()
      };
    }
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.url && parsed.anonKey) return parsed;
    } catch {}
    return null;
  }

  function saveConfig(url, anonKey) {
    const clean = { url: url.trim().replace(/\/+$/, ''), anonKey: anonKey.trim() };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
    client = null;
    return clean;
  }

  function clearConfig() {
    leaveAll();
    client = null;
    try { localStorage.removeItem(CONFIG_KEY); } catch {}
  }

  function isConfigured() {
    return !!getConfig();
  }

  function loadSdk() {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      return Promise.resolve(window.supabase);
    }
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SUPABASE_CDN;
      script.async = true;
      script.onload = () => resolve(window.supabase);
      script.onerror = () => {
        sdkPromise = null;
        reject(new Error('Could not load Supabase JS SDK. Check your connection.'));
      };
      document.head.appendChild(script);
    });
    return sdkPromise;
  }

  async function ensureClient() {
    if (client) return client;
    const cfg = getConfig();
    if (!cfg) throw new Error('Supabase is not configured yet.');
    const sdk = await loadSdk();
    client = sdk.createClient(cfg.url, cfg.anonKey, {
      realtime: { params: { eventsPerSecond: 10 } }
    });
    return client;
  }

  async function testConnection() {
    const sb = await ensureClient();
    const { data, error } = await sb.from('countries').select('code').limit(1);
    if (error) throw error;
    return Array.isArray(data);
  }

  async function fetchLeaderboard() {
    const sb = await ensureClient();
    const { data, error } = await sb
      .from('countries')
      .select('code, name, flag, season, weekly, alltime, games, correct_answers, total_questions, trend');
    if (error) throw error;
    return (data || []).map(row => ({
      code: row.code,
      name: row.name,
      flag: row.flag,
      season: row.season,
      weekly: row.weekly,
      alltime: row.alltime,
      games: row.games,
      acc: row.total_questions > 0 ? Math.round((row.correct_answers / row.total_questions) * 100) : 0,
      trend: row.trend
    }));
  }

  async function reportQuestion(questionId) {
    if (!isConfigured()) return;
    try {
      const sb = await ensureClient();
      await sb.from('question_reports').insert({
        question_id: questionId,
        reporter_id: getPlayerId()
      });
    } catch {}
  }

  async function recordMatch(payload) {
    const sb = await ensureClient();
    const { data, error } = await sb.rpc('record_match', payload);
    if (error) throw error;
    return data;
  }

  function leaveAll() {
    if (lobbyChannel && client) {
      try { client.removeChannel(lobbyChannel); } catch {}
    }
    if (roomChannel && client) {
      try { client.removeChannel(roomChannel); } catch {}
    }
    lobbyChannel = null;
    roomChannel = null;
  }

  // Matchmake two real players via Supabase Realtime Presence + Broadcast
  async function findLiveOpponent({ category, difficulty, countryCode, handle, elo, buildQuestions, onStatus, onMatched, onError }) {
    leaveAll();
    const sb = await ensureClient();
    const myId = getPlayerId();
    const topic = `sn:lobby:${category}:${difficulty}`;
    let matched = false;

    const myMeta = {
      id: myId,
      handle,
      countryCode,
      elo,
      joinedAt: Date.now()
    };

    const ch = sb.channel(topic, {
      config: { presence: { key: myId }, broadcast: { self: false } }
    });
    lobbyChannel = ch;

    const tryPair = () => {
      if (matched) return;
      const pres = ch.presenceState();
      const others = [];
      for (const key of Object.keys(pres)) {
        if (key === myId) continue;
        const entry = pres[key]?.[0];
        if (entry && entry.id) others.push(entry);
      }
      if (!others.length) {
        onStatus && onStatus('Waiting in live queue for another player...');
        return;
      }
      // Prefer opponents from a different country
      others.sort((a, b) => {
        const diffA = a.countryCode !== countryCode ? 0 : 1;
        const diffB = b.countryCode !== countryCode ? 0 : 1;
        if (diffA !== diffB) return diffA - diffB;
        return a.joinedAt - b.joinedAt;
      });
      const opp = others[0];
      // Deterministic host election so only one side proposes the room
      if (myId < opp.id) {
        matched = true;
        const roomId = `r_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const qIds = buildQuestions().map(q => q.id);
        const invite = {
          roomId,
          host: myMeta,
          guest: opp,
          category,
          difficulty,
          qIds
        };
        ch.send({ type: 'broadcast', event: 'match_invite', payload: invite });
        ch.unsubscribe();
        lobbyChannel = null;
        onMatched && onMatched({ role: 'host', ...invite, opponent: opp });
      }
    };

    ch.on('presence', { event: 'sync' }, tryPair);
    ch.on('presence', { event: 'join' }, tryPair);

    ch.on('broadcast', { event: 'match_invite' }, ({ payload }) => {
      if (matched || !payload || payload.guest?.id !== myId) return;
      matched = true;
      ch.unsubscribe();
      lobbyChannel = null;
      onMatched && onMatched({ role: 'guest', ...payload, opponent: payload.host });
    });

    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        onStatus && onStatus('Connected! Searching global queue...');
        await ch.track(myMeta);
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onError && onError('Live queue connection failed. Try again or switch to Solo Rivals.');
      }
    });
  }

  // Subscribe to a matched 1v1 duel room
  async function joinRoom({ roomId, onEvent }) {
    const sb = await ensureClient();
    if (roomChannel) {
      try { sb.removeChannel(roomChannel); } catch {}
    }
    const ch = sb.channel(`sn:room:${roomId}`, {
      config: { broadcast: { self: false } }
    });
    roomChannel = ch;

    ['answer', 'ready', 'forfeit', 'rematch'].forEach(evt => {
      ch.on('broadcast', { event: evt }, ({ payload }) => {
        onEvent && onEvent(evt, payload);
      });
    });

    await new Promise((resolve) => {
      ch.subscribe((status) => {
        if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR') resolve(status);
      });
    });
    return ch;
  }

  function sendRoomEvent(event, payload) {
    if (!roomChannel) return;
    roomChannel.send({ type: 'broadcast', event, payload });
  }

  return {
    getPlayerId,
    getConfig,
    saveConfig,
    clearConfig,
    isConfigured,
    testConnection,
    fetchLeaderboard,
    reportQuestion,
    recordMatch,
    findLiveOpponent,
    joinRoom,
    sendRoomEvent,
    leaveAll
  };
})();
