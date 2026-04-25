const axios = require('axios');

const METISAI_API_URL =
  process.env.METISAI_API_URL || 'https://app.metisai.ir/api/v1';

// Allowed characters in a botId: alphanumeric, hyphens, underscores (no path traversal)
const BOT_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

/**
 * Create an Axios instance pre-configured for MetisAI.
 */
function createMetisClient(apiKey) {
  return axios.create({
    baseURL: METISAI_API_URL,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 30000,
  });
}

/**
 * Send a chat message to MetisAI and return the assistant reply.
 *
 * @param {object} options
 * @param {string} options.apiKey   - MetisAI API key
 * @param {string} options.botId   - MetisAI bot / assistant ID
 * @param {string} options.message - User message text
 * @param {string} [options.sessionId] - Conversation session ID
 * @returns {Promise<{reply: string, sessionId: string}>}
 */
async function sendMessage({ apiKey, botId, message, sessionId }) {
  if (!BOT_ID_RE.test(botId)) {
    throw new Error('Invalid botId format.');
  }

  const client = createMetisClient(apiKey);

  const payload = {
    message,
    ...(sessionId && { sessionId }),
  };

  const response = await client.post(`/chat/${encodeURIComponent(botId)}`, payload);
  const data = response.data;

  // MetisAI returns the assistant message in `data.response` or `data.message`
  const reply =
    data.response ||
    data.message ||
    data.content ||
    (data.choices && data.choices[0]?.message?.content) ||
    'No response received.';

  return {
    reply,
    sessionId: data.sessionId || data.session_id || sessionId,
  };
}

module.exports = { sendMessage };
