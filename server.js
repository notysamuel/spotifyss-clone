const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(__dirname));

app.get('/songs', (req, res) => {
  const fs = require('fs');
  const songsDir = path.join(__dirname, 'songs');

  if (!fs.existsSync(songsDir)) {
    return res.status(404).send('Songs directory not found');
  }

  const files = fs.readdirSync(songsDir)
    .filter(file => file.toLowerCase().endsWith('.mp3'))
    .map(file => `/songs/${encodeURIComponent(file)}`);

  const html = `<!DOCTYPE html><html><body>${files
    .map(file => `<a href="${file}">${file}</a><br/>`)
    .join('')}</body></html>`;

  res.type('html').send(html);
});

app.listen(PORT, () => {
  console.log(`Website is live at http://localhost:${PORT}`);
});
