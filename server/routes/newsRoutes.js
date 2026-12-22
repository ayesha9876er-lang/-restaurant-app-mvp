const express = require('express');
const router = express.Router();

// GET /api/news
// The News API key stays on the server. The app never sees it.
router.get('/', async (req, res) => {
  try {
    if (!process.env.NEWS_API_KEY) {
      return res.status(500).json({ message: 'NEWS_API_KEY is missing in .env' });
    }

   const url = 'https://newsapi.org/v2/everything?qInTitle=food%20OR%20restaurant%20OR%20chef&language=en&sortBy=publishedAt&pageSize=10';

    const response = await fetch(url, {
      headers: { 'X-Api-Key': process.env.NEWS_API_KEY }
    });
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ message: data.message || 'News API error' });
    }

    const articles = data.articles.map((a) => ({
      title: a.title,
      description: a.description,
      url: a.url,
      image: a.urlToImage,
      publishedAt: a.publishedAt,
      source: a.source.name
    }));

    res.json({ articles });
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch news', error: err.message });
  }
});

module.exports = router;