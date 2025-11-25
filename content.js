// Content Script - 极简 macOS 风格
// 右侧边栏布局，支持上下文和多会话管理

let chatContainer = null;
let shadowRoot = null;
let floatingButton = null;
let conversationHistory = []; // 当前会话的对话历史
let isLoading = false;
let isSidebarOpen = false;
let selectedContext = '';

// 会话管理
let sessions = [];
let currentSessionId = null;
const STORAGE_KEY = 'chat_agent_sessions';

// 初始化
function init() {
  document.addEventListener('mouseup', handleTextSelection);
  createChatContainer();
  
  // 监听快捷键
  document.addEventListener('keydown', (e) => {
    // Cmd+Shift+L / Ctrl+Shift+L - 打开/关闭侧边栏
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'L') {
      e.preventDefault();
      toggleSidebar();
    }
    
    // Cmd+N / Ctrl+N - 新建会话（仅在侧边栏打开时）
    if ((e.metaKey || e.ctrlKey) && e.key === 'n' && isSidebarOpen) {
      e.preventDefault();
      createNewSession();
    }
  });
  
  // 加载会话
  loadSessions();
}

// 处理文本选择
function handleTextSelection(e) {
  const selectedText = window.getSelection().toString().trim();
  
  if (selectedText.length > 0) {
    selectedContext = selectedText;
    showFloatingButton(e.pageX, e.pageY, selectedText);
  } else {
    hideFloatingButton();
  }
}

// 显示悬浮按钮（极简风格）
function showFloatingButton(x, y, text) {
  if (!floatingButton) {
    createFloatingButton();
  }
  
  floatingButton.style.left = `${x + 10}px`;
  floatingButton.style.top = `${y + 10}px`;
  floatingButton.style.display = 'flex';
  
  floatingButton.onclick = () => {
    openChatPanel(text);
    hideFloatingButton();
  };
}

// 隐藏悬浮按钮
function hideFloatingButton() {
  if (floatingButton) {
    floatingButton.style.display = 'none';
  }
}

// 创建悬浮按钮（极简风格）
function createFloatingButton() {
  floatingButton = document.createElement('div');
  floatingButton.id = 'chat-agent-floating-btn';
  floatingButton.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
    <span>Ask AI</span>
  `;
  document.body.appendChild(floatingButton);
}

// 创建聊天容器（右侧边栏）
function createChatContainer() {
  chatContainer = document.createElement('div');
  chatContainer.id = 'chat-agent-container';
  
  // 创建 Shadow DOM
  shadowRoot = chatContainer.attachShadow({ mode: 'open' });
  
  // 注入样式
  const style = document.createElement('style');
  style.textContent = getChatStyles();
  shadowRoot.appendChild(style);
  
  // 创建侧边栏
  const sidebar = document.createElement('div');
  sidebar.className = 'chat-sidebar';
  sidebar.innerHTML = `
    <div class="sidebar-header">
      <div class="session-info">
        <button class="session-menu-btn" id="session-menu-btn" title="会话管理">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1"></rect>
            <rect x="14" y="3" width="7" height="7" rx="1"></rect>
            <rect x="14" y="14" width="7" height="7" rx="1"></rect>
            <rect x="3" y="14" width="7" height="7" rx="1"></rect>
          </svg>
        </button>
        <span class="session-title" id="session-title">新对话</span>
        <button class="icon-btn new-session-btn" id="new-session-btn" title="新建会话 (⌘N)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </div>
      <div class="header-actions">
        <button class="icon-btn clear-btn" title="清除当前对话">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
        <button class="icon-btn close-btn" title="关闭 (Esc)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
    
    <!-- 会话列表面板 -->
    <div class="session-panel" id="session-panel" style="display: none;">
      <div class="session-panel-header">
        <span>所有会话</span>
        <button class="icon-btn" id="close-session-panel">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="session-list" id="session-list">
        <!-- 会话列表将动态生成 -->
      </div>
    </div>
    
    <div class="context-banner" id="context-banner" style="display: none;">
      <div class="context-content">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
        </svg>
        <span id="context-text"></span>
      </div>
      <button class="icon-btn remove-context-btn" title="移除上下文">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
    
    <div class="chat-messages" id="chat-messages">
      <div class="empty-state">
        <div class="empty-icon">💬</div>
        <div class="empty-title">开始对话</div>
        <div class="empty-hint">选择网页文字或直接输入问题</div>
        <div class="empty-shortcut">快捷键: ⌘⇧L</div>
      </div>
    </div>
    
    <div class="chat-input-container">
      <textarea 
        class="chat-input" 
        placeholder="输入消息... (⇧↩ 换行)" 
        rows="1"
      ></textarea>
      <button class="send-btn" title="发送 (↩)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="22" y1="2" x2="11" y2="13"></line>
          <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
        </svg>
      </button>
    </div>
  `;
  
  shadowRoot.appendChild(sidebar);
  document.body.appendChild(chatContainer);
  
  // 绑定事件
  bindChatEvents();
}

// 绑定事件
function bindChatEvents() {
  const closeBtn = shadowRoot.querySelector('.close-btn');
  const clearBtn = shadowRoot.querySelector('.clear-btn');
  const sendBtn = shadowRoot.querySelector('.send-btn');
  const input = shadowRoot.querySelector('.chat-input');
  const removeContextBtn = shadowRoot.querySelector('.remove-context-btn');
  const newSessionBtn = shadowRoot.querySelector('#new-session-btn');
  const sessionMenuBtn = shadowRoot.querySelector('#session-menu-btn');
  const closeSessionPanel = shadowRoot.querySelector('#close-session-panel');
  
  closeBtn.addEventListener('click', closeSidebar);
  clearBtn.addEventListener('click', clearCurrentSession);
  sendBtn.addEventListener('click', () => sendMessage());
  removeContextBtn.addEventListener('click', removeContext);
  newSessionBtn.addEventListener('click', createNewSession);
  sessionMenuBtn.addEventListener('click', toggleSessionPanel);
  closeSessionPanel.addEventListener('click', toggleSessionPanel);
  
  // 键盘事件
  input.addEventListener('keydown', (e) => {
    // Enter 发送，Shift+Enter 换行
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
    // Esc 关闭
    if (e.key === 'Escape') {
      closeSidebar();
    }
  });
  
  // 自动调整输入框高度
  input.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 120) + 'px';
  });
  
  // 阻止侧边栏内部点击事件冒泡
  const sidebar = shadowRoot.querySelector('.chat-sidebar');
  sidebar.addEventListener('click', (e) => {
    e.stopPropagation();
  });
  
  // 点击遮罩关闭（只在点击背景遮罩时关闭）
  chatContainer.addEventListener('click', (e) => {
    if (e.target === chatContainer) {
      closeSidebar();
    }
  });
}

// 切换侧边栏
function toggleSidebar() {
  if (isSidebarOpen) {
    closeSidebar();
  } else {
    // 获取当前选中的文本
    const selectedText = window.getSelection().toString().trim();
    openChatPanel(selectedText);
  }
}

// 打开侧边栏
function openChatPanel(selectedText = '') {
  chatContainer.classList.add('show');
  isSidebarOpen = true;
  
  // 禁止页面滚动，但保持位置
  const scrollY = window.scrollY;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${scrollY}px`;
  document.body.style.width = '100%';
  
  const input = shadowRoot.querySelector('.chat-input');
  
  if (selectedText) {
    selectedContext = selectedText;
    showContextBanner(selectedText);
    input.value = '';
  }
  
  // 聚焦输入框
  setTimeout(() => {
    input.focus();
  }, 100);
  
  // 隐藏空状态
  const emptyState = shadowRoot.querySelector('.empty-state');
  if (conversationHistory.length > 0 && emptyState) {
    emptyState.style.display = 'none';
  }
}

// 关闭侧边栏
function closeSidebar() {
  chatContainer.classList.remove('show');
  isSidebarOpen = false;
  
  // 恢复页面滚动
  const scrollY = document.body.style.top;
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.width = '';
  window.scrollTo(0, parseInt(scrollY || '0') * -1);
}

// 显示上下文横幅
function showContextBanner(text) {
  const banner = shadowRoot.querySelector('#context-banner');
  const contextText = shadowRoot.querySelector('#context-text');
  
  const preview = text.length > 60 ? text.substring(0, 60) + '...' : text;
  contextText.textContent = preview;
  banner.style.display = 'flex';
}

// 移除上下文
function removeContext() {
  selectedContext = '';
  const banner = shadowRoot.querySelector('#context-banner');
  banner.style.display = 'none';
}

// 清除当前会话对话
function clearCurrentSession() {
  if (!confirm('确定要清除当前对话吗？')) return;
  
  conversationHistory = [];
  selectedContext = '';
  
  const messagesContainer = shadowRoot.querySelector('#chat-messages');
  messagesContainer.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">💬</div>
      <div class="empty-title">开始对话</div>
      <div class="empty-hint">选择网页文字或直接输入问题</div>
      <div class="empty-shortcut">快捷键: ⌘⇧L</div>
    </div>
  `;
  
  removeContext();
  
  // 更新当前会话
  if (currentSessionId) {
    const session = sessions.find(s => s.id === currentSessionId);
    if (session) {
      session.messages = [];
      session.updatedAt = Date.now();
      saveSessions();
    }
  }
}

// ========== 会话管理函数 ==========

// 生成会话 ID
function generateSessionId() {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// 生成会话标题
function generateSessionTitle(messages) {
  if (messages.length === 0) return '新对话';
  
  const firstUserMsg = messages.find(m => m.role === 'user');
  if (firstUserMsg) {
    const title = firstUserMsg.content.substring(0, 20);
    return title + (firstUserMsg.content.length > 20 ? '...' : '');
  }
  
  return '新对话';
}

// 加载会话
async function loadSessions() {
  try {
    const result = await chrome.storage.local.get(STORAGE_KEY);
    if (result[STORAGE_KEY]) {
      sessions = result[STORAGE_KEY];
    }
    
    // 如果没有会话，创建一个
    if (sessions.length === 0) {
      createNewSession();
    } else {
      // 加载最后使用的会话
      const lastSession = sessions[sessions.length - 1];
      switchToSession(lastSession.id);
    }
  } catch (error) {
    console.error('加载会话失败:', error);
    createNewSession();
  }
}

// 保存会话
async function saveSessions() {
  try {
    await chrome.storage.local.set({ [STORAGE_KEY]: sessions });
  } catch (error) {
    console.error('保存会话失败:', error);
  }
}

// 创建新会话
function createNewSession() {
  const newSession = {
    id: generateSessionId(),
    title: '新对话',
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  
  sessions.push(newSession);
  switchToSession(newSession.id);
  saveSessions();
  renderSessionList();
}

// 切换会话
function switchToSession(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;
  
  // 保存当前会话
  if (currentSessionId) {
    const currentSession = sessions.find(s => s.id === currentSessionId);
    if (currentSession) {
      currentSession.messages = conversationHistory;
      currentSession.updatedAt = Date.now();
    }
  }
  
  // 切换到新会话
  currentSessionId = session.id;
  conversationHistory = [...session.messages];
  
  // 更新 UI
  updateSessionTitle(session.title);
  renderMessages();
  saveSessions();
  
  // 关闭会话面板
  const panel = shadowRoot.querySelector('#session-panel');
  if (panel) panel.style.display = 'none';
}

// 删除会话
function deleteSession(sessionId) {
  if (sessions.length === 1) {
    alert('至少需要保留一个会话');
    return;
  }
  
  if (!confirm('确定要删除这个会话吗？')) return;
  
  const index = sessions.findIndex(s => s.id === sessionId);
  if (index === -1) return;
  
  sessions.splice(index, 1);
  
  // 如果删除的是当前会话，切换到另一个
  if (sessionId === currentSessionId) {
    const newSession = sessions[Math.max(0, index - 1)];
    switchToSession(newSession.id);
  }
  
  saveSessions();
  renderSessionList();
}

// 重命名会话
function renameSession(sessionId, newTitle) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;
  
  session.title = newTitle || '新对话';
  session.updatedAt = Date.now();
  
  if (sessionId === currentSessionId) {
    updateSessionTitle(session.title);
  }
  
  saveSessions();
  renderSessionList();
}

// 更新会话标题
function updateSessionTitle(title) {
  const titleEl = shadowRoot.querySelector('#session-title');
  if (titleEl) {
    titleEl.textContent = title;
  }
}

// 切换会话面板
function toggleSessionPanel() {
  const panel = shadowRoot.querySelector('#session-panel');
  if (!panel) return;
  
  if (panel.style.display === 'none') {
    renderSessionList();
    panel.style.display = 'block';
  } else {
    panel.style.display = 'none';
  }
}

// 渲染会话列表
function renderSessionList() {
  const listEl = shadowRoot.querySelector('#session-list');
  if (!listEl) return;
  
  listEl.innerHTML = sessions.map(session => {
    const isActive = session.id === currentSessionId;
    const date = new Date(session.updatedAt).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    return `
      <div class="session-item ${isActive ? 'active' : ''}" data-id="${session.id}">
        <div class="session-item-content">
          <div class="session-item-title">${escapeHtml(session.title)}</div>
          <div class="session-item-meta">
            <span>${session.messages.length} 条消息</span>
            <span>·</span>
            <span>${date}</span>
          </div>
        </div>
        <div class="session-item-actions">
          <button class="icon-btn rename-session-btn" title="重命名" data-id="${session.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="icon-btn delete-session-btn" title="删除" data-id="${session.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </div>
    `;
  }).join('');
  
  // 绑定事件
  listEl.querySelectorAll('.session-item').forEach(item => {
    const sessionId = item.dataset.id;
    
    item.addEventListener('click', (e) => {
      if (e.target.closest('.session-item-actions')) return;
      switchToSession(sessionId);
    });
  });
  
  listEl.querySelectorAll('.rename-session-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sessionId = btn.dataset.id;
      const session = sessions.find(s => s.id === sessionId);
      if (session) {
        const newTitle = prompt('输入新标题:', session.title);
        if (newTitle && newTitle.trim()) {
          renameSession(sessionId, newTitle.trim());
        }
      }
    });
  });
  
  listEl.querySelectorAll('.delete-session-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteSession(btn.dataset.id);
    });
  });
}

// 渲染消息列表
function renderMessages() {
  const messagesContainer = shadowRoot.querySelector('#chat-messages');
  messagesContainer.innerHTML = '';
  
  if (conversationHistory.length === 0) {
    messagesContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">💬</div>
        <div class="empty-title">开始对话</div>
        <div class="empty-hint">选择网页文字或直接输入问题</div>
        <div class="empty-shortcut">快捷键: ⌘⇧L</div>
      </div>
    `;
  } else {
    conversationHistory.forEach(msg => {
      if (msg.role === 'user') {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.textContent = msg.content;
        
        messageDiv.appendChild(contentDiv);
        messagesContainer.appendChild(messageDiv);
      } else if (msg.role === 'assistant') {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message assistant-message';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = renderMarkdown(msg.content);
        
        messageDiv.appendChild(contentDiv);
        messagesContainer.appendChild(messageDiv);
      }
    });
  }
  
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// 发送消息
async function sendMessage() {
  if (isLoading) return;
  
  const input = shadowRoot.querySelector('.chat-input');
  const message = input.value.trim();
  
  if (!message) return;
  
  // 隐藏空状态
  const emptyState = shadowRoot.querySelector('.empty-state');
  if (emptyState) {
    emptyState.style.display = 'none';
  }
  
  // 构建完整消息（包含上下文）
  let fullMessage = message;
  if (selectedContext) {
    fullMessage = `关于这段内容：\n「${selectedContext}」\n\n${message}`;
  }
  
  // 添加用户消息
  addMessage('user', message, selectedContext);
  
  // 清空输入
  input.value = '';
  input.style.height = 'auto';
  
  // 移除上下文横幅
  removeContext();
  
  // 添加到历史
  conversationHistory.push({ role: 'user', content: fullMessage });
  
  // 显示加载
  isLoading = true;
  const loadingId = addMessage('assistant', '');
  showLoadingAnimation(loadingId);
  
  try {
    const config = await getConfig();
    
    const response = await chrome.runtime.sendMessage({
      action: 'chat',
      messages: conversationHistory,
      config: config
    });
    
    if (response.success) {
      conversationHistory.push({ role: 'assistant', content: response.data.content });
      updateMessage(loadingId, response.data.content);
      
      // 保存到当前会话
      if (currentSessionId) {
        const session = sessions.find(s => s.id === currentSessionId);
        if (session) {
          session.messages = conversationHistory;
          session.updatedAt = Date.now();
          
          // 自动更新标题（仅首次对话）
          if (session.title === '新对话' && conversationHistory.length >= 2) {
            session.title = generateSessionTitle(conversationHistory);
            updateSessionTitle(session.title);
          }
          
          saveSessions();
        }
      }
    } else {
      updateMessage(loadingId, `错误: ${response.error}`, true);
    }
  } catch (error) {
    updateMessage(loadingId, `请求失败: ${error.message}`, true);
  } finally {
    isLoading = false;
  }
}

// 添加消息
function addMessage(role, content, context = '') {
  const messagesContainer = shadowRoot.querySelector('#chat-messages');
  const messageDiv = document.createElement('div');
  const messageId = `msg-${Date.now()}`;
  
  messageDiv.id = messageId;
  messageDiv.className = `message ${role}-message`;
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  
  if (role === 'user') {
    if (context) {
      const contextDiv = document.createElement('div');
      contextDiv.className = 'message-context';
      contextDiv.textContent = `「${context}」`;
      contentDiv.appendChild(contextDiv);
    }
    
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.textContent = content;
    contentDiv.appendChild(textDiv);
  } else {
    contentDiv.innerHTML = renderMarkdown(content);
  }
  
  messageDiv.appendChild(contentDiv);
  messagesContainer.appendChild(messageDiv);
  
  // 滚动到底部
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  
  return messageId;
}

// 更新消息
function updateMessage(messageId, content, isError = false) {
  const messageDiv = shadowRoot.querySelector(`#${messageId}`);
  if (messageDiv) {
    const contentDiv = messageDiv.querySelector('.message-content');
    contentDiv.innerHTML = renderMarkdown(content);
    if (isError) {
      contentDiv.style.color = '#ef4444';
    }
  }
}

// 显示加载动画
function showLoadingAnimation(messageId) {
  const messageDiv = shadowRoot.querySelector(`#${messageId}`);
  if (messageDiv) {
    const contentDiv = messageDiv.querySelector('.message-content');
    contentDiv.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
  }
}

// Markdown 渲染
function renderMarkdown(text) {
  if (!text) return '';
  
  let html = text;
  
  // 代码块
  html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
    return `<pre><code class="language-${lang || 'plaintext'}">${escapeHtml(code.trim())}</code></pre>`;
  });
  
  // 行内代码
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // 粗体
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  
  // 斜体
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  
  // 链接
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
  
  // 标题
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  
  // 列表
  html = html.replace(/^\* (.+)$/gm, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  
  // 换行
  html = html.replace(/\n/g, '<br>');
  
  return html;
}

// HTML 转义
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 获取配置
async function getConfig() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(null, (result) => {
      // 返回所有配置，让 background script 根据 provider 选择使用哪些
      resolve(result);
    });
  });
}

// 极简 macOS 风格样式
function getChatStyles() {
  return `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
    }
    
    :host {
      all: initial;
    }
    
    .chat-sidebar {
      position: fixed;
      right: 0;
      top: 0;
      width: 420px;
      height: 100vh;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      box-shadow: -2px 0 20px rgba(0, 0, 0, 0.08);
      z-index: 999999;
      pointer-events: auto;
    }
    
    /* 头部 */
    .sidebar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 0.5px solid #e5e5e5;
      background: #fafafa;
    }
    
    .session-info {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-width: 0;
    }
    
    .session-menu-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #86868b;
      transition: all 0.2s;
      flex-shrink: 0;
    }
    
    .session-menu-btn:hover {
      background: #e5e5e5;
      color: #1d1d1f;
    }
    
    .session-title {
      font-size: 14px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.01em;
      flex: 1;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .new-session-btn {
      width: 28px !important;
      height: 28px !important;
    }
    
    .header-actions {
      display: flex;
      gap: 6px;
    }
    
    .icon-btn {
      width: 28px;
      height: 28px;
      border: none;
      background: transparent;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #86868b;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .icon-btn:hover {
      background: #e5e5e5;
      color: #1d1d1f;
    }
    
    .icon-btn:active {
      transform: scale(0.95);
    }
    
    /* 上下文横幅 */
    .context-banner {
      padding: 10px 16px;
      background: #f5f5f7;
      border-bottom: 0.5px solid #e5e5e5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    
    .context-content {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-width: 0;
      color: #6e6e73;
      font-size: 12px;
    }
    
    .context-content svg {
      flex-shrink: 0;
      color: #86868b;
    }
    
    .context-content span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .remove-context-btn {
      width: 20px !important;
      height: 20px !important;
      flex-shrink: 0;
    }
    
    /* 消息区域 */
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      background: #ffffff;
    }
    
    .chat-messages::-webkit-scrollbar {
      width: 8px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
      background: transparent;
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
      background: #d1d1d6;
      border-radius: 4px;
    }
    
    .chat-messages::-webkit-scrollbar-thumb:hover {
      background: #c7c7cc;
    }
    
    /* 空状态 */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: #86868b;
      text-align: center;
    }
    
    .empty-icon {
      font-size: 48px;
      margin-bottom: 16px;
      opacity: 0.5;
    }
    
    .empty-title {
      font-size: 17px;
      font-weight: 600;
      color: #1d1d1f;
      margin-bottom: 8px;
    }
    
    .empty-hint {
      font-size: 13px;
      color: #86868b;
      margin-bottom: 16px;
    }
    
    .empty-shortcut {
      font-size: 11px;
      color: #c7c7cc;
      background: #f5f5f7;
      padding: 4px 10px;
      border-radius: 4px;
      font-family: 'SF Mono', Monaco, monospace;
    }
    
    /* 消息 */
    .message {
      margin-bottom: 16px;
      animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .message-content {
      padding: 12px 16px;
      border-radius: 12px;
      font-size: 14px;
      line-height: 1.6;
      word-wrap: break-word;
    }
    
    .user-message .message-content {
      background: #007aff;
      color: white;
      margin-left: auto;
      max-width: 85%;
    }
    
    .assistant-message .message-content {
      background: #f5f5f7;
      color: #1d1d1f;
      max-width: 100%;
    }
    
    .message-context {
      background: rgba(255, 255, 255, 0.15);
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 12px;
      margin-bottom: 8px;
      font-style: italic;
      opacity: 0.9;
      border-left: 2px solid rgba(255, 255, 255, 0.3);
    }
    
    .message-text {
      font-size: 14px;
    }
    
    /* Markdown 样式 */
    .message-content code {
      background: rgba(0, 0, 0, 0.06);
      padding: 2px 6px;
      border-radius: 4px;
      font-family: 'SF Mono', Monaco, Menlo, monospace;
      font-size: 0.9em;
    }
    
    .user-message code {
      background: rgba(255, 255, 255, 0.2);
    }
    
    .message-content pre {
      background: #1d1d1f;
      color: #f5f5f7;
      padding: 12px;
      border-radius: 8px;
      overflow-x: auto;
      margin: 8px 0;
      font-size: 13px;
    }
    
    .message-content pre code {
      background: none;
      padding: 0;
      color: inherit;
    }
    
    .message-content h1, 
    .message-content h2, 
    .message-content h3 {
      margin: 12px 0 8px 0;
      font-weight: 600;
      color: #1d1d1f;
    }
    
    .message-content h1 { font-size: 1.4em; }
    .message-content h2 { font-size: 1.2em; }
    .message-content h3 { font-size: 1.05em; }
    
    .message-content ul {
      padding-left: 20px;
      margin: 8px 0;
    }
    
    .message-content li {
      margin: 4px 0;
    }
    
    .message-content a {
      color: #007aff;
      text-decoration: none;
    }
    
    .message-content a:hover {
      text-decoration: underline;
    }
    
    /* 加载动画 */
    .loading-dots {
      display: flex;
      gap: 6px;
      padding: 4px 0;
    }
    
    .loading-dots span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #c7c7cc;
      animation: bounce 1.4s infinite ease-in-out;
    }
    
    .loading-dots span:nth-child(1) { animation-delay: -0.32s; }
    .loading-dots span:nth-child(2) { animation-delay: -0.16s; }
    
    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
      40% { transform: scale(1); opacity: 1; }
    }
    
    /* 输入区域 */
    .chat-input-container {
      display: flex;
      gap: 10px;
      padding: 16px;
      border-top: 0.5px solid #e5e5e5;
      background: #fafafa;
    }
    
    .chat-input {
      flex: 1;
      border: 1px solid #d1d1d6;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 14px;
      resize: none;
      outline: none;
      transition: border-color 0.2s;
      background: white;
      color: #1d1d1f;
      max-height: 120px;
      overflow-y: auto;
    }
    
    .chat-input:focus {
      border-color: #007aff;
    }
    
    .chat-input::placeholder {
      color: #c7c7cc;
    }
    
    .send-btn {
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 10px;
      background: #007aff;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      flex-shrink: 0;
    }
    
    .send-btn:hover {
      background: #0051d5;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);
    }
    
    .send-btn:active {
      transform: translateY(0);
    }
    
    /* 会话面板 */
    .session-panel {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: #ffffff;
      z-index: 10;
      display: flex;
      flex-direction: column;
    }
    
    .session-panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      border-bottom: 0.5px solid #e5e5e5;
      background: #fafafa;
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
    }
    
    .session-list {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
    }
    
    .session-list::-webkit-scrollbar {
      width: 8px;
    }
    
    .session-list::-webkit-scrollbar-track {
      background: transparent;
    }
    
    .session-list::-webkit-scrollbar-thumb {
      background: #d1d1d6;
      border-radius: 4px;
    }
    
    .session-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      margin-bottom: 4px;
      border-radius: 8px;
      cursor: pointer;
      transition: background 0.2s;
      gap: 12px;
    }
    
    .session-item:hover {
      background: #f5f5f7;
    }
    
    .session-item.active {
      background: #e3f2fd;
    }
    
    .session-item-content {
      flex: 1;
      min-width: 0;
    }
    
    .session-item-title {
      font-size: 14px;
      font-weight: 500;
      color: #1d1d1f;
      margin-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .session-item-meta {
      font-size: 11px;
      color: #86868b;
      display: flex;
      gap: 6px;
    }
    
    .session-item-actions {
      display: none;
      gap: 4px;
      flex-shrink: 0;
    }
    
    .session-item:hover .session-item-actions {
      display: flex;
    }
    
    .session-item-actions .icon-btn {
      width: 24px !important;
      height: 24px !important;
      opacity: 0.6;
    }
    
    .session-item-actions .icon-btn:hover {
      opacity: 1;
    }
    
    .rename-session-btn:hover {
      color: #007aff;
    }
    
    .delete-session-btn:hover {
      color: #ef4444;
    }
  `;
}

// 初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
