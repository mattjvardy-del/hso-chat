import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/chat', async (req, res) => {
  try {
    const model = req.body?.model ?? '(missing model)';
    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body ?? {})
    });

    const text = await response.text();
    const contentType = response.headers.get('content-type') ?? 'application/json';

    if (!response.ok) {
      console.error('Ollama upstream error', {
        status: response.status,
        model,
        body: text
      });
    }

    res.status(response.status).type(contentType).send(text);
  } catch (err) {
    console.error('Ollama connection error', err);
    res.status(500).json({
      error: 'Failed to reach Ollama on localhost:11434',
      details: err?.message ?? String(err)
    });
  }
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
