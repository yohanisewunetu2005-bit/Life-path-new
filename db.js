/**
 * LifePath Local Storage Engine (IndexedDB with automatic localStorage fallback)
 * 100% Offline, Privacy-First Storage | © 2026 Dr. Yohanis Ewunetu
 */
(function (global) {
  'use strict';

  const DB_NAME = 'LifePathDB';
  const DB_VERSION = 1;
  const STORES = [
    'settings',
    'profile',
    'lifeWheel',
    'goals',
    'habits',
    'journal',
    'skillRecords',
    'reviews'
  ];

  let dbPromise = null;
  let useFallback = false;

  function fbKey(storeName) {
    return 'lifepath_fb_' + storeName;
  }

  function fbReadAll(storeName) {
    try {
      const raw = localStorage.getItem(fbKey(storeName));
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  }

  function fbWriteAll(storeName, items) {
    try {
      localStorage.setItem(fbKey(storeName), JSON.stringify(items));
    } catch (err) {
      // ignore quota errors
    }
  }

  function openDB() {
    if (useFallback) return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') {
        useFallback = true;
        resolve(null);
        return;
      }
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (event) => {
          const db = event.target.result;
          STORES.forEach((s) => {
            if (!db.objectStoreNames.contains(s)) {
              db.createObjectStore(s, { keyPath: 'id' });
            }
          });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          useFallback = true;
          resolve(null);
        };
      } catch (err) {
        useFallback = true;
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function getAll(storeName) {
    const db = await openDB();
    if (!db) return fbReadAll(storeName);
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve(fbReadAll(storeName));
      } catch (err) {
        resolve(fbReadAll(storeName));
      }
    });
  }

  async function getById(storeName, id) {
    const db = await openDB();
    if (!db) {
      return fbReadAll(storeName).find((r) => r.id === id) || null;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    });
  }

  async function putRecord(storeName, record) {
    if (!record || !record.id) throw new Error('Record requires an id.');
    const payload = { ...record, updatedAt: new Date().toISOString() };
    const db = await openDB();
    if (!db) {
      const list = fbReadAll(storeName).filter((r) => r.id !== payload.id);
      list.push(payload);
      fbWriteAll(storeName, list);
      return payload;
    }
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).put(payload);
        req.onsuccess = () => resolve(payload);
        req.onerror = () => reject(req.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  async function deleteRecord(storeName, id) {
    const db = await openDB();
    if (!db) {
      fbWriteAll(storeName, fbReadAll(storeName).filter((r) => r.id !== id));
      return true;
    }
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).delete(id);
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  async function clearStore(storeName) {
    const db = await openDB();
    if (!db) {
      fbWriteAll(storeName, []);
      return true;
    }
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        const req = tx.objectStore(storeName).clear();
        req.onsuccess = () => resolve(true);
        req.onerror = () => reject(req.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  async function clearAllData() {
    for (const s of STORES) {
      await clearStore(s);
      try { localStorage.removeItem(fbKey(s)); } catch (err) {}
    }
    try {
      localStorage.removeItem('lifepath_lang');
      localStorage.removeItem('lifepath_theme');
    } catch (err) {}
    return true;
  }

  async function getAppSettings() {
    const existing = await getById('settings', 'app_settings');
    return existing || {
      id: 'app_settings',
      language: 'en',
      theme: 'light',
      onboardingCompleted: false,
      userName: '',
      priorities: []
    };
  }

  async function saveAppSettings(partial) {
    const cur = await getAppSettings();
    return putRecord('settings', { ...cur, ...partial, id: 'app_settings' });
  }

  async function exportAllJSON() {
    const stores = {};
    for (const s of STORES) {
      stores[s] = await getAll(s);
    }
    return {
      app: 'LifePath – Personal Growth & Wellbeing',
      developer: 'Dr. Yohanis Ewunetu',
      schemaVersion: DB_VERSION,
      exportedAt: new Date().toISOString(),
      stores
    };
  }

  function validateBackupPayload(payload) {
    if (!payload || typeof payload !== 'object') return { valid: false, reason: 'Invalid JSON.' };
    if (!payload.stores || typeof payload.stores !== 'object') return { valid: false, reason: 'Missing stores.' };
    for (const s of STORES) {
      if (payload.stores[s] !== undefined && !Array.isArray(payload.stores[s])) {
        return { valid: false, reason: 'Store must be an array: ' + s };
      }
      if (Array.isArray(payload.stores[s])) {
        for (const item of payload.stores[s]) {
          if (!item || typeof item !== 'object' || typeof item.id !== 'string') {
            return { valid: false, reason: 'Invalid item in ' + s };
          }
        }
      }
    }
    return { valid: true };
  }

  async function importAllJSON(payload) {
    const check = validateBackupPayload(payload);
    if (!check.valid) throw new Error(check.reason);
    for (const s of STORES) {
      await clearStore(s);
      const items = payload.stores[s] || [];
      for (const item of items) {
        await putRecord(s, item);
      }
    }
    return true;
  }

  function escapeCsv(val) {
    if (val === null || val === undefined) return '';
    const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  async function exportDatasetCSV(storeName) {
    const rows = await getAll(storeName);
    if (!rows.length) return '\uFEFFid,note\nempty,No records yet';
    const keys = [];
    const seen = new Set();
    rows.forEach((r) => Object.keys(r).forEach((k) => { if (!seen.has(k)) { seen.add(k); keys.push(k); } }));
    const lines = [keys.join(',')];
    rows.forEach((row) => lines.push(keys.map((h) => escapeCsv(row[h])).join(',')));
    return '\uFEFF' + lines.join('\n');
  }

  function generateId(prefix) {
    return (prefix || 'rec') + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  }

  function getTodayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  global.LifePathDB = {
    STORES,
    openDB,
    getAll,
    getById,
    putRecord,
    deleteRecord,
    clearStore,
    clearAllData,
    getAppSettings,
    saveAppSettings,
    exportAllJSON,
    validateBackupPayload,
    importAllJSON,
    exportDatasetCSV,
    generateId,
    getTodayISO
  };
})(window);
