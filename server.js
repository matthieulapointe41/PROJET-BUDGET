/* ============================================================
   MATT APP BUGET - Serveur local (Node.js pur, aucune dependance)
   Base de donnees : fichier data/db.json (100% local, prive)
   ============================================================ */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DB_FILE = path.join(__dirname, 'data', 'db.json');

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    return { transactions: [], subscriptions: [] };
  }
}
function writeDB(db) {
  fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf8', () => {});
}
function nextId(arr) {
  return arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml'
};

function sendJSON(res, data, code = 200) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}
function readBody(req) {
  return new Promise(resolve => {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const p = url.pathname;

  if (p === '/api/data' && req.method === 'GET') {
    return sendJSON(res, readDB());
  }
  if (p === '/api/transaction' && req.method === 'POST') {
    const b = await readBody(req);
    const db = readDB();
    db.transactions.push({ id: nextId(db.transactions), name: b.name || 'Sans nom', amount: Number(b.amount) || 0, type: b.type === 'income' ? 'income' : 'expense', category: b.category || 'Autre', date: b.date || new Date().toISOString().slice(0, 10) });
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p.startsWith('/api/transaction/') && req.method === 'DELETE') {
    const id = Number(p.split('/').pop());
    const db = readDB();
    db.transactions = db.transactions.filter(t => t.id !== id);
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p === '/api/subscription' && req.method === 'POST') {
    const b = await readBody(req);
    const db = readDB();
    db.subscriptions.push({ id: nextId(db.subscriptions), name: b.name || 'Sans nom', amount: Number(b.amount) || 0, cycle: b.cycle || 'Mensuel', endDate: b.endDate || '', autoRenew: !!b.autoRenew });
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p === '/api/wallet' && req.method === 'POST') {
    const b = await readBody(req);
    const db = readDB();
    if (!db.wallets) db.wallets = [];
    db.wallets.push({ id: nextId(db.wallets), name: b.name || 'Portefeuille', chain: b.chain || 'BTC', address: (b.address || '').trim(), manualBalance: Number(b.manualBalance) || null });
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p.startsWith('/api/wallet/') && req.method === 'DELETE') {
    const id = Number(p.split('/').pop());
    const db = readDB();
    db.wallets = (db.wallets || []).filter(w => w.id !== id);
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p === '/api/import' && req.method === 'POST') {
    const b = await readBody(req);
    const db = readDB();
    const list = Array.isArray(b.transactions) ? b.transactions : [];
    list.forEach(t => {
      db.transactions.push({ id: nextId(db.transactions), name: t.name || 'Import', amount: Number(t.amount) || 0, type: t.type === 'income' ? 'income' : 'expense', category: t.category || 'Autre', date: t.date || new Date().toISOString().slice(0, 10) });
    });
    writeDB(db);
    return sendJSON(res, { added: list.length, db });
  }
  if (p === '/api/goal' && req.method === 'POST') {
    const b = await readBody(req);
    const db = readDB();
    if (!db.goals) db.goals = [];
    db.goals.push({ id: nextId(db.goals), name: b.name || 'Objectif', target: Number(b.target) || 0, saved: Number(b.saved) || 0 });
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p.startsWith('/api/goal/') && req.method === 'DELETE') {
    const id = Number(p.split('/').pop());
    const db = readDB();
    db.goals = (db.goals || []).filter(g => g.id !== id);
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p === '/api/fixed' && req.method === 'POST') {
    const b = await readBody(req);
    const db = readDB();
    if (!db.fixedExpenses) db.fixedExpenses = [];
    db.fixedExpenses.push({ id: nextId(db.fixedExpenses), name: b.name || 'Depense', amount: Number(b.amount) || 0, category: b.category || 'Autre', dueDay: Number(b.dueDay) || 1 });
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p.startsWith('/api/fixed/') && req.method === 'DELETE') {
    const id = Number(p.split('/').pop());
    const db = readDB();
    db.fixedExpenses = (db.fixedExpenses || []).filter(f => f.id !== id);
    writeDB(db);
    return sendJSON(res, db);
  }
  if (p === '/api/balance' && req.method === 'GET') {
    const address = url.searchParams.get('address');
    const chain = (url.searchParams.get('chain') || 'BTC').toUpperCase();
    try {
      if (chain === 'BTC' && address) {
        const r = await fetch(`https://mempool.space/api/address/${address}`);
        const d = await r.json();
        const btc = (d.chain_stats.funded_txo_sum - d.chain_stats.spent_txo_sum) / 1e8;
        return sendJSON(res, { balance: btc, unit: 'BTC' });
      }
      if (chain === 'ETH' && address) {
        const r = await fetch('https://ethereum-rpc.publicnode.com', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getBalance', params: [address, 'latest'] }) });
        const d = await r.json();
        const wei = parseInt(d.result, 16);
        const eth = wei / 1e18;
        return sendJSON(res, { balance: eth, unit: 'ETH' });
      }
      return sendJSON(res, { balance: null, unit: '', error: 'API non disponible pour cette chaine' });
    } catch (e) {
      return sendJSON(res, { balance: null, error: 'Impossible de joindre l API (verifie ta connexion)' });
    }
  }
  if (p.startsWith('/api/subscription/') && req.method === 'DELETE') {
    const id = Number(p.split('/').pop());
    const db = readDB();
    db.subscriptions = db.subscriptions.filter(s => s.id !== id);
    writeDB(db);
    return sendJSON(res, db);
  }

  let file = p === '/' ? '/index.html' : p;
  const full = path.join(PUBLIC_DIR, decodeURIComponent(file));
  if (!full.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`\n  MATT APP BUGET est lance !`);
  console.log(`  Ouvre ton navigateur sur : http://localhost:${PORT}\n`);
});
