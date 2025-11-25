# 🔧 故障排除指南

## CSP (Content Security Policy) 错误

### 错误信息
```
Executing inline event handler violates the following Content Security Policy directive
```

### 原因
Chrome 扩展不允许使用内联事件处理器（如 `onclick="..."`）

### 解决方案
✅ 已修复！现在使用事件监听器代替内联事件。

### 验证修复
1. 重新加载扩展
2. 打开设置页面
3. 点击模型标签应该正常工作

---

## 保存配置失败

### 可能原因

#### 1. CSP 错误（已修复）
- **症状**: 控制台显示 CSP 错误
- **解决**: 重新加载扩展

#### 2. Storage 权限
- **症状**: 无法保存配置
- **检查**: manifest.json 中是否有 `storage` 权限
- **解决**: 已在 manifest.json 中添加

#### 3. Storage 配额超限
- **症状**: 保存时提示错误
- **原因**: chrome.storage.sync 有大小限制（8KB per item, 102KB total）
- **解决**: 
  ```javascript
  // 检查存储使用情况
  chrome.storage.sync.getBytesInUse(null, (bytes) => {
    console.log('使用的字节数:', bytes);
  });
  ```

#### 4. 输入验证失败
- **症状**: 显示"请填写所有必填字段"
- **检查**: 确保所有必填字段都已填写
- **必填字段**:
  - Azure: Endpoint, API Key, Deployment Name
  - OpenAI: API Key, Model
  - Claude: API Key, Model
  - Gemini: API Key, Model

---

## 调试步骤

### 1. 打开开发者工具

**在 Options 页面**:
1. 右键点击设置页面
2. 选择"检查"
3. 查看 Console 标签的错误信息

**在 Background Script**:
1. 访问 `chrome://extensions/`
2. 找到扩展
3. 点击"Service Worker"下的"检查视图"
4. 查看 Console 错误

### 2. 检查配置

```javascript
// 在 Console 中运行
chrome.storage.sync.get(null, (result) => {
  console.log('当前配置:', result);
});
```

### 3. 清除配置（如果需要）

```javascript
// 在 Console 中运行
chrome.storage.sync.clear(() => {
  console.log('配置已清除');
});
```

### 4. 测试单个保存

```javascript
// 在 Console 中运行
chrome.storage.sync.set({ test: 'value' }, () => {
  if (chrome.runtime.lastError) {
    console.error('错误:', chrome.runtime.lastError);
  } else {
    console.log('保存成功');
  }
});
```

---

## API 连接问题

### Azure OpenAI

**错误**: 连接失败
**检查清单**:
- [ ] Endpoint 格式正确 (`https://xxx.openai.azure.com`)
- [ ] API Key 没有多余空格
- [ ] Deployment Name 与 Azure 门户一致
- [ ] 网络可以访问 Azure

**测试命令**:
```bash
curl -X POST "https://YOUR-RESOURCE.openai.azure.com/openai/deployments/YOUR-DEPLOYMENT/chat/completions?api-version=2024-02-15-preview" \
  -H "Content-Type: application/json" \
  -H "api-key: YOUR-API-KEY" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

### OpenAI

**错误**: 连接失败
**检查清单**:
- [ ] API Key 以 `sk-` 开头
- [ ] 账号有余额
- [ ] 网络可以访问 OpenAI API
- [ ] 如果在国内，需要代理

**测试命令**:
```bash
curl https://api.openai.com/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR-API-KEY" \
  -d '{"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hello"}]}'
```

### Claude

**错误**: 连接失败
**检查清单**:
- [ ] API Key 以 `sk-ant-` 开头
- [ ] 模型名称正确
- [ ] 账号有余额

**测试命令**:
```bash
curl https://api.anthropic.com/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR-API-KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{"model":"claude-3-5-sonnet-20241022","messages":[{"role":"user","content":"Hello"}],"max_tokens":100}'
```

### Gemini

**错误**: 连接失败
**检查清单**:
- [ ] API Key 正确
- [ ] 模型名称正确
- [ ] 未超过免费配额

**测试命令**:
```bash
curl "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=YOUR-API-KEY" \
  -H "Content-Type: application/json" \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
```

---

## 侧边栏问题

### 侧边栏打开后立即关闭

**原因**: 点击事件冒泡到遮罩层
**解决**: ✅ 已修复

### 侧边栏无法打开

**可能原因**:
1. 在特殊页面（如 chrome:// 页面）
2. 扩展未加载
3. Content Script 错误

**检查**:
1. 刷新页面
2. 在普通网页测试
3. 检查 Console 错误

### 快捷键不生效

**检查**:
1. 是否在允许的页面
2. 是否有快捷键冲突
3. 尝试刷新页面

---

## 性能问题

### 侧边栏打开慢

**原因**: 首次加载需要创建 DOM
**正常**: 首次打开可能需要 100-200ms

### API 响应慢

**检查**:
1. 网络连接
2. API 服务状态
3. 模型选择（大模型响应较慢）

---

## 重置扩展

如果所有方法都失败，尝试完全重置：

### 1. 清除所有数据

```javascript
// 在扩展的 Console 运行
chrome.storage.sync.clear(() => {
  console.log('所有配置已清除');
  location.reload();
});
```

### 2. 重新加载扩展

1. 访问 `chrome://extensions/`
2. 点击扩展的刷新按钮
3. 或者删除后重新加载

### 3. 重新配置

1. 打开设置页面
2. 选择 API 提供商
3. 填写配置
4. 测试连接
5. 保存设置

---

## 获取帮助

### 日志收集

1. 打开开发者工具（F12）
2. 切换到 Console 标签
3. 右键点击日志
4. 选择"Save as..."
5. 提供日志文件

### 提供信息

报告问题时请提供：
- [ ] Chrome 版本
- [ ] 扩展版本
- [ ] 操作系统
- [ ] 错误信息截图
- [ ] Console 日志
- [ ] 重现步骤

### 联系方式

- GitHub Issues: [项目地址]
- Email: [邮箱地址]

---

## 常见错误代码

| 错误 | 原因 | 解决方案 |
|------|------|---------|
| CSP violation | 内联事件 | ✅ 已修复 |
| Storage quota exceeded | 配置过大 | 清理旧配置 |
| Network error | 网络问题 | 检查连接 |
| 401 Unauthorized | API Key 错误 | 检查 Key |
| 429 Too Many Requests | 超过配额 | 等待或升级 |
| 500 Server Error | API 服务问题 | 稍后重试 |

---

**提示**: 大多数问题可以通过重新加载扩展解决！

