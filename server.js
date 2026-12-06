const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// Мозок JARVIS (Gemini)
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) return res.status(500).json({ error: 'Немає API ключа' });

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }]
      })
    });
    const data = await response.json();
    
    if (data.candidates && data.candidates[0].content) {
      const reply = data.candidates[0].content.parts[0].text;
      res.json({ reply });
    } else {
      res.status(500).json({ error: 'Помилка відповіді від ШІ' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Помилка з\'єднання з Gemini' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`JARVIS Server running on port ${PORT}`);
});
