// Purr-maculture v6.2.0-c2a-spring-mvp - SQLite Engine & Dual-Store Persistence (ZERO DOM calls)
// PRAGMA foreign_keys = ON, leak-free stmt.free() in finally, withTx(), 200ms IndexedDB timeout
(function () {
  "use strict";

  let ctx = null;
  let SQL = null;
  let db = null;
  let storageMode = "Memory";
  let idbConnPromise = null;
  let saveRevCounter = 0;

  function init(c) {
    ctx = c;
    try {
      if (typeof localStorage !== "undefined") {
        saveRevCounter = Number(localStorage.getItem(ctx.STORAGE_REV_KEY) || 0) || 0;
      }
    } catch (_) {}
  }

  function getDb() {
    return db;
  }

  function setDb(nextDb) {
    db = nextDb;
    if (db) db.run("PRAGMA foreign_keys = ON;");
  }

  function getSql() {
    return SQL;
  }

  function setSql(sqlModule) {
    SQL = sqlModule;
  }

  function getStorageMode() {
    return storageMode;
  }

  function execSql(sql, params = []) {
    const stmt = db.prepare(sql);
    try {
      stmt.bind(params);
      stmt.step();
    } finally {
      stmt.free();
    }
  }

  function qAll(sql, params = []) {
    const stmt = db.prepare(sql);
    try {
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      return rows;
    } finally {
      stmt.free();
    }
  }

  function qOne(sql, params = []) {
    const rows = qAll(sql, params);
    return rows.length ? rows[0] : null;
  }

  function withTx(fn) {
    db.run("BEGIN TRANSACTION;");
    try {
      const res = fn();
      db.run("COMMIT;");
      return res;
    } catch (err) {
      try { db.run("ROLLBACK;"); } catch (_) {}
      throw err;
    }
  }

  function getFlag(k, defVal = "") {
    const row = qOne("SELECT flag_val FROM story_flags WHERE flag_key = ?", [k]);
    return row ? row.flag_val : defVal;
  }

  function getIntFlag(k, defVal = 0) {
    const v = parseInt(getFlag(k, String(defVal)), 10);
    return Number.isNaN(v) ? defVal : v;
  }

  function setFlag(k, v) {
    execSql("INSERT OR REPLACE INTO story_flags (flag_key, flag_val) VALUES (?, ?)", [k, String(v)]);
  }

  function bumpDailyStat(k, delta = 1) {
    setFlag("today_" + k, getIntFlag("today_" + k, 0) + delta);
  }

  function addLog(category, title, body) {
    execSql(
      "INSERT INTO log_entries (day, season, category, title, body) VALUES (?, ?, ?, ?, ?)",
      [getIntFlag("day", 1), getFlag("season", "Spring"), category, title, body]
    );
  }

  function withTimeout(promise, ms) {
    const limit = typeof ms === "number" ? ms : ((ctx && ctx.IDB_TIMEOUT_MS) || 200);
    let timer = null;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("timeout")), limit);
    });
    return Promise.race([promise, timeout]).finally(() => {
      if (timer !== null) clearTimeout(timer);
    });
  }

  function idbOpen() {
    if (typeof indexedDB === "undefined") {
      return Promise.reject(new Error("indexedDB unavailable"));
    }
    if (idbConnPromise) return idbConnPromise;
    idbConnPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(ctx.IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(ctx.IDB_STORE)) {
          req.result.createObjectStore(ctx.IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const conn = req.result;
        conn.onversionchange = () => { conn.close(); idbConnPromise = null; };
        resolve(conn);
      };
      req.addEventListener("error", () => { idbConnPromise = null; reject(req.error); });
    });
    return idbConnPromise;
  }

  async function idbGet(key) {
    const idb = await idbOpen();
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(ctx.IDB_STORE, "readonly");
      const req = tx.objectStore(ctx.IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.addEventListener("error", () => reject(req.error));
    });
  }

  async function idbSet(key, val) {
    const idb = await idbOpen();
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(ctx.IDB_STORE, "readwrite");
      tx.objectStore(ctx.IDB_STORE).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.addEventListener("error", () => reject(tx.error));
    });
  }

  async function idbDelete(key) {
    const idb = await idbOpen();
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(ctx.IDB_STORE, "readwrite");
      tx.objectStore(ctx.IDB_STORE).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.addEventListener("error", () => reject(tx.error));
    });
  }

  function bytesToBase64(bytes) {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    if (typeof btoa === "function") return btoa(bin);
    return Buffer.from(bytes).toString("base64");
  }

  function base64ToBytes(b64) {
    if (typeof atob === "function") {
      const bin = atob(b64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(b64, "base64"));
  }

  function flushSyncToLocalStorage(data, rev) {
    try {
      if (typeof localStorage === "undefined") return false;
      localStorage.setItem(ctx.STORAGE_KEY, bytesToBase64(data));
      localStorage.setItem(ctx.STORAGE_REV_KEY, String(rev));
      return true;
    } catch (_) {
      return false;
    }
  }

  async function saveDb() {
    if (!db) return;
    const data = db.export();
    saveRevCounter = Math.max(Date.now(), saveRevCounter + 1);
    const rev = saveRevCounter;
    const lsOk = flushSyncToLocalStorage(data, rev);
    let idbOk = false;
    try {
      await withTimeout(idbSet(ctx.STORAGE_KEY, { rev, bytes: data }), ctx.IDB_TIMEOUT_MS || 200);
      idbOk = true;
    } catch (_) {}
    storageMode = (idbOk && lsOk) ? "IndexedDB + localStorage"
      : idbOk ? "IndexedDB"
      : lsOk ? "localStorage"
      : "Memory";
  }

  function flushDbOnExit() {
    if (!db) return;
    try {
      const data = db.export();
      saveRevCounter = Math.max(Date.now(), saveRevCounter + 1);
      flushSyncToLocalStorage(data, saveRevCounter);
    } catch (_) {}
  }

  async function loadSavedBytes() {
    let lsSnap = null;
    try {
      if (typeof localStorage !== "undefined") {
        const b64 = localStorage.getItem(ctx.STORAGE_KEY);
        if (b64) {
          const lsRev = Number(localStorage.getItem(ctx.STORAGE_REV_KEY) || 1) || 1;
          lsSnap = { rev: lsRev, bytes: base64ToBytes(b64), mode: "localStorage" };
        }
      }
    } catch (_) {}

    let idbSnap = null;
    try {
      const raw = await withTimeout(idbGet(ctx.STORAGE_KEY), ctx.IDB_TIMEOUT_MS || 200);
      if (raw) {
        if (raw.bytes && raw.bytes.length) {
          idbSnap = { rev: Number(raw.rev || 1) || 1, bytes: new Uint8Array(raw.bytes), mode: "IndexedDB" };
        } else if (raw.length) {
          idbSnap = { rev: 1, bytes: new Uint8Array(raw), mode: "IndexedDB" };
        }
      }
    } catch (_) {}

    if (idbSnap && lsSnap) {
      if (idbSnap.rev >= lsSnap.rev) {
        saveRevCounter = idbSnap.rev;
        storageMode = "IndexedDB + localStorage";
        return idbSnap.bytes;
      }
      saveRevCounter = lsSnap.rev;
      storageMode = "IndexedDB + localStorage";
      return lsSnap.bytes;
    }
    const chosen = idbSnap || lsSnap;
    if (chosen) {
      saveRevCounter = chosen.rev;
      storageMode = chosen.mode;
      return chosen.bytes;
    }
    storageMode = "Memory";
    return null;
  }

  async function clearSavedStores() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(ctx.STORAGE_KEY);
        localStorage.removeItem(ctx.STORAGE_REV_KEY);
      }
    } catch (_) {}
    try {
      await withTimeout(idbDelete(ctx.STORAGE_KEY), ctx.IDB_TIMEOUT_MS || 200);
    } catch (_) {}
  }

  function runIntegrityChecks() {
    const quick = qAll("PRAGMA quick_check");
    const fk = qAll("PRAGMA foreign_key_check");
    const okQuick = quick.length === 1 && quick[0].quick_check === "ok";
    return { ok: okQuick && fk.length === 0, quick, fk };
  }

  window.PURR_DB = {
    init,
    getDb,
    setDb,
    getSql,
    setSql,
    getStorageMode,
    execSql,
    qAll,
    qOne,
    withTx,
    getFlag,
    getIntFlag,
    setFlag,
    bumpDailyStat,
    addLog,
    withTimeout,
    saveDb,
    flushDbOnExit,
    loadSavedBytes,
    clearSavedStores,
    runIntegrityChecks
  };
})();
