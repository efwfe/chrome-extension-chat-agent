# 📁 项目结构说明

## 核心文件

### 扩展配置
- **manifest.json** - Chrome 扩展配置文件（Manifest V3）
  - 定义扩展的基本信息、权限、脚本等

### 脚本文件

#### background.js (Service Worker)
- 处理 Azure OpenAI API 请求
- 避免 CORS 跨域问题
- 功能：
  - `handleChatRequest()` - 处理聊天请求
  - `testAzureConnection()` - 测试 API 连接

#### content.js (内容脚本)
- 注入到所有网页
- 功能：
  - 监听文本选择事件
  - 显示悬浮按钮
  - 创建聊天 UI（使用 Shadow DOM）
  - 渲染 Markdown
  - 管理对话历史

#### content.css
- 悬浮按钮样式
- 聊天面板样式通过 Shadow DOM 内联

### 用户界面

#### options.html + options.js
- 配置页面
- 功能：
  - 配置 Azure OpenAI 凭据
  - 测试连接
  - 保存设置到 chrome.storage

#### popup.html + popup.js
- 扩展图标弹出窗口
- 功能：
  - 显示配置状态
  - 快速访问设置页面
  - 使用说明

### 辅助文件

#### create-icons.html
- 图标生成工具（HTML + Canvas）
- 可在浏览器中直接运行
- 生成 16x16, 48x48, 128x128 三种尺寸

#### package.sh
- 打包脚本
- 将扩展打包成 ZIP 文件
- 用于发布到 Chrome Web Store

### 文档

#### README.md
- 完整的项目文档
- 安装、配置、使用说明
- 常见问题解答

#### QUICKSTART.md
- 快速开始指南
- 3步上手

#### PROJECT_STRUCTURE.md
- 本文件
- 项目结构详细说明

#### LICENSE
- MIT 许可证

## 数据流

```
┌─────────────────────────────────────────────────────────┐
│                       网页（任意）                       │
│                                                         │
│  1. 用户选中文字                                         │
│     ↓                                                   │
│  content.js (监听)                                      │
│     ↓                                                   │
│  显示悬浮按钮                                            │
│     ↓                                                   │
│  2. 用户点击按钮                                         │
│     ↓                                                   │
│  打开聊天面板 (Shadow DOM)                               │
└─────────────────────────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│              聊天面板（Shadow DOM）                      │
│                                                         │
│  3. 用户输入问题                                         │
│     ↓                                                   │
│  content.js 处理                                        │
│     ↓                                                   │
│  chrome.runtime.sendMessage()                          │
└─────────────────────────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│           background.js (Service Worker)                │
│                                                         │
│  4. 接收消息                                             │
│     ↓                                                   │
│  构建 API 请求                                           │
│     ↓                                                   │
│  fetch(Azure OpenAI API)                               │
│     ↓                                                   │
│  5. 返回响应                                             │
└─────────────────────────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│              Azure OpenAI Service                       │
│                                                         │
│  6. GPT-4 / GPT-3.5 处理                                │
│     ↓                                                   │
│  返回 AI 回复                                            │
└─────────────────────────────────────────────────────────┘
                       ↓
┌─────────────────────────────────────────────────────────┐
│              聊天面板（Shadow DOM）                      │
│                                                         │
│  7. 渲染 Markdown                                       │
│     ↓                                                   │
│  显示 AI 回复                                            │
└─────────────────────────────────────────────────────────┘
```

## 存储

使用 `chrome.storage.sync` 存储配置：

```javascript
{
  apiKey: "string",           // Azure OpenAI API Key
  endpoint: "string",         // Azure OpenAI Endpoint
  deploymentName: "string",   // 部署名称
  apiVersion: "string"        // API 版本
}
```

## Shadow DOM 结构

```
#chat-agent-container
  └── #shadow-root
      ├── <style>           // 隔离的样式
      └── .chat-panel
          ├── .chat-header
          │   ├── .chat-title
          │   └── .chat-actions
          ├── .chat-messages
          │   └── .message (多个)
          │       ├── .message-avatar
          │       └── .message-content
          └── .chat-input-container
              ├── .chat-input
              └── .send-btn
```

## 权限说明

```json
{
  "permissions": [
    "storage",      // 存储配置
    "activeTab"     // 访问当前标签页
  ],
  "host_permissions": [
    "https://*.openai.azure.com/*"  // 访问 Azure OpenAI API
  ]
}
```

## 开发建议

### 本地开发
1. 修改文件后，访问 `chrome://extensions/`
2. 点击扩展卡片的刷新图标
3. 刷新测试页面

### 调试
- **Content Script**: 在网页右键 → 检查 → Console
- **Background Script**: 在 `chrome://extensions/` → 扩展详情 → Service Worker → 检查视图
- **Popup/Options**: 右键扩展图标 → 检查弹出内容

### 添加新功能
1. 修改相应的 JS 文件
2. 如需新权限，更新 `manifest.json`
3. 测试功能
4. 更新文档

## 文件大小

预估大小（未压缩）：
- JavaScript: ~35 KB
- HTML: ~15 KB
- CSS: ~5 KB
- 图标: ~10 KB
- **总计: ~65 KB**

打包后 ZIP: ~25 KB

## 浏览器兼容性

- ✅ Chrome 88+
- ✅ Edge 88+
- ❌ Firefox (需要修改为 Manifest V2)
- ❌ Safari (需要转换为 Safari Extension)

## 安全考虑

1. **API Key 存储**: 使用 `chrome.storage.sync`（加密存储）
2. **CORS**: 通过 Service Worker 处理，不暴露给网页
3. **CSP**: Shadow DOM 隔离，防止样式注入
4. **XSS**: Markdown 渲染使用 `textContent` 和转义

## 性能优化

1. **Shadow DOM**: 样式隔离，不影响页面性能
2. **事件委托**: 减少事件监听器数量
3. **懒加载**: 聊天面板按需创建
4. **缓存**: 对话历史存储在内存中

## 未来扩展

建议的目录结构（如果项目变大）：

```
chat-agent-extension/
├── src/
│   ├── background/
│   │   └── service-worker.js
│   ├── content/
│   │   ├── content.js
│   │   └── styles.css
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   ├── options/
│   │   ├── options.html
│   │   ├── options.js
│   │   └── options.css
│   └── utils/
│       ├── markdown.js
│       └── storage.js
├── icons/
├── manifest.json
└── package.json
```

## 相关资源

- [Chrome Extension 文档](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 迁移指南](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [Azure OpenAI API 文档](https://learn.microsoft.com/azure/cognitive-services/openai/)
- [Shadow DOM 文档](https://developer.mozilla.org/docs/Web/Web_Components/Using_shadow_DOM)

