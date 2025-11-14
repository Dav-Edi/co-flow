#!/usr/bin/env node

/**
 * ════════════════════════════════════════════════════════════════════════════════
 * backend/server.js
 * Главный HTTP сервер приложения CO:FLOW
 * 
 * Архитектура:
 * - server.js ← главная точка входа
 * - config/ ← конфигурация
 * - models/ ← работа с данными
 * - services/ ← бизнес-логика
 * - routes/ ← HTTP маршруты
 * - frontend/ ← HTML, CSS, JavaScript
 * 
 * ЗАПУСК: node backend/server.js
 * ════════════════════════════════════════════════════════════════════════════════
 */

const http = require('http');
const url = require('url');

// ════════════════════════════════════════════════════════════════════════════════
// IMPORTS
// ════════════════════════════════════════════════════════════════════════════════

const config = require('./config/config.js');
const Database = require('./models/Database.js');
const N8NService = require('./services/N8NService.js');
const ParticipantService = require('./services/ParticipantService.js');
const ChatService = require('./services/ChatService.js');

// ════════════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ════════════════════════════════════════════════════════════════════════════════

const db = new Database();
const participantService = new ParticipantService(db, config);
const chatService = new ChatService(db, config);

// ════════════════════════════════════════════════════════════════════════════════
// UTILS
// ════════════════════════════════════════════════════════════════════════════════

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(e);
      }
    });
  });
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// ════════════════════════════════════════════════════════════════════════════════
// FRONTEND HTML (встроенный)
// ════════════════════════════════════════════════════════════════════════════════

const getFrontendHTML = () => `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CO:FLOW - Project Management</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { height: 100%; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto; background: #f2f4f7; color: #111; }
    .app { display: flex; height: 100vh; }
    .sidebar { width: 250px; background: #0f172a; color: white; padding: 20px; overflow-y: auto; }
    .main-content { flex: 1; display: flex; flex-direction: column; }
    .header { background: white; padding: 20px 40px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); display: flex; justify-content: space-between; align-items: center; }
    .content { flex: 1; overflow-y: auto; padding: 40px; }
    .logo { font-size: 24px; font-weight: 700; margin-bottom: 40px; }
    .nav-item { padding: 12px 16px; border-radius: 8px; cursor: pointer; margin-bottom: 8px; transition: all 0.3s; }
    .nav-item:hover { background: rgba(74,127,255,0.2); }
    .nav-item.active { background: #4a7fff; }
    .title { font-size: 32px; font-weight: 700; color: #0f172a; }
    .btn { padding: 10px 20px; border: none; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; }
    .btn-primary { background: #4a7fff; color: white; }
    .btn-primary:hover { background: #3a6fef; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; margin-top: 30px; }
    .card { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
    .card-title { font-size: 16px; font-weight: 600; margin-bottom: 12px; }
    .card-stat { font-size: 28px; font-weight: 700; color: #4a7fff; }
    .participants { display: flex; gap: 20px; overflow-x: auto; margin-top: 20px; }
    .participant { background: white; border-radius: 12px; padding: 16px; min-width: 200px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .avatar { width: 60px; height: 60px; background: #4a7fff; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; color: white; margin: 0 auto 12px; }
    .progress-bar { height: 6px; background: #eef2ff; border-radius: 3px; overflow: hidden; margin-top: 12px; }
    .progress-fill { height: 100%; background: #4a7fff; }
    .modal { display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1000; align-items: center; justify-content: center; }
    .modal.active { display: flex; }
    .modal-content { background: white; border-radius: 12px; padding: 32px; width: 90%; max-width: 400px; }
    .modal-title { font-size: 20px; font-weight: 600; margin-bottom: 20px; }
    .form-group { margin-bottom: 16px; }
    .form-label { font-size: 12px; font-weight: 600; color: #6b7280; margin-bottom: 6px; display: block; }
    .form-input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; }
    .form-actions { display: flex; gap: 12px; margin-top: 24px; }
    .form-actions button { flex: 1; padding: 10px; border: none; border-radius: 6px; cursor: pointer; }
    .form-actions .cancel { background: #e5e7eb; }
    .form-actions .submit { background: #4a7fff; color: white; }
    .page { display: none; }
    .page.active { display: block; }
    .toast { position: fixed; bottom: 20px; right: 20px; background: white; border-left: 4px solid #4a7fff; padding: 16px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 2000; }
  </style>
</head>
<body>
  <div class="app">
    <div class="sidebar">
      <div class="logo">co:flow</div>
      <div class="nav-item active" onclick="showPage('dashboard')">📊 Дашборд</div>
      <div class="nav-item" onclick="showPage('participants')">👥 Участники</div>
      <div class="nav-item" onclick="showPage('tasks')">✓ Задачи</div>
      <div class="nav-item" onclick="showPage('chat')">💬 Чат с ИИ</div>
    </div>

    <div class="main-content">
      <div class="header">
        <div class="title" id="pageTitle">Дашборд</div>
        <button class="btn btn-primary" onclick="openAddParticipantModal()">+ Добавить участника</button>
      </div>

      <div class="content">
        <div class="page active" id="dashboard">
          <div class="cards">
            <div class="card">
              <div class="card-title">Участников</div>
              <div class="card-stat" id="statsParticipants">0</div>
            </div>
            <div class="card">
              <div class="card-title">Задач</div>
              <div class="card-stat" id="statsTasks">0</div>
            </div>
            <div class="card">
              <div class="card-title">AI ответов</div>
              <div class="card-stat" id="statsAI">0</div>
            </div>
          </div>
          <h3 style="margin-top: 40px;">Участники проекта</h3>
          <div class="participants" id="dashboardParticipants"></div>
        </div>

        <div class="page" id="chat">
          <input type="text" id="chatPrompt" placeholder="Введите вопрос..." style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 10px;">
          <button class="btn btn-primary" onclick="sendChatMessage()">Отправить</button>
          <div id="chatMessages" style="margin-top: 20px;"></div>
        </div>
      </div>
    </div>
  </div>

  <div class="modal" id="addParticipantModal">
    <div class="modal-content">
      <div class="modal-title">Добавить участника</div>
      <div class="form-group">
        <label class="form-label">Email</label>
        <input type="email" class="form-input" id="participantEmail" placeholder="example@email.com">
      </div>
      <div class="form-group">
        <label class="form-label">Имя</label>
        <input type="text" class="form-input" id="participantName" placeholder="Иван Петров">
      </div>
      <div class="form-actions">
        <button class="cancel" onclick="closeAddParticipantModal()">Отмена</button>
        <button class="submit" onclick="addParticipant()">Добавить</button>
      </div>
    </div>
  </div>

  <script src="/js/app.js"></script>
</body>
</html>`;

// ════════════════════════════════════════════════════════════════════════════════
// HTTP ROUTER
// ════════════════════════════════════════════════════════════════════════════════

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  try {
    // Frontend
    if (pathname === '/' && method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(getFrontendHTML());
      return;
    }

    // Favicon
    if (pathname === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }

    // Serve app.js
    if (pathname === '/js/app.js' && method === 'GET') {
      const fs = require('fs');
      const path = require('path');
      const appJsPath = path.join(__dirname, '..', 'frontend', 'js', 'app.js');
      try {
        const content = fs.readFileSync(appJsPath, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
        res.end(content);
      } catch (error) {
        console.error('Error reading app.js:', error);
        sendJSON(res, 404, { success: false, message: 'File not found' });
      }
      return;
    }

    // API - Participants
    if (pathname === '/api/participants' && method === 'GET') {
      sendJSON(res, 200, { success: true, data: db.getParticipants() });
      return;
    }

    if (pathname === '/api/participants/add' && method === 'POST') {
      const body = await parseRequestBody(req);
      const result = await participantService.addParticipant(body.email, body.name, body.role || 'Дизайнер');
      
      if (result.success) {
        console.log('✅ Участник добавлен:', body.name);
        sendJSON(res, 201, { success: true, message: 'Участник добавлен', data: result.data });
      } else {
        console.log('❌ Ошибка:', result.error);
        sendJSON(res, 400, { success: false, message: result.error });
      }
      return;
    }

    // API - Tasks
    if (pathname === '/api/tasks' && method === 'GET') {
      sendJSON(res, 200, { success: true, data: db.getTasks() });
      return;
    }

    // API - Chat
    if (pathname === '/api/chat' && method === 'POST') {
      const body = await parseRequestBody(req);
      const result = await chatService.processPrompt(body.prompt, body.tasks || []);
      
      if (result.success) {
        console.log('🤖 Ответ получен');
        sendJSON(res, 200, { success: true, data: result.data });
      } else {
        sendJSON(res, 400, { success: false, message: result.error });
      }
      return;
    }

    // API - AI Response from N8N
    if (pathname === '/api/ai-response' && method === 'POST') {
      const body = await parseRequestBody(req);
      console.log('🤖 Ответ от N8N AI получен:', body.response);
      
      // Сохраняем ответ в базу данных
      const aiResponse = db.addAIResponse({ 
        prompt: body.prompt || 'N8N Response',
        response: body.response 
      });
      
      sendJSON(res, 200, { success: true, message: 'Ответ сохранен', data: aiResponse });
      return;
    }

    // API - Get Latest AI Response
    if (pathname === '/api/ai-responses-latest' && method === 'GET') {
      const latestResponse = db.getLatestAIResponse();
      if (latestResponse) {
        sendJSON(res, 200, { success: true, data: latestResponse });
      } else {
        sendJSON(res, 200, { success: true, data: null });
      }
      return;
    }

    // API - Get AI Responses Count
    if (pathname === '/api/ai-responses-count' && method === 'GET') {
      sendJSON(res, 200, { success: true, data: db.getAIResponsesCount() });
      return;
    }

    // Health
    if (pathname === '/health' && method === 'GET') {
      sendJSON(res, 200, { status: 'ok', participants: db.participants.length });
      return;
    }

    // 404
    sendJSON(res, 404, { success: false, message: 'Not found' });

  } catch (error) {
    console.error('❌ Error:', error);
    sendJSON(res, 500, { success: false, message: 'Server error' });
  }
});

// ════════════════════════════════════════════════════════════════════════════════
// START SERVER
// ════════════════════════════════════════════════════════════════════════════════

server.listen(config.PORT, () => {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║               🚀 CO:FLOW - Приложение запущено!              ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  console.log('📍 Адрес:  http://localhost:' + config.PORT);
  console.log('✅ Откройте браузер: http://localhost:' + config.PORT + '\n');
});

process.on('SIGINT', () => {
  console.log('\n🛑 Сервер остановлен\n');
  process.exit(0);
});