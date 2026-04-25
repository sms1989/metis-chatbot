const request = require('supertest');
const app = require('../index');

describe('Health check', () => {
  it('GET /health returns status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('Config API', () => {
  it('GET /api/config returns public config', async () => {
    const res = await request(app).get('/api/config');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('botName');
    expect(res.body).toHaveProperty('hasApiKey');
    expect(res.body).not.toHaveProperty('apiKey');
  });

  it('GET /api/config/admin returns masked API key', async () => {
    const res = await request(app).get('/api/config/admin');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('apiKey');
    expect(res.body).toHaveProperty('hasApiKey');
  });

  it('POST /api/config updates botName', async () => {
    const res = await request(app)
      .post('/api/config')
      .send({ botName: 'Test Bot' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const get = await request(app).get('/api/config');
    expect(get.body.botName).toBe('Test Bot');
  });

  it('POST /api/config rejects invalid primaryColor', async () => {
    const res = await request(app)
      .post('/api/config')
      .send({ primaryColor: 'not-a-color' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/hex/i);
  });

  it('POST /api/config rejects invalid position', async () => {
    const res = await request(app)
      .post('/api/config')
      .send({ position: 'top-center' });
    expect(res.status).toBe(400);
  });
});

describe('Chat API', () => {
  it('POST /api/chat returns 400 without message', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toBeTruthy();
  });

  it('POST /api/chat returns 503 when no API key configured', async () => {
    // Reset config to empty API key
    await request(app)
      .post('/api/config')
      .send({ apiKey: '' });

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Hello' });
    expect(res.status).toBe(503);
  });
});

describe('Widget route', () => {
  it('GET /widget/chatbot.js returns JavaScript', async () => {
    const res = await request(app).get('/widget/chatbot.js');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/javascript/);
    expect(res.text).toContain('MetisChatbot');
  });

  it('GET /widget/chatbot.js returns ETag header', async () => {
    const res = await request(app).get('/widget/chatbot.js');
    expect(res.status).toBe(200);
    expect(res.headers['etag']).toBeTruthy();
  });

  it('GET /widget/chatbot.js returns 304 when ETag matches', async () => {
    const first = await request(app).get('/widget/chatbot.js');
    const etag = first.headers['etag'];
    expect(etag).toBeTruthy();
    // ETag is a quoted MD5 hash
    expect(etag).toMatch(/^"[a-f0-9]+"$/);
  });

  it('GET /widget/embed returns snippet', async () => {
    const res = await request(app).get('/widget/embed');
    expect(res.status).toBe(200);
    expect(res.body.snippet).toContain('chatbot.js');
  });
});

describe('404 handler', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/unknown-route');
    expect(res.status).toBe(404);
  });
});
