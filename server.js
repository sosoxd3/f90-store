// server.js - Proxy + static server for F90 Store
// Usage: set API_TOKEN as environment variable or edit fallbackToken below.
// Run: npm init -y && npm install express node-fetch@2 cors && node server.js
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Put your API token here or set environment variable API_TOKEN for production
const fallbackToken = "cfc55e4cf4bc1c63ec53ab38bf26f6efae36a4e562349e1a";
const API_TOKEN = process.env.API_TOKEN || fallbackToken;
const API_BASE = "https://api.bashastore.app";

// Allow CORS (you can restrict origin in production)
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (index.html) from current directory
app.use(express.static(path.join(__dirname)));

// Proxy GET requests: /api/client/api/products -> https://api.bashastore.app/client/api/products
app.get('/api/*', async (req, res) => {
  try {
    const targetPath = req.params[0]; // part after /api/
    const query = req.originalUrl.split('?')[1] || '';
    const url = `${API_BASE}/${targetPath}${query ? '?' + query : ''}`;
    const response = await fetch(url, {
      headers: {
        'api-token': API_TOKEN,
        'Accept': 'application/json'
      }
    });
    const text = await response.text();
    try {
      const json = JSON.parse(text);
      return res.status(response.status).json(json);
    } catch (e) {
      // Not JSON, forward raw
      return res.status(response.status).send(text);
    }
  } catch (err) {
    console.error('GET proxy error', err);
    res.status(500).json({ error: 'Proxy GET error', details: err.message });
  }
});

// Proxy POST requests (no body forwarded because bashastore reads params from query)
app.post('/api/*', async (req, res) => {
  try {
    const targetPath = req.params[0];
    const query = req.originalUrl.split('?')[1] || '';
    const url = `${API_BASE}/${targetPath}${query ? '?' + query : ''}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'api-token': API_TOKEN,
        'Accept': 'application/json'
      }
    });
    const text = await response.text();
    try {
      const json = JSON.parse(text);
      return res.status(response.status).json(json);
    } catch (e) {
      return res.status(response.status).send(text);
    }
  } catch (err) {
    console.error('POST proxy error', err);
    res.status(500).json({ error: 'Proxy POST error', details: err.message });
  }
});

// Fallback: serve index.html for any other route (SPA-friendly)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`F90 Store proxy + static server running on port ${PORT}`);
  console.log(`Make requests to http://localhost:${PORT}/ (static) and /api/... for proxied API calls`);
});
