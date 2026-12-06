const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
  const message = req.body.message;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) return res.status(500).json({ error: 'No API key' });

  try {
    // Використовуємо актуальну модель gemini-1.5-flash
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + apiKey;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }]
      })
    });
    
    const data = await response.json();
    
    // Перевіряємо, чи прийшла відповідь
    if (data.candidates && data.candidates[0].content) {
      res.json({ reply: data.candidates[0].content.parts[0].text });
    } else {
      // Якщо сталася помилка на стороні Google, покажемо її
      console.error(data);
      res.status(500).json({ error: 'AI error: ' + (data.error?.message || 'Unknown') });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Connection error' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Server running on port ' + PORT);
});
