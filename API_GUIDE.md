# 🔌 API 配置指南

AI Assistant 现在支持多个 AI API 提供商，你可以根据需求选择使用：

## 支持的 API 提供商

| 提供商 | 模型示例 | 特点 |
|--------|----------|------|
| ☁️ **Azure OpenAI** | GPT-4, GPT-3.5 | 企业级、稳定、国内可访问 |
| 🤖 **OpenAI** | GPT-4 Turbo, GPT-3.5 | 官方直连、最新模型 |
| 🔮 **Anthropic Claude** | Claude 3.5 Sonnet, Opus | 长上下文、思维链推理 |
| ✨ **Google Gemini** | Gemini Pro | 多模态、免费额度 |

## 1️⃣ Azure OpenAI

### 获取凭据
1. 登录 [Azure Portal](https://portal.azure.com)
2. 创建或打开 Azure OpenAI 资源
3. 在"密钥和终结点"页面获取：
   - **Endpoint**: `https://your-resource.openai.azure.com`
   - **API Key**: 32位字符串
4. 在"模型部署"页面查看 **Deployment Name**

### 配置
```
Endpoint: https://your-resource.openai.azure.com
API Key: ********************************
Deployment Name: gpt-4 (或你的部署名)
API Version: 2024-02-15-preview (推荐)
```

### 优点
- ✅ 国内可直接访问
- ✅ 企业级 SLA
- ✅ 数据隐私保护
- ✅ 稳定的服务质量

## 2️⃣ OpenAI

### 获取凭据
1. 访问 [OpenAI Platform](https://platform.openai.com)
2. 注册/登录账号
3. 进入 [API Keys](https://platform.openai.com/api-keys)
4. 创建新的 API Key

### 配置
```
API Key: sk-********************************
Model: gpt-4-turbo-preview (或其他模型)
Base URL: https://api.openai.com/v1 (默认)
```

### 可用模型
- `gpt-4-turbo-preview` - GPT-4 Turbo (推荐)
- `gpt-4` - GPT-4
- `gpt-3.5-turbo` - 更快更便宜

### 优点
- ✅ 官方最新模型
- ✅ 功能最全面
- ✅ 文档完善

### 注意
- ⚠️ 需要国际信用卡
- ⚠️ 国内可能需要代理

### 使用代理
如果使用代理服务，修改 Base URL：
```
Base URL: https://your-proxy-domain.com/v1
```

## 3️⃣ Anthropic Claude

### 获取凭据
1. 访问 [Anthropic Console](https://console.anthropic.com)
2. 注册/登录账号
3. 进入 [API Keys](https://console.anthropic.com/settings/keys)
4. 创建新的 API Key

### 配置
```
API Key: sk-ant-********************************
Model: claude-3-5-sonnet-20241022 (推荐)
API Version: 2023-06-01
```

### 可用模型
- `claude-3-5-sonnet-20241022` - Claude 3.5 Sonnet (最新，推荐)
- `claude-3-opus-20240229` - Claude 3 Opus (最强)
- `claude-3-haiku-20240307` - Claude 3 Haiku (最快)

### 优点
- ✅ 200K 上下文窗口
- ✅ 优秀的代码能力
- ✅ 思维链推理
- ✅ 安全对齐

### 特点
- 📝 擅长长文本分析
- 💻 出色的编程助手
- 🎯 准确的指令遵循

## 4️⃣ Google Gemini

### 获取凭据
1. 访问 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 使用 Google 账号登录
3. 点击"Create API Key"
4. 复制生成的 API Key

### 配置
```
API Key: AIza********************************
Model: gemini-pro (推荐)
```

### 可用模型
- `gemini-pro` - 文本对话 (推荐)
- `gemini-pro-vision` - 支持图片理解

### 优点
- ✅ 免费额度充足
- ✅ 多模态支持
- ✅ 快速响应
- ✅ Google 基础设施

### 免费配额
- 60 requests/minute
- 适合个人使用

## 🔄 切换 API 提供商

1. 点击扩展图标
2. 点击"打开设置"
3. 在顶部选择器中选择提供商
4. 填写对应配置
5. 点击"测试连接"验证
6. 点击"保存设置"

## 💰 费用对比

| 提供商 | GPT-4 级别 | GPT-3.5 级别 | 免费额度 |
|--------|-----------|-------------|---------|
| Azure OpenAI | 按使用付费 | 按使用付费 | 需申请 |
| OpenAI | $0.01-0.03/1K tokens | $0.0005/1K tokens | $5 试用 |
| Anthropic | $0.015/1K tokens | - | - |
| Gemini | - | 免费 | 60 req/min |

## 🔒 隐私说明

- ✅ 所有 API Key 仅存储在本地（chrome.storage）
- ✅ 不会上传到任何第三方服务器
- ✅ 对话直接发送到你配置的 API
- ✅ 完全开源，代码可审查

## 🐛 常见问题

### Q: 如何选择 API 提供商？
**A**: 根据你的需求：
- 国内用户 → Azure OpenAI
- 追求最新 → OpenAI
- 长文本/代码 → Claude
- 免费试用 → Gemini

### Q: 可以同时配置多个吗？
**A**: 可以！所有提供商的配置都会保存，你可以随时切换。

### Q: 切换提供商后对话历史会丢失吗？
**A**: 对话历史保存在当前会话中，切换提供商不会影响已有对话。

### Q: API 调用失败怎么办？
**A**: 
1. 检查配置是否正确
2. 点击"测试连接"验证
3. 检查网络连接
4. 查看 API 配额是否用完

### Q: 国内访问 OpenAI 需要代理吗？
**A**: 是的，建议：
1. 使用 Azure OpenAI（国内可直接访问）
2. 或配置代理服务的 Base URL

## 📚 更多资源

- [Azure OpenAI 文档](https://learn.microsoft.com/azure/cognitive-services/openai/)
- [OpenAI API 文档](https://platform.openai.com/docs)
- [Anthropic API 文档](https://docs.anthropic.com)
- [Gemini API 文档](https://ai.google.dev/docs)

## 🚀 推荐配置

### 个人学习
```
提供商: Gemini
原因: 免费额度充足，性能不错
```

### 专业开发
```
提供商: Claude 3.5 Sonnet
原因: 编程能力强，上下文大
```

### 企业使用
```
提供商: Azure OpenAI
原因: 稳定可靠，数据合规
```

### 追求最新
```
提供商: OpenAI GPT-4 Turbo
原因: 最新模型，功能最全
```

---

**提示**: 所有 API 配置会自动保存，你可以随时在设置页面切换！

