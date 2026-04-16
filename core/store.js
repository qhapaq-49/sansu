/**
 * store.js — localStorage 読み書き層
 * 全てのデータアクセスはこのモジュールを経由する
 */

const KEYS = {
  PLAYERS: 'sansu_players',
  UNIT_SETTINGS: 'sansu_unit_settings',
  SESSIONS: 'sansu_sessions',
  ACTIVE_SESSION: 'sansu_active_session',
};

function load(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('store: save failed', key, e);
  }
}

// ===== Players =====

export function getPlayers() {
  return load(KEYS.PLAYERS, []);
}

export function savePlayers(players) {
  save(KEYS.PLAYERS, players);
}

export function addPlayer(name, avatar) {
  const players = getPlayers();
  const player = {
    id: 'p_' + Date.now(),
    name,
    avatar,
    createdAt: new Date().toISOString(),
  };
  players.push(player);
  savePlayers(players);
  return player;
}

export function getPlayer(id) {
  return getPlayers().find(p => p.id === id) || null;
}

export function deletePlayer(id) {
  savePlayers(getPlayers().filter(p => p.id !== id));
}

// ===== Unit Settings =====

export function getUnitSettings() {
  return load(KEYS.UNIT_SETTINGS, {});
}

export function getUnitSetting(unitId) {
  const all = getUnitSettings();
  return all[unitId] || null;
}

export function saveUnitSetting(unitId, patch) {
  const all = getUnitSettings();
  all[unitId] = { ...(all[unitId] || {}), ...patch };
  save(KEYS.UNIT_SETTINGS, all);
}

// ===== Sessions =====

export function getSessions() {
  return load(KEYS.SESSIONS, []);
}

export function addSession(session) {
  const sessions = getSessions();
  sessions.push(session);
  save(KEYS.SESSIONS, sessions);
}

export function getSessionsByPlayer(playerId) {
  return getSessions().filter(s => s.playerId === playerId);
}

// ===== Active Session (in-progress) =====

export function getActiveSession() {
  return load(KEYS.ACTIVE_SESSION, null);
}

export function saveActiveSession(session) {
  save(KEYS.ACTIVE_SESSION, session);
}

export function clearActiveSession() {
  localStorage.removeItem(KEYS.ACTIVE_SESSION);
}
