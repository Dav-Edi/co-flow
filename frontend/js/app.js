/**
 * ════════════════════════════════════════════════════════════════════════════════
 * frontend/js/app.js
 * Клиентский JavaScript для CO:FLOW
 * ════════════════════════════════════════════════════════════════════════════════
 */

const API_BASE = 'http://localhost:3000/api';

// ════════════════════════════════════════════════════════════════════════════════
// PAGE NAVIGATION
// ════════════════════════════════════════════════════════════════════════════════

function showPage(pageName) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });

  // Hide all nav items active state
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });

  // Show selected page
  const page = document.getElementById(pageName);
  if (page) {
    page.classList.add('active');
  }

  // Update nav item active state
  event.target.classList.add('active');

  // Update page title
  const titles = {
    dashboard: 'Дашборд',
    participants: 'Участники',
    tasks: 'Задачи',
    chat: 'Чат с ИИ'
  };
  document.getElementById('pageTitle').textContent = titles[pageName] || 'Дашборд';

  // Load data
  if (pageName === 'dashboard') {
    loadDashboard();
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// MODALS
// ════════════════════════════════════════════════════════════════════════════════

function openAddParticipantModal() {
  document.getElementById('addParticipantModal').classList.add('active');
}

function closeAddParticipantModal() {
  document.getElementById('addParticipantModal').classList.remove('active');
  document.getElementById('participantEmail').value = '';
  document.getElementById('participantName').value = '';
}

// ════════════════════════════════════════════════════════════════════════════════
// PARTICIPANTS
// ════════════════════════════════════════════════════════════════════════════════

async function addParticipant() {
  const email = document.getElementById('participantEmail').value;
  const name = document.getElementById('participantName').value;

  if (!email || !name) {
    alert('Пожалуйста, заполните все поля');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/participants/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        name: name,
        role: 'Участник'
      })
    });

    const result = await response.json();

    if (result.success) {
      showToast('✅ Участник добавлен!');
      closeAddParticipantModal();
      loadDashboard();
    } else {
      showToast('❌ ' + (result.message || 'Ошибка при добавлении'));
    }
  } catch (error) {
    console.error('Error:', error);
    showToast('❌ Ошибка при добавлении участника');
  }
}

async function loadParticipants() {
  try {
    const response = await fetch(`${API_BASE}/participants`);
    const result = await response.json();

    if (result.success && result.data) {
      const container = document.getElementById('dashboardParticipants');
      container.innerHTML = '';

      result.data.forEach(participant => {
        const participantCard = document.createElement('div');
        participantCard.className = 'participant';
        participantCard.innerHTML = `
          <div class="avatar">${participant.name.charAt(0).toUpperCase()}</div>
          <div style="font-weight: 600;">${participant.name}</div>
          <div style="font-size: 12px; color: #999;">${participant.email}</div>
          <div style="font-size: 12px; color: #4a7fff; margin-top: 8px;">${participant.role || 'Участник'}</div>
        `;
        container.appendChild(participantCard);
      });
    }
  } catch (error) {
    console.error('Error loading participants:', error);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ════════════════════════════════════════════════════════════════════════════════

async function loadDashboard() {
  try {
    // Load participants
    const participantsResponse = await fetch(`${API_BASE}/participants`);
    const participantsResult = await participantsResponse.json();

    if (participantsResult.success) {
      const participants = participantsResult.data || [];
      document.getElementById('statsParticipants').textContent = participants.length;

      // Render participants
      const container = document.getElementById('dashboardParticipants');
      container.innerHTML = '';

      participants.forEach(participant => {
        const participantCard = document.createElement('div');
        participantCard.className = 'participant';
        participantCard.innerHTML = `
          <div class="avatar">${participant.name.charAt(0).toUpperCase()}</div>
          <div style="font-weight: 600;">${participant.name}</div>
          <div style="font-size: 12px; color: #999;">${participant.email}</div>
          <div style="font-size: 12px; color: #4a7fff; margin-top: 8px;">${participant.role || 'Участник'}</div>
          <div class="progress-bar" style="margin-top: 12px;">
            <div class="progress-fill" style="width: ${Math.random() * 100}%"></div>
          </div>
        `;
        container.appendChild(participantCard);
      });
    }

    // Load tasks
    const tasksResponse = await fetch(`${API_BASE}/tasks`);
    const tasksResult = await tasksResponse.json();

    if (tasksResult.success) {
      const tasks = tasksResult.data || [];
      document.getElementById('statsTasks').textContent = tasks.length;
    }

    // AI stats (mock)
    document.getElementById('statsAI').textContent = '0';

  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// CHAT
// ════════════════════════════════════════════════════════════════════════════════

async function sendChatMessage() {
  const prompt = document.getElementById('chatPrompt').value;

  if (!prompt.trim()) {
    alert('Пожалуйста, введите сообщение');
    return;
  }

  try {
    // Fetch tasks to include with the prompt
    let tasks = [];
    try {
      const tasksResponse = await fetch(`${API_BASE}/tasks`);
      const tasksResult = await tasksResponse.json();
      if (tasksResult.success && tasksResult.data) {
        tasks = tasksResult.data;
      }
    } catch (e) {
      console.error('Error fetching tasks:', e);
    }

    // Add user message to chat
    const messagesContainer = document.getElementById('chatMessages');
    const userMessage = document.createElement('div');
    userMessage.style.cssText = 'margin: 10px 0; padding: 10px; background: #e0e7ff; border-radius: 8px; max-width: 80%;';
    userMessage.textContent = '👤 Вы: ' + prompt;
    messagesContainer.appendChild(userMessage);

    // Add loading message
    const loadingMessage = document.createElement('div');
    loadingMessage.id = 'loadingAIMessage';
    loadingMessage.style.cssText = 'margin: 10px 0; padding: 10px; background: #f0f0f0; border-radius: 8px; max-width: 80%;';
    loadingMessage.textContent = '🤖 AI: Подождите, генерируется ответ...';
    messagesContainer.appendChild(loadingMessage);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Send to API with tasks
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        tasks: tasks
      })
    });

    const result = await response.json();

    // Get count of responses before sending
    const countResponse = await fetch(`${API_BASE}/ai-responses-count`);
    const countResult = await countResponse.json();
    const initialCount = countResult.data || 0;

    // Poll for new response from N8N (max 30 seconds)
    let aiResponse = null;
    let pollAttempts = 0;
    const maxAttempts = 60; // 60 * 500ms = 30 seconds

    while (!aiResponse && pollAttempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 500)); // Wait 500ms

      try {
        const latestResponse = await fetch(`${API_BASE}/ai-responses-latest`);
        const latestResult = await latestResponse.json();
        
        if (latestResult.success && latestResult.data && latestResult.data.prompt === prompt) {
          aiResponse = latestResult.data;
          break;
        }
      } catch (e) {
        console.error('Error polling for response:', e);
      }

      pollAttempts++;
    }

    // Remove loading message
    const loading = document.getElementById('loadingAIMessage');
    if (loading) {
      loading.remove();
    }

    // Add AI response
    const aiMessage = document.createElement('div');
    aiMessage.style.cssText = 'margin: 10px 0; padding: 10px; background: #f0f0f0; border-radius: 8px; max-width: 80%;';

    if (aiResponse && aiResponse.response) {
      aiMessage.textContent = '🤖 AI: ' + aiResponse.response;
    } else if (result.success) {
      aiMessage.textContent = '🤖 AI: ' + (result.data?.response || 'Получен ответ');
    } else {
      aiMessage.textContent = '❌ AI: ' + (result.message || 'Ошибка при получении ответа');
    }

    messagesContainer.appendChild(aiMessage);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Clear input
    document.getElementById('chatPrompt').value = '';

  } catch (error) {
    console.error('Error:', error);
    const messagesContainer = document.getElementById('chatMessages');
    const errorMessage = document.createElement('div');
    errorMessage.style.cssText = 'margin: 10px 0; padding: 10px; background: #ffe0e0; border-radius: 8px;';
    errorMessage.textContent = '❌ Ошибка при отправке сообщения';
    messagesContainer.appendChild(errorMessage);
  }
}

// ════════════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ════════════════════════════════════════════════════════════════════════════════

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ════════════════════════════════════════════════════════════════════════════════
// INITIALIZATION
// ════════════════════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
});
