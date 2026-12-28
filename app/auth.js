const crypto = require('crypto');

function safeEqual(a, b) {
  const aa = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const index = part.indexOf('=');
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    if (key === name) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return '';
}
function tokenFor(username) {
  const secret = process.env.ADMIN_PASSWORD || '';
  return crypto.createHmac('sha256', secret).update(`newyork:${username}`).digest('hex');
}
function requireAuth(req, res, next) {
  const username = process.env.ADMIN_USER || 'admin';
  const expected = tokenFor(username);
  const supplied = req.headers['x-admin-token'] || readCookie(req, 'admin_token');
  if (process.env.ADMIN_PASSWORD && safeEqual(supplied, expected)) return next();
  if (req.path.startsWith('/api/')) return res.status(401).json({ error: 'ابتدا وارد پنل شوید.' });
  return res.redirect('/login.html');
}
function login(req, res) {
  const username = process.env.ADMIN_USER || 'admin';
  const password = process.env.ADMIN_PASSWORD || '';
  if (password.length < 16) {
    return res.status(503).json({ error: 'برای امنیت، ADMIN_PASSWORD را با حداقل ۱۶ نویسه تنظیم کنید.' });
  }
  if (!safeEqual(req.body.username, username) || !safeEqual(req.body.password, password)) {
    return res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
  }
  const token = tokenFor(username);
  res.setHeader('Set-Cookie', `admin_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200; Secure`);
  res.json({ ok: true });
}
function logout(_req, res) {
  res.setHeader('Set-Cookie', 'admin_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0; Secure');
  res.json({ ok: true });
}
module.exports = { requireAuth, login, logout };
