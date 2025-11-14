// ════════════════════════════════════════════════════════════════════════════════
// backend/services/ParticipantService.js
// Бизнес-логика для управления участниками
// ════════════════════════════════════════════════════════════════════════════════

const N8NService = require('./N8NService');

class ParticipantService {
  constructor(db, config) {
    this.db = db;
    this.config = config;
  }

  validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  validateParticipantData(email, name) {
    if (!email || !name) return { valid: false, error: 'Email и имя обязательны' };
    if (!this.validateEmail(email)) return { valid: false, error: 'Неверный email' };
    if (name.length < 2) return { valid: false, error: 'Имя слишком короткое' };
    return { valid: true };
  }

  async addParticipant(email, name, role) {
    const validation = this.validateParticipantData(email, name);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    if (this.db.findParticipantByEmail(email)) {
      return { success: false, error: 'Email уже существует' };
    }

    try {
      // Add participant to database first
      const participant = this.db.addParticipant({ email, name, role, progress: 0, status: 'pending' });
      
      // Send to N8N asynchronously (don't wait for response)
      console.log('📧 Отправка данных в N8N:', { email, name, role });
      N8NService.sendToN8N(
        { email, name, role, timestamp: new Date().toISOString() },
        this.config.N8N.EMAIL_WEBHOOK
      ).then(result => {
        console.log('✅ N8N ответил успешно:', result);
      }).catch(error => {
        console.error('❌ Ошибка N8N:', error.message);
      });

      return { success: true, data: participant };
    } catch (error) {
      console.error('❌ Ошибка при добавлении участника:', error.message);
      return { success: false, error: error.message };
    }
  }
}

module.exports = ParticipantService;