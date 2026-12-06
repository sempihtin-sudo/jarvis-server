const express = require('express');
const app = express();
const multer = require('multer');
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

const upload = multer({ storage: multer.memoryStorage() });

// 1. Чат з ШІ (FRIDAY)
app.post('/api/chat', async (req, res) => {
  const { message, history } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'No API key' });

  try {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
    
    // Отримуємо поточний час у Києві
    const now = new Date();
    const kyivTime = now.toLocaleString('uk-UA', { timeZone: 'Europe/Kyiv', hour12: false });
    
    // Системна інструкція для FRIDAY
    const systemPrompt = `Ти FRIDAY. Ти знаєш, що користувач живе в місті Кам'янське (Україна). Поточний час у Києві: ${kyivTime}. Відповідай українською мовою.`;

    let contents = [];
    contents.push({ role: 'user', parts: [{ text: systemPrompt }] });
    contents.push({ role: 'model', parts: [{ text: 'Зрозуміло. Я FRIDAY, готова допомагати.' }] });

    if (history && history.length > 0) {
      contents.push(...history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      })));
    }
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents })
    });
    
    const data = await response.json();
    if (data.candidates && data.candidates[0].content) {
      res.json({ reply: data.candidates[0].content.parts[0].text });
    } else {
      res.status(500).json({ error: 'AI error' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Connection error' });
  }
});

// 2. Погода (окремий маршрут)
app.post('/api/weather', async (req, res) => {
  const { city } = req.body;
  if (!city) return res.status(400).json({ error: 'Вкажіть місто' });

  try {
    const response = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
    const data = await response.json();
    
    const temp = data.current_condition[0].temp_C;
    const desc = data.current_condition[0].weatherDesc[0].value;
    
    res.json({ reply: `У місті ${city} зараз ${temp}°C, ${desc}.` });
  } catch (error) {
    res.status(500).json({ error: 'Не вдалося отримати погоду' });
  }
});

// 3. Голос (TTS)
app.post('/api/tts', async (req, res) => {
  const { text, lang } = req.body;
  if (!text) return res.status(400).send('No text');

  try {
    const voiceLang = lang || 'uk'; 
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${voiceLang}&client=tw-ob`;
    
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    
    if (!response.ok) throw new Error('TTS failed');
    
    const buffer = await response.arrayBuffer();
    res.set('Content-Type', 'audio/mpeg');
    res.send(Buffer.from(buffer));
  } catch (error) {
    res.status(500).send('TTS Error');
  }
});

// 4. Обробка файлів
app.post('/api/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  const fileText = req.file.buffer.toString('utf-8').slice(0, 10000);
  const prompt = `Ось вміст файлу "${req.file.originalname}":\n\n${fileText}\n\nПроаналізуй цей документ і скажи, про що він.`;
  
  try {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await response.json();
    res.json({ reply: data.candidates[0].content.parts[0].text });
  } catch (error) {
    res.status(500).json({ error: 'File error' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('Server running on port ' + PORT);
});
