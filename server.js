const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('JARVIS ONLINE');
});

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  res.json({ reply: "Я почув тебе: " + message });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
