// ════════════════════════════════════════════════════════════════════════════════
// backend/services/N8NService.js
// Сервис для взаимодействия с N8N webhooks
// ════════════════════════════════════════════════════════════════════════════════

const https = require('https');
const url = require('url');

class N8NService {
  static async sendToN8N(data, webhookUrl) {
    return new Promise((resolve, reject) => {
      const parsedUrl = url.parse(webhookUrl);
      const postData = JSON.stringify(data);

      console.log(`🌐 Отправка POST запроса на N8N: ${webhookUrl}`);
      console.log(`📤 Данные: ${postData}`);

      const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || 443,
        path: parsedUrl.path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        }
      };

      const req = https.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          console.log(`📥 N8N ответил со статусом ${res.statusCode}`);
          console.log(`📥 Ответ: ${body}`);
          
          if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(body ? JSON.parse(body) : { success: true });
            } catch (e) {
              resolve({ success: true });
            }
          } else {
            reject(new Error('N8N returned ' + res.statusCode + ': ' + body));
          }
        });
      });

      req.on('error', (error) => {
        console.error('❌ Ошибка при отправке N8N:', error.message);
        reject(error);
      });
      
      req.write(postData);
      req.end();
    });
  }
}

module.exports = N8NService;