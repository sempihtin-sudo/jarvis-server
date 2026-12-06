const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
  const msg = req.body.message;
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).send('No key');
  
  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + key, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: msg }] }] })
    });
    const d = await r.json();
    res.json({ reply: d.candidates[0].content.parts[0].text });
  } catch (e) {
    res.status(500).send('Error');
  }
});

app.listen(PORT, '0.0.0.0');
