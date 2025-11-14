// ════════════════════════════════════════════════════════════════════════════════
// backend/services/ChatService.js
// Бизнес-логика для чата с ИИ
// ════════════════════════════════════════════════════════════════════════════════

const N8NService = require('./N8NService');

class ChatService {
  constructor(db, config) {
    this.db = db;
    this.config = config;
  }

  validatePrompt(prompt) {
    if (!prompt || typeof prompt !== 'string') {
      return { valid: false, error: 'Промт должен быть строкой' };
    }
    if (prompt.trim().length === 0) {
      return { valid: false, error: 'Промт не может быть пустым' };
    }
    if (prompt.length > 5000) {
      return { valid: false, error: 'Промт слишком длинный (максимум 5000 символов)' };
    }
    return { valid: true };
  }

  async processPrompt(prompt, tasks) {
    const validation = this.validatePrompt(prompt);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    try {
      if (this.config.APP.USE_MOCK_AI) {
        console.log('🤖 Используется мок-ответ AI (USE_MOCK_AI=true)');
        const mockResponse = {
          text: 'Анализ вашего запроса: "' + prompt.substring(0, 50) + '..."\n\nЗадач для анализа: ' + (tasks || []).length + '\n\nЭто мок-ответ для локального тестирования.'
        };
        const aiResponse = this.db.addAIResponse({ prompt, response: mockResponse.text });
        return { success: true, data: mockResponse };
      }

      console.log('🤖 Отправка промта на N8N AI webhook');
      const n8nResponse = await N8NService.sendToN8N(
        { prompt, tasks, timestamp: new Date().toISOString() },
        this.config.N8N.AI_WEBHOOK
      );

      const aiResponse = this.db.addAIResponse({ prompt, response: JSON.stringify(n8nResponse) });
      return { success: true, data: n8nResponse };
    } catch (error) {
      console.error('❌ Ошибка при обработке промта:', error.message);
      return { success: false, error: error.message };
    }
  }
}

module.exports = ChatService;