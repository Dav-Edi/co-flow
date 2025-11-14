// ════════════════════════════════════════════════════════════════════════════════
// backend/config/config.js
// Конфигурация приложения
// ════════════════════════════════════════════════════════════════════════════════

module.exports = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  N8N: {
    EMAIL_WEBHOOK: 'https://amvdejavu.app.n8n.cloud/webhook-test/get_email',
    AI_WEBHOOK: 'https://amvdejavu.app.n8n.cloud/webhook-test/get_prompt'
  },
  
  APP: {
    USE_MOCK_AI: false,
    DEBUG: true
  }
};