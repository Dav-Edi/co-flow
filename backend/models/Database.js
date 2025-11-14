// ════════════════════════════════════════════════════════════════════════════════
// backend/models/Database.js
// Класс для работы с данными в памяти
// ════════════════════════════════════════════════════════════════════════════════

class Database {
  constructor() {
    this.participants = [
      { id: 1, name: "Ченцов Никита", email: "nikita@example.com", role: "Дизайнер", progress: 80, status: "active", createdAt: new Date().toISOString() }
    ];
    
    this.tasks = [
      { id: 1, title: "Разработка логотипа", description: "Создать логотип", completed: false },
      { id: 2, title: "Дизайн интерфейса", description: "Переработать макет", completed: false },
      { id: 3, title: "UI элементы", description: "Спроектировать карточки", completed: false },
      { id: 4, title: "Уведомления", description: "Оформить систему", completed: false }
    ];
    
    this.aiResponses = [];
  }

  // Participants
  getParticipants() { return this.participants; }
  
  addParticipant(data) {
    const id = Math.max(...this.participants.map(p => p.id), 0) + 1;
    const participant = { id, ...data, createdAt: new Date().toISOString() };
    this.participants.push(participant);
    return participant;
  }
  
  findParticipantByEmail(email) {
    return this.participants.find(p => p.email === email);
  }

  // Tasks
  getTasks() { return this.tasks; }
  
  addTask(data) {
    const id = Math.max(...this.tasks.map(t => t.id), 0) + 1;
    const task = { id, ...data };
    this.tasks.push(task);
    return task;
  }

  // AI Responses
  getAIResponses() { return this.aiResponses; }
  
  addAIResponse(data) {
    const response = { id: Math.random().toString(36).substr(7), ...data, timestamp: new Date().toISOString() };
    this.aiResponses.push(response);
    return response;
  }

  getLatestAIResponse() {
    return this.aiResponses.length > 0 ? this.aiResponses[this.aiResponses.length - 1] : null;
  }

  getAIResponsesCount() {
    return this.aiResponses.length;
  }
}

module.exports = Database;