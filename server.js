const express = require('express');
const fs      = require('fs');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 4000;
const DB   = path.join(__dirname, 'submissions.json');

/* ─── Middleware ─────────────────────────────────────────── */
app.use(express.json());
app.use(express.static(__dirname));   // Serve index.html, admin.html, etc.

/* ─── Helpers ────────────────────────────────────────────── */
function readDB () {
  if (!fs.existsSync(DB)) return [];
  try {
    return JSON.parse(fs.readFileSync(DB, 'utf8'));
  } catch {
    return [];
  }
}

function writeDB (data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2), 'utf8');
}

/* ─── Routes ─────────────────────────────────────────────── */

// Home
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Admin dashboard
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// POST — new submission
app.post('/api/submit', (req, res) => {
  const { name, email, experience } = req.body;

  if (!name || !email || !experience) {
    return res.status(400).json({ success: false, message: 'Missing required fields.' });
  }

  const submission = {
    id:         Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name:       name.trim(),
    email:      email.trim().toLowerCase(),
    experience: experience.trim(),
    date:       new Date().toISOString(),
    status:     'new',
  };

  const all = readDB();
  all.push(submission);
  writeDB(all);

  console.log(`[ASTRA] New submission from ${submission.name} <${submission.email}>`);

  res.json({ success: true, id: submission.id });
});

// GET — list all submissions
app.get('/api/submissions', (req, res) => {
  const all = readDB();
  // Newest first
  res.json(all.slice().reverse());
});

// PUT — mark a submission as "seen"
app.put('/api/submissions/:id', (req, res) => {
  const { id } = req.params;
  const all    = readDB();
  const idx    = all.findIndex(s => s.id === id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Submission not found.' });
  }

  all[idx].status = 'seen';
  writeDB(all);
  res.json({ success: true });
});

// DELETE — remove a submission
app.delete('/api/submissions/:id', (req, res) => {
  const { id } = req.params;
  const all    = readDB();
  const idx    = all.findIndex(s => s.id === id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Submission not found.' });
  }

  all.splice(idx, 1);
  writeDB(all);
  res.json({ success: true });
});

/* ─── Start ──────────────────────────────────────────────── */
app.listen(PORT, () => {
  console.log(`\n  ⬡  ASTRA Server running`);
  console.log(`  ──────────────────────────────────`);
  console.log(`  Site   →  http://localhost:${PORT}`);
  console.log(`  Admin  →  http://localhost:${PORT}/admin   (mot de passe: astra2024)`);
  console.log(`  API    →  http://localhost:${PORT}/api/submissions`);
  console.log(`  ──────────────────────────────────\n`);
});
