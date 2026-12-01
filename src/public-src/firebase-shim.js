// Firebase backend for the public build: provides the same window.claude.use('db' | 'user' | 'room') calls the game
// already makes on claude.ai, backed by Firestore + anonymous auth. Players are identified by name + 4-digit PIN.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInAnonymously, onAuthStateChanged, connectAuthEmulator } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { initializeFirestore, connectFirestoreEmulator, doc, collection, query, orderBy, limit as qLimit, where, onSnapshot, getDoc, getDocs, getDocFromServer, getDocsFromServer, setDoc,
  addDoc, deleteDoc, writeBatch } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const CFG = window.FIREBASE_CONFIG;
const EMU = /[?&#]emu\b/.test(location.search + location.hash);
if (CFG && CFG.apiKey && !/PASTE/.test(CFG.apiKey)) start(); else console.warn('Firebase config missing: playing offline');

function start() {
  const app = initializeApp(EMU ? { ...CFG, apiKey: CFG.apiKey || 'demo', projectId: CFG.projectId || 'demo-gohat' } : CFG);
  const auth = getAuth(app);
  const fs = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  if (EMU) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(fs, '127.0.0.1', 8080); }

  const authReady = new Promise(res => { const off = onAuthStateChanged(auth, u => { if (u) { off(); res(u); } }); });
  signInAnonymously(auth).catch(e => console.warn('anonymous sign-in failed', e));

  // ---------- name + PIN ----------
  const enc = s => new TextEncoder().encode(s);
  const hex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const keyOf = n => String(n || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const pidOf = async n => 'p_' + (await hex('gohat|' + keyOf(n))).slice(0, 24);
  let pidResolve; const pidReady = new Promise(r => { pidResolve = r; });
  let myPid = null;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  // returns { ok: true } or { ok: false, why: 'pin' | 'badpin' | 'net' }
  async function login(name, pin) {
    const u = await authReady, pid = await pidOf(name);
    const dev = doc(fs, 'players', pid, 'devices', u.uid);
    let known = false;
    try { known = (await getDoc(dev)).exists(); } catch {}
    if (!known) {
      if (!/^\d{4}$/.test(String(pin || ''))) return { ok: false, why: 'pin' };
      const h = await hex('gohat-pin|' + keyOf(name) + '|' + pin);
      try {   // a new name: claim it with this PIN and register this device in one go
        const b = writeBatch(fs);
        b.set(doc(fs, 'secrets', pid), { h, at: Date.now() });
        b.set(dev, { h, at: Date.now() });
        await b.commit(); known = true;
      } catch {
        try { await setDoc(dev, { h, at: Date.now() }); known = true; }   // the name exists: the rules let this device in only with the right PIN
        catch (e) { return { ok: false, why: e?.code === 'unavailable' ? 'net' : 'badpin' }; }
      }
    }
    store.set('nem-mu-pid', pid);
    if (myPid && myPid !== pid) { location.reload(); return { ok: true }; }   // switched to another player on this device
    myPid = pid; pidResolve(pid); return { ok: true };
  }
  window.__fbLogin = login;
  window.__fbKnownDevice = async name => {   // this device already signed in as this name: no PIN needed
    try { const u = await authReady, pid = await pidOf(name); return (await getDoc(doc(fs, 'players', pid, 'devices', u.uid))).exists(); } catch { return false; }
  };

  // ---------- db: the subset of the artifact db API the game uses ----------
  const wrapDoc = s => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: { fromCache: s.metadata.fromCache, hasPendingWrites: s.metadata.hasPendingWrites } });
  const wrapQuery = s => ({ docs: s.docs.map(wrapDoc), size: s.size, metadata: { fromCache: s.metadata.fromCache } });
  const docRef = path => {
    const ref = doc(fs, path);
    return {
      id: ref.id, path,
      get: async () => { try { return wrapDoc(await getDocFromServer(ref)); } catch (e) { if (e?.code === 'permission-denied') throw e; return wrapDoc(await getDoc(ref)); } },   // fresh from the server: no stale local copies
      set: data => setDoc(ref, data),
      onSnapshot: (next, err) => onSnapshot(ref, { includeMetadataChanges: false }, s => next(wrapDoc(s)), e => err && err(e)),
      acquire: async () => ({ acquired: true }),   // Firestore rules make ticket numbers create-only, so no lease is needed
    };
  };
  const colRef = (name, cons = []) => ({
    orderBy: (f, dir) => colRef(name, [...cons, orderBy(f, dir)]),
    limit: n => colRef(name, [...cons, qLimit(n)]),
    get: async () => { const q = query(collection(fs, name), ...cons); try { return wrapQuery(await getDocsFromServer(q)); } catch (e) { if (e?.code === 'permission-denied') throw e; return wrapQuery(await getDocs(q)); } },
    onSnapshot: (next, err) => onSnapshot(query(collection(fs, name), ...cons), s => next(wrapQuery(s)), e => err && err(e)),
  });
  const db = { doc: docRef, collection: colRef };

  const user = { id: () => pidReady, canEdit: async () => false };

  // ---------- room: who is online + big moments ----------
  // presence is written on status changes and as a 30 s heartbeat (not every 4 s) to stay inside the free quota
  const PRES_TTL = 75000;
  let peers = [], peerCbs = [], lastPres = null, lastPresAt = 0, me = null;
  const room = {
    presence: async data => {
      const u = await authReady; me = u.uid;
      const now = Date.now(), changed = !lastPres || lastPres.st !== data.st || lastPres.name !== data.name || lastPres.map !== data.map;
      if (!changed && now - lastPresAt < 30000) return;
      lastPres = { ...data }; lastPresAt = now;
      await setDoc(doc(fs, 'presence', u.uid), { name: String(data.name || '').slice(0, 18), st: String(data.st || ''), sc: Math.max(0, Math.floor(+data.sc || 0)), map: String(data.map || ''), pid: myPid || '', t: now });
    },
    peers: () => { const now = Date.now(); return peers.filter(p => now - (p.presence.t || 0) < PRES_TTL); },
    onPeers: (cb) => { peerCbs.push(cb); },
    emit: async (topic, data) => { const u = await authReady; await addDoc(collection(fs, 'moments'), { topic, data, by: u.uid, at: Date.now() }); },
    on: (topic, cb) => {
      const since = Date.now() - 5000;
      onSnapshot(query(collection(fs, 'moments'), where('at', '>', since), orderBy('at', 'asc')), s => {
        for (const ch of s.docChanges()) if (ch.type === 'added') { const v = ch.doc.data(); if (v.topic === topic) cb({ data: v.data, isMe: v.by === me }); }
      }, () => {});
    },
  };
  authReady.then(u => {
    me = u.uid;
    onSnapshot(query(collection(fs, 'presence'), orderBy('t', 'desc'), qLimit(60)), s => {
      peers = s.docs.map(d => { const v = d.data(); return { kind: 'viewer', peer: d.id, by: v.pid || d.id, isMe: d.id === me, presence: v }; });
      peerCbs.forEach(cb => cb());
    }, () => {});
    setInterval(() => peerCbs.forEach(cb => cb()), 15000);   // let stale chips drop off
    addEventListener('pagehide', () => { deleteDoc(doc(fs, 'presence', u.uid)).catch(() => {}); });
  });

  window.claude = { use: async kind => kind === 'db' ? db : kind === 'user' ? user : kind === 'room' ? room : null };
}
