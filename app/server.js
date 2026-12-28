const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { requireAuth, login, logout } = require('./auth');
const api = require('./routes/api');

const app = express();
const port = Number(process.env.PORT || 3000);
const publicDir = path.join(__dirname, '../public');

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'newyork-node', time: new Date().toISOString() }));
app.post('/login', login);
app.post('/logout', logout);

// Explicitly serve the login page; do not let the SPA fallback return index.html for /login.html.
app.get('/login.html', (_req, res) => res.sendFile(path.join(publicDir, 'login.html')));
app.use('/assets', express.static(path.join(publicDir)));

app.get('/', requireAuth, (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));
app.get('/api/session', requireAuth, (_req, res) => res.json({ authenticated: true, username: process.env.ADMIN_USER || 'admin' }));
app.use('/api', requireAuth, api);

// Unknown browser routes return the dashboard only after authentication.
app.get('*', requireAuth, (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'خطای داخلی سرور' });
});

app.listen(port, '0.0.0.0', () => console.log(`NewYork Node listening on ${port}`));
