const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { sendMessage } = require('../services/metisai');
const { getConfig } = require('./config');

const router = express.Router();

/**
 * POST /api/chat
 * Body: { message: string, sessionId?: string }
 * Returns: { reply: string, sessionId: string }
 */
router.post('/', async (req, res) => {
  const { message, sessionId } = req.body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'message is required.' });
  }

  const config = getConfig();

  if (!config.apiKey) {
    return res.status(503).json({
      error: 'Chatbot is not configured yet. Please set the API key in admin panel.',
    });
  }

  if (!config.botId) {
    return res.status(503).json({
      error: 'Chatbot is not configured yet. Please set the Bot ID in admin panel.',
    });
  }

  const currentSessionId = sessionId || uuidv4();

  try {
    const result = await sendMessage({
      apiKey: config.apiKey,
      botId: config.botId,
      message: message.trim(),
      sessionId: currentSessionId,
    });

    return res.json({
      reply: result.reply,
      sessionId: result.sessionId || currentSessionId,
    });
  } catch (err) {
    console.error('MetisAI error:', err?.response?.data || err.message);
    const status = err?.response?.status;
    if (status === 401) {
      return res.status(401).json({ error: 'Invalid API key. Please check your configuration.' });
    }
    if (status === 404) {
      return res.status(404).json({ error: 'Bot not found. Please check your Bot ID.' });
    }
    if (status === 429) {
      return res.status(429).json({ error: 'Rate limit exceeded. Please try again later.' });
    }
    return res.status(500).json({ error: 'Failed to get response from MetisAI.' });
  }
});

module.exports = router;
