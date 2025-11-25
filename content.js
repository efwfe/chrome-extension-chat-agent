// Content Script - 极简 macOS 风格
// 右侧边栏布局，支持上下文

let chatContainer = null;
let shadowRoot = null;
let floatingButton = null;
let conversationHistory = [];
let isLoading = false;
let isSidebarOpen = false;
let selectedContext = '';

// 初始化
function init() {
  document.addEventListener('mouseup', handleTextSelection);
  createChatContainer();
  
  // 监听快捷键 Cmd+Shift+L (macOS) 或 Ctrl+Shift+L (Windows)
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'L') {
      e.preventDefault();
      toggleSidebar();
    }
  });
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
      <div class="header-title">
        <span>AI Assistant</span>
      </div>
      <div class="header-actions">
        <button class="icon-btn clear-btn" title="清除对话 (⌘⌫)">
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
  
  closeBtn.addEventListener('click', closeSidebar);
  clearBtn.addEventListener('click', clearConversation);
  sendBtn.addEventListener('click', () => sendMessage());
  removeContextBtn.addEventListener('click', removeContext);
  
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
    openChatPanel();
  }
}

// 打开侧边栏
function openChatPanel(selectedText = '') {
  chatContainer.classList.add('show');
  isSidebarOpen = true;
  
  // 添加页面遮罩效果
  document.body.style.overflow = 'hidden';
  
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
  document.body.style.overflow = '';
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

// 清除对话
function clearConversation() {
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
      padding: 16px 20px;
      border-bottom: 0.5px solid #e5e5e5;
      background: #fafafa;
    }
    
    .header-title {
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.01em;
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
  `;
}

// 初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
