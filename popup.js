// Popup Script
// 显示当前配置的 API 提供商

const providerNames = {
  'azure': 'Azure OpenAI',
  'openai': 'OpenAI',
  'anthropic': 'Claude',
  'gemini': 'Gemini'
};

const providerIcons = {
  'azure': '☁️',
  'openai': '🤖',
  'anthropic': '🔮',
  'gemini': '✨'
};

document.addEventListener('DOMContentLoaded', () => {
  checkConfiguration();
  
  document.getElementById('settings-btn').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
});

// 检查配置状态
function checkConfiguration() {
  chrome.storage.sync.get(null, (result) => {
    const statusEl = document.getElementById('status');
    const statusIcon = document.getElementById('status-icon');
    const statusText = document.getElementById('status-text');
    const providerInfo = document.getElementById('provider-info');
    
    const provider = result.provider || 'azure';
    let isConfigured = false;
    
    // 检查当前提供商是否配置完整
    switch (provider) {
      case 'azure':
        isConfigured = result.azure_endpoint && result.azure_key && result.azure_deployment;
        break;
      case 'openai':
        isConfigured = result.openai_key && result.openai_model;
        break;
      case 'anthropic':
        isConfigured = result.anthropic_key && result.anthropic_model;
        break;
      case 'gemini':
        isConfigured = result.gemini_key && result.gemini_model;
        break;
    }
    
    if (isConfigured) {
      statusEl.className = 'status configured';
      statusIcon.textContent = '✅';
      statusText.textContent = '已配置，可以使用';
      
      // 显示当前使用的 API
      if (providerInfo) {
        providerInfo.innerHTML = `
          <span style="font-size: 16px;">${providerIcons[provider]}</span>
          <span>正在使用: ${providerNames[provider]}</span>
        `;
      }
    } else {
      statusEl.className = 'status not-configured';
      statusIcon.textContent = '⚠️';
      statusText.textContent = '未配置，请设置 API';
      
      if (providerInfo) {
        providerInfo.innerHTML = `
          <span>当前提供商: ${providerNames[provider]}</span>
        `;
      }
    }
  });
}
