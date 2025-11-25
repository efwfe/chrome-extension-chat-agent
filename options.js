// Options Script - 多 API 提供商支持
// 支持: Azure OpenAI, OpenAI, Anthropic Claude, Google Gemini

let currentProvider = 'azure';

document.addEventListener('DOMContentLoaded', () => {
  loadConfig();
  bindEvents();
});

// 绑定事件
function bindEvents() {
  const form = document.getElementById('config-form');
  const testBtn = document.getElementById('test-btn');
  const providerBtns = document.querySelectorAll('.provider-btn');
  const modelTags = document.querySelectorAll('.model-tag');
  
  form.addEventListener('submit', handleSave);
  testBtn.addEventListener('click', handleTest);
  
  providerBtns.forEach(btn => {
    btn.addEventListener('click', () => switchProvider(btn.dataset.provider));
  });
  
  // 绑定模型标签点击事件
  modelTags.forEach(tag => {
    tag.addEventListener('click', () => {
      const targetId = tag.dataset.target;
      const value = tag.dataset.value;
      const input = document.getElementById(targetId);
      if (input) {
        input.value = value;
        // 添加视觉反馈
        tag.style.background = '#007aff';
        tag.style.color = 'white';
        setTimeout(() => {
          tag.style.background = '';
          tag.style.color = '';
        }, 200);
      }
    });
  });
}

// 切换 API 提供商
function switchProvider(provider) {
  currentProvider = provider;
  
  // 更新按钮状态
  document.querySelectorAll('.provider-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.provider === provider);
  });
  
  // 显示对应配置
  document.querySelectorAll('.provider-config').forEach(config => {
    config.classList.toggle('active', config.dataset.provider === provider);
  });
}

// 加载配置
function loadConfig() {
  chrome.storage.sync.get(null, (result) => {
    // 加载上次选择的提供商
    if (result.provider) {
      switchProvider(result.provider);
    }
    
    // Azure OpenAI
    if (result.azure_endpoint) document.getElementById('azure-endpoint').value = result.azure_endpoint;
    if (result.azure_key) document.getElementById('azure-key').value = result.azure_key;
    if (result.azure_deployment) document.getElementById('azure-deployment').value = result.azure_deployment;
    if (result.azure_version) document.getElementById('azure-version').value = result.azure_version;
    
    // OpenAI
    if (result.openai_key) document.getElementById('openai-key').value = result.openai_key;
    if (result.openai_model) document.getElementById('openai-model').value = result.openai_model;
    if (result.openai_baseurl) document.getElementById('openai-baseurl').value = result.openai_baseurl;
    
    // Anthropic
    if (result.anthropic_key) document.getElementById('anthropic-key').value = result.anthropic_key;
    if (result.anthropic_model) document.getElementById('anthropic-model').value = result.anthropic_model;
    if (result.anthropic_version) document.getElementById('anthropic-version').value = result.anthropic_version;
    
    // Gemini
    if (result.gemini_key) document.getElementById('gemini-key').value = result.gemini_key;
    if (result.gemini_model) document.getElementById('gemini-model').value = result.gemini_model;
  });
}

// 保存配置
function handleSave(e) {
  e.preventDefault();
  
  const config = {
    provider: currentProvider
  };
  
  // 根据当前提供商收集配置
  switch (currentProvider) {
    case 'azure':
      config.azure_endpoint = document.getElementById('azure-endpoint').value.trim();
      config.azure_key = document.getElementById('azure-key').value.trim();
      config.azure_deployment = document.getElementById('azure-deployment').value.trim();
      config.azure_version = document.getElementById('azure-version').value;
      
      if (!config.azure_endpoint || !config.azure_key || !config.azure_deployment) {
        showStatus('请填写所有必填字段', 'error');
        return;
      }
      
      if (!config.azure_endpoint.startsWith('https://')) {
        showStatus('Endpoint 必须以 https:// 开头', 'error');
        return;
      }
      break;
      
    case 'openai':
      config.openai_key = document.getElementById('openai-key').value.trim();
      config.openai_model = document.getElementById('openai-model').value.trim();
      config.openai_baseurl = document.getElementById('openai-baseurl').value.trim() || 'https://api.openai.com/v1';
      
      if (!config.openai_key || !config.openai_model) {
        showStatus('请填写所有必填字段', 'error');
        return;
      }
      break;
      
    case 'anthropic':
      config.anthropic_key = document.getElementById('anthropic-key').value.trim();
      config.anthropic_model = document.getElementById('anthropic-model').value.trim();
      config.anthropic_version = document.getElementById('anthropic-version').value;
      
      if (!config.anthropic_key || !config.anthropic_model) {
        showStatus('请填写所有必填字段', 'error');
        return;
      }
      break;
      
    case 'gemini':
      config.gemini_key = document.getElementById('gemini-key').value.trim();
      config.gemini_model = document.getElementById('gemini-model').value.trim();
      
      if (!config.gemini_key || !config.gemini_model) {
        showStatus('请填写所有必填字段', 'error');
        return;
      }
      break;
  }
  
  // 显示保存中状态
  const submitBtn = document.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  
  hideStatus();
  submitBtn.disabled = true;
  submitBtn.classList.add('loading');
  submitBtn.textContent = '保存中';
  showStatus('💾 正在保存配置...', 'info');
  
  // 保存到 chrome.storage
  chrome.storage.sync.set(config, () => {
    submitBtn.classList.remove('loading');
    
    if (chrome.runtime.lastError) {
      // 保存失败
      submitBtn.classList.add('error');
      submitBtn.textContent = '✗ 失败';
      showStatus(`❌ 保存失败: ${chrome.runtime.lastError.message}`, 'error');
      console.error('Storage error:', chrome.runtime.lastError);
      
      setTimeout(() => {
        submitBtn.classList.remove('error');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 2000);
    } else {
      // 保存成功
      submitBtn.classList.add('success');
      submitBtn.textContent = '✓ 已保存';
      showStatus('✅ 设置已保存！现在可以开始使用了。', 'success');
      
      setTimeout(() => {
        submitBtn.classList.remove('success');
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        hideStatus();
      }, 2000);
    }
  });
}

// 测试连接
async function handleTest() {
  const testBtn = document.getElementById('test-btn');
  const originalText = testBtn.textContent;
  
  // 收集当前提供商的配置
  const config = { provider: currentProvider };
  
  switch (currentProvider) {
    case 'azure':
      config.azure_endpoint = document.getElementById('azure-endpoint').value.trim();
      config.azure_key = document.getElementById('azure-key').value.trim();
      config.azure_deployment = document.getElementById('azure-deployment').value.trim();
      config.azure_version = document.getElementById('azure-version').value;
      
      if (!config.azure_endpoint || !config.azure_key || !config.azure_deployment) {
        showStatus('⚠️ 请先填写所有必填字段', 'error');
        shakeButton(testBtn);
        return;
      }
      break;
      
    case 'openai':
      config.openai_key = document.getElementById('openai-key').value.trim();
      config.openai_model = document.getElementById('openai-model').value.trim();
      config.openai_baseurl = document.getElementById('openai-baseurl').value.trim() || 'https://api.openai.com/v1';
      
      if (!config.openai_key || !config.openai_model) {
        showStatus('⚠️ 请先填写所有必填字段', 'error');
        shakeButton(testBtn);
        return;
      }
      break;
      
    case 'anthropic':
      config.anthropic_key = document.getElementById('anthropic-key').value.trim();
      config.anthropic_model = document.getElementById('anthropic-model').value.trim();
      config.anthropic_version = document.getElementById('anthropic-version').value;
      
      if (!config.anthropic_key || !config.anthropic_model) {
        showStatus('⚠️ 请先填写所有必填字段', 'error');
        shakeButton(testBtn);
        return;
      }
      break;
      
    case 'gemini':
      config.gemini_key = document.getElementById('gemini-key').value.trim();
      config.gemini_model = document.getElementById('gemini-model').value.trim();
      
      if (!config.gemini_key || !config.gemini_model) {
        showStatus('⚠️ 请先填写所有必填字段', 'error');
        shakeButton(testBtn);
        return;
      }
      break;
  }
  
  // 显示测试中状态
  hideStatus();
  testBtn.disabled = true;
  testBtn.classList.add('loading');
  testBtn.textContent = '测试中';
  showStatus('🔄 正在连接 API，请稍候...', 'info');
  
  try {
    const response = await chrome.runtime.sendMessage({
      action: 'testConnection',
      config: config
    });
    
    testBtn.classList.remove('loading');
    
    if (response.success) {
      // 成功反馈
      testBtn.classList.add('success');
      testBtn.textContent = '✓ 成功';
      showStatus('✅ 连接成功！API 配置正确，可以正常使用。', 'success');
      
      // 1.5秒后恢复
      setTimeout(() => {
        testBtn.classList.remove('success');
        testBtn.textContent = originalText;
      }, 1500);
    } else {
      // 失败反馈
      testBtn.classList.add('error');
      testBtn.textContent = '✗ 失败';
      showStatus(`❌ 连接失败: ${response.error}`, 'error');
      
      // 2秒后恢复
      setTimeout(() => {
        testBtn.classList.remove('error');
        testBtn.textContent = originalText;
      }, 2000);
    }
  } catch (error) {
    testBtn.classList.remove('loading');
    testBtn.classList.add('error');
    testBtn.textContent = '✗ 错误';
    showStatus(`❌ 测试失败: ${error.message}`, 'error');
    
    setTimeout(() => {
      testBtn.classList.remove('error');
      testBtn.textContent = originalText;
    }, 2000);
  } finally {
    testBtn.disabled = false;
  }
}

// 显示状态
function showStatus(message, type) {
  const statusEl = document.getElementById('status-message');
  statusEl.textContent = message;
  statusEl.className = `status-message ${type}`;
}

// 隐藏状态
function hideStatus() {
  const statusEl = document.getElementById('status-message');
  statusEl.className = 'status-message';
}

// 按钮抖动效果（用于错误提示）
function shakeButton(button) {
  button.style.animation = 'shake 0.5s';
  setTimeout(() => {
    button.style.animation = '';
  }, 500);
}

// 添加抖动动画样式（在 head 中注入）
if (!document.getElementById('shake-animation')) {
  const style = document.createElement('style');
  style.id = 'shake-animation';
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
      20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
  `;
  document.head.appendChild(style);
}
