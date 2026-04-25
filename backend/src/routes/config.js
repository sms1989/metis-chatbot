const express = require('express');

const router = express.Router();

// In-memory config store (persisted between requests, lost on restart)
// For production, replace with a database or file-based persistence.
let chatbotConfig = {
  apiKey: process.env.METISAI_API_KEY || '',
  botId: process.env.METISAI_BOT_ID || '',
  botName: process.env.BOT_NAME || 'Metis Assistant',
  welcomeMessage:
    process.env.WELCOME_MESSAGE || 'سلام! چطور می‌توانم کمکتان کنم؟',
  primaryColor: process.env.PRIMARY_COLOR || '#4F46E5',
  position: process.env.WIDGET_POSITION || 'bottom-right',
  placeholder: process.env.PLACEHOLDER || 'پیام خود را بنویسید...',
};

/**
 * Returns current chatbot config.
 * Used internally by other routes.
 */
function getConfig() {
  return chatbotConfig;
}

/**
 * GET /api/config
 * Returns public config (no API key exposed).
 */
router.get('/', (_req, res) => {
  const { apiKey, ...publicConfig } = chatbotConfig;
  res.json({
    ...publicConfig,
    hasApiKey: Boolean(apiKey),
  });
});

/**
 * GET /api/config/admin
 * Returns full config including masked API key.
 */
router.get('/admin', (_req, res) => {
  const { apiKey, ...rest } = chatbotConfig;
  res.json({
    ...rest,
    apiKey: apiKey ? `${apiKey.slice(0, 4)}${'*'.repeat(Math.max(8, apiKey.length - 4))}` : '',
    hasApiKey: Boolean(apiKey),
  });
});

/**
 * POST /api/config
 * Body: Partial<chatbotConfig>
 * Updates chatbot configuration.
 */
router.post('/', (req, res) => {
  const {
    apiKey,
    botId,
    botName,
    welcomeMessage,
    primaryColor,
    position,
    placeholder,
  } = req.body;

  if (apiKey !== undefined) {
    if (typeof apiKey !== 'string') {
      return res.status(400).json({ error: 'apiKey must be a string.' });
    }
    chatbotConfig.apiKey = apiKey.trim();
  }
  if (botId !== undefined) {
    if (typeof botId !== 'string') {
      return res.status(400).json({ error: 'botId must be a string.' });
    }
    chatbotConfig.botId = botId.trim();
  }
  if (botName !== undefined) chatbotConfig.botName = String(botName).trim();
  if (welcomeMessage !== undefined) chatbotConfig.welcomeMessage = String(welcomeMessage).trim();
  if (primaryColor !== undefined) {
    if (!/^#[0-9A-Fa-f]{3,8}$/.test(String(primaryColor))) {
      return res.status(400).json({ error: 'primaryColor must be a valid hex color.' });
    }
    chatbotConfig.primaryColor = String(primaryColor);
  }
  if (position !== undefined) {
    const validPositions = ['bottom-right', 'bottom-left'];
    if (!validPositions.includes(String(position))) {
      return res.status(400).json({ error: `position must be one of: ${validPositions.join(', ')}` });
    }
    chatbotConfig.position = String(position);
  }
  if (placeholder !== undefined) chatbotConfig.placeholder = String(placeholder).trim();

  res.json({ success: true, message: 'Configuration updated successfully.' });
});

module.exports = router;
module.exports.getConfig = getConfig;
