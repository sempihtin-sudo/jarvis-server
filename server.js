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
    // Використовуємо модель gemini-pro та передаємо ключ у заголовку
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey // <-- Ключ тепер тут
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: message }] }]
      })
    });
    
    const data = await response.json();
    
    if (data.candidates && data.candidates[0].content) {
      res.json({ reply: data.candidates[0].content.parts[0].text });
    } else {
      console.error(data); // Якщо помилка, вона буде в логах Railway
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
