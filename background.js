// Background Script (Service Worker)
// 支持多个 API 提供商: Azure OpenAI, OpenAI, Anthropic Claude, Google Gemini

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'chat') {
    handleChatRequest(request.messages, request.config)
      .then(response => sendResponse({ success: true, data: response }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
  
  if (request.action === 'testConnection') {
    testConnection(request.config)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }
});

// 主聊天请求处理
async function handleChatRequest(messages, config) {
  const provider = config.provider || 'azure';
  
  switch (provider) {
    case 'azure':
      return await callAzureOpenAI(messages, config);
    case 'openai':
      return await callOpenAI(messages, config);
    case 'anthropic':
      return await callAnthropic(messages, config);
    case 'gemini':
      return await callGemini(messages, config);
    default:
      throw new Error(`未知的 API 提供商: ${provider}`);
  }
}

// Azure OpenAI API
async function callAzureOpenAI(messages, config) {
  const { azure_endpoint, azure_key, azure_deployment, azure_version = '2024-02-15-preview' } = config;
  
  if (!azure_endpoint || !azure_key || !azure_deployment) {
    throw new Error('缺少 Azure OpenAI 配置');
  }
  
  const url = `${azure_endpoint}/openai/deployments/${azure_deployment}/chat/completions?api-version=${azure_version}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': azure_key
    },
    body: JSON.stringify({
      messages: messages,
      max_tokens: 2000,
      temperature: 0.7
    })
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Azure OpenAI API 错误: ${response.status} - ${errorData.error?.message || response.statusText}`);
  }
  
  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    usage: data.usage
  };
}

// OpenAI API
async function callOpenAI(messages, config) {
  const { openai_key, openai_model, openai_baseurl = 'https://api.openai.com/v1' } = config;
  
  if (!openai_key || !openai_model) {
    throw new Error('缺少 OpenAI 配置');
  }
  
  const url = `${openai_baseurl}/chat/completions`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${openai_key}`
    },
    body: JSON.stringify({
      model: openai_model,
      messages: messages,
      max_tokens: 2000,
      temperature: 0.7
    })
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`OpenAI API 错误: ${response.status} - ${errorData.error?.message || response.statusText}`);
  }
  
  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    usage: data.usage
  };
}

// Anthropic Claude API
async function callAnthropic(messages, config) {
  const { anthropic_key, anthropic_model, anthropic_version = '2023-06-01' } = config;
  
  if (!anthropic_key || !anthropic_model) {
    throw new Error('缺少 Anthropic 配置');
  }
  
  // 转换消息格式（Anthropic 格式不同）
  const anthropicMessages = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'assistant' : 'user',
    content: msg.content
  }));
  
  const url = 'https://api.anthropic.com/v1/messages';
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': anthropic_key,
      'anthropic-version': anthropic_version
    },
    body: JSON.stringify({
      model: anthropic_model,
      messages: anthropicMessages,
      max_tokens: 2000,
      temperature: 0.7
    })
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Anthropic API 错误: ${response.status} - ${errorData.error?.message || response.statusText}`);
  }
  
  const data = await response.json();
  return {
    content: data.content[0].text,
    usage: data.usage
  };
}

// Google Gemini API
async function callGemini(messages, config) {
  const { gemini_key, gemini_model } = config;
  
  if (!gemini_key || !gemini_model) {
    throw new Error('缺少 Gemini 配置');
  }
  
  // 转换消息格式（Gemini 格式）
  const contents = messages.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }]
  }));
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${gemini_model}:generateContent?key=${gemini_key}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2000
      }
    })
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`Gemini API 错误: ${response.status} - ${errorData.error?.message || response.statusText}`);
  }
  
  const data = await response.json();
  
  if (!data.candidates || data.candidates.length === 0) {
    throw new Error('Gemini API 返回空响应');
  }
  
  return {
    content: data.candidates[0].content.parts[0].text,
    usage: data.usageMetadata
  };
}

// 测试连接
async function testConnection(config) {
  const provider = config.provider || 'azure';
  
  const testMessages = [
    { role: 'user', content: 'Hello, please respond with "OK" to confirm the connection.' }
  ];
  
  try {
    await handleChatRequest(testMessages, config);
    return { message: '连接成功！' };
  } catch (error) {
    throw error;
  }
}

// 监听插件安装
chrome.runtime.onInstalled.addListener(() => {
  console.log('AI Assistant Extension installed');
});
