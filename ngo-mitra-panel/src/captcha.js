// A small self-hosted check: a signed sum the visitor must answer. No third-party service needed.
const crypto = require('crypto');
const secret = () => process.env.SESSION_SECRET || 'dev';
const sign = (answer, exp, nonce) => crypto.createHmac('sha256', secret()).update(`${answer}.${exp}.${nonce}`).digest('hex').slice(0, 32);
const used = new Map();

function challenge() {
  const a = 2 + crypto.randomInt(8), b = 2 + crypto.randomInt(8);
  const ops = [['+', a + b], ['plus', a + b], ['x', a * b]];
  const [sym, answer] = ops[crypto.randomInt(ops.length)];
  const exp = Date.now() + 10 * 60 * 1000, nonce = crypto.randomBytes(8).toString('hex');
  const word = (n) => String(n);
  return { q: sym === 'x' ? `What is ${word(a)} times ${word(b)}?` : `What is ${word(a)} plus ${word(b)}?`, token: `${exp}.${nonce}.${sign(answer, exp, nonce)}` };
}
function verify(token, answer) {
  const m = /^(\d{10,16})\.([0-9a-f]{16})\.([0-9a-f]{32})$/.exec(String(token || ''));
  const n = String(answer == null ? '' : answer).trim();
  if (!m || !/^\d{1,3}$/.test(n)) return false;
  const exp = Number(m[1]);
  if (exp < Date.now() || used.has(m[2])) return false;
  const good = crypto.timingSafeEqual(Buffer.from(sign(Number(n), exp, m[2])), Buffer.from(m[3]));
  if (good) { used.set(m[2], exp); for (const [k, v] of used) if (v < Date.now()) used.delete(k); }
  return good;
}
module.exports = { challenge, verify };
