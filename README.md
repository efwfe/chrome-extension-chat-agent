# AI Assistant - Chrome Extension

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

极简 macOS 风格的 Chrome 浏览器插件，支持划词提问和智能对话，基于 Azure OpenAI API。

## ✨ 核心特性

- 🎯 **划词提问**: 选中网页文字，快速询问 AI
- 💬 **侧边栏对话**: 右侧全屏边栏，沉浸式对话体验
- 🔗 **上下文支持**: 自动携带选中内容作为上下文
- 📂 **多会话管理**: 创建和管理多个独立对话会话
- ⌨️ **快捷键**: `⌘⇧L` 打开侧边栏, `⌘N` 新建会话
- 🔌 **多 API 支持**: Azure OpenAI, OpenAI, Anthropic Claude, Google Gemini
- 🎨 **极简设计**: macOS 风格，无渐变，纯净简洁
- 📝 **Markdown 渲染**: 支持代码高亮、列表、链接等
- 🔒 **隐私安全**: 所有配置和会话本地存储

## 🖼️ 设计理念

遵循 **极简主义** 设计原则：
- 使用 macOS 原生设计语言
- 纯色背景，无渐变
- 精简的图标和按钮
- 流畅的动画过渡
- 清晰的视觉层次

## 📦 安装

### 1. 加载扩展

1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择 `chat-gent` 文件夹

### 2. 配置 AI API

1. 点击扩展图标
2. 点击"打开设置"
3. 选择 API 提供商（支持4种）：
   - ☁️ **Azure OpenAI** - 企业级，国内可访问
   - 🤖 **OpenAI** - 官方直连，最新模型
   - 🔮 **Claude** - 长上下文，代码能力强
   - ✨ **Gemini** - 免费额度，多模态
4. 填写对应的配置信息
5. 点击"测试连接"验证
6. 点击"保存设置"

详细配置指南请查看 [API_GUIDE.md](./API_GUIDE.md)

## 🚀 使用方法

### 方式 1: 划词提问

1. 在任何网页选中文字
2. 点击弹出的 "Ask AI" 按钮
3. 输入问题（选中内容自动作为上下文）
4. 按 `Enter` 发送

### 方式 2: 快捷键

- **打开/关闭**: `⌘⇧L` (Mac) 或 `Ctrl⇧L` (Win)
- **发送消息**: `Enter`
- **换行**: `Shift + Enter`
- **关闭侧边栏**: `Esc` 或点击遮罩

### 方式 3: 直接对话

1. 使用快捷键打开侧边栏
2. 直接输入问题开始对话

## 🎨 界面特点

### 右侧边栏
- 占据整个右侧屏幕
- 宽度 420px
- 半透明遮罩背景
- 流畅的滑入/滑出动画

### 上下文横幅
- 显示当前携带的上下文
- 可随时移除
- 自动在发送后清除

### 消息样式
- **用户消息**: 蓝色气泡 (#007aff)
- **AI 回复**: 浅灰气泡 (#f5f5f7)
- 支持 Markdown 格式化
- 代码块语法高亮

## ⌨️ 快捷键

| 操作 | macOS | Windows/Linux |
|------|-------|---------------|
| 打开侧边栏 | `⌘⇧L` | `Ctrl⇧L` |
| 发送消息 | `Enter` | `Enter` |
| 换行 | `Shift Enter` | `Shift Enter` |
| 关闭侧边栏 | `Esc` | `Esc` |
| 清除对话 | `⌘⌫` | `Ctrl Backspace` |

## 🔧 技术栈

- **Chrome Extension Manifest V3**
- **Shadow DOM** - 样式完全隔离
- **多 AI API 支持**:
  - Azure OpenAI (GPT-4/GPT-3.5)
  - OpenAI API (GPT-4 Turbo)
  - Anthropic Claude (Claude 3.5 Sonnet)
  - Google Gemini (Gemini Pro)
- **Vanilla JavaScript** - 零依赖
- **极简 CSS** - macOS 风格

## 📁 项目结构

```
chat-gent/
├── manifest.json          # 扩展配置
├── background.js          # Service Worker
├── content.js            # 内容脚本（核心）
├── content.css           # 悬浮按钮样式
├── options.html/js       # 设置页面
├── popup.html/js         # 弹出窗口
└── icons/                # SVG 图标
    ├── icon16.svg
    ├── icon48.svg
    └── icon128.svg
```

## 🎯 核心功能

### 1. 智能上下文
- 自动携带选中文字作为上下文
- 上下文横幅实时显示
- 可随时移除上下文

### 2. 连续对话
- 保持完整对话历史
- 支持追问和深入讨论
- 清除按钮重置对话

### 3. Markdown 支持
```markdown
# 标题
**粗体** *斜体*
`代码` [链接](url)
- 列表项
```

### 4. 响应式设计
- 自动调整输入框高度
- 消息滚动到底部
- 流畅的动画效果

## 🎨 颜色规范

遵循 macOS 设计规范：

| 用途 | 颜色 | 色值 |
|------|------|------|
| 主色调 | 蓝色 | #007aff |
| 深蓝 | Hover | #0051d5 |
| 文字主色 | 黑色 | #1d1d1f |
| 文字次色 | 灰色 | #86868b |
| 边框 | 浅灰 | #e5e5e5 |
| 背景 | 白色/浅灰 | #ffffff / #f5f5f7 |

## 🔒 隐私说明

- ✅ 所有配置本地存储（chrome.storage.sync）
- ✅ 不上传到任何第三方服务器
- ✅ 对话仅发送到你配置的 Azure OpenAI
- ✅ 不收集任何用户数据
- ✅ 完全开源透明

## ⚠️ 注意事项

1. **API 费用**: 使用会产生 Azure OpenAI 调用费用
2. **网络要求**: 需要访问 Azure OpenAI 服务
3. **浏览器**: 仅支持 Chrome/Edge (Manifest V3)
4. **权限**: 需要 storage 和 activeTab 权限

## 🐛 常见问题

### Q: 快捷键不生效？
A: 某些页面（如 Chrome 设置页）不允许插件运行。尝试在普通网页使用。

### Q: 提示"缺少配置信息"？
A: 请先在设置页面配置 Azure OpenAI 凭据。

### Q: 侧边栏显示异常？
A: 刷新页面重试，或重新加载扩展。

### Q: 上下文太长怎么办？
A: 点击上下文横幅的 × 按钮移除。

## 🚀 开发

### 调试

**Content Script**:
```bash
# 网页右键 → 检查 → Console
```

**Background Script**:
```bash
# chrome://extensions/ → Service Worker → 检查视图
```

**Popup/Options**:
```bash
# 右键扩展图标 → 检查弹出内容
```

### 修改后刷新
1. 访问 `chrome://extensions/`
2. 点击扩展的刷新按钮
3. 刷新测试页面

## 📝 更新日志

### v1.0.0 (2025-11-25)
- ✨ 极简 macOS 风格设计
- ✨ 右侧全屏边栏布局
- ✨ 智能上下文支持
- ✨ 快捷键操作
- ✨ Markdown 渲染
- ✨ Shadow DOM 样式隔离

## 🎯 路线图

- [ ] 流式响应（SSE）
- [ ] 自定义 System Prompt
- [ ] 对话导出功能
- [ ] 多语言支持
- [ ] 暗黑模式
- [ ] 图片输入（GPT-4V）

## 📄 许可证

MIT License - 自由使用和修改

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**⭐ 如果喜欢这个项目，请给一个 Star！**
