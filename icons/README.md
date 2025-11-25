# 图标文件

此目录需要包含以下图标文件：

- `icon16.png` (16x16 像素)
- `icon48.png` (48x48 像素)
- `icon128.png` (128x128 像素)

## 创建图标

你可以使用以下方法创建图标：

### 方法一：使用在线工具

1. 访问 [favicon.io](https://favicon.io/) 或 [realfavicongenerator.net](https://realfavicongenerator.net/)
2. 上传你的图标图片或使用文字生成
3. 下载生成的图标文件
4. 重命名为 `icon16.png`, `icon48.png`, `icon128.png`

### 方法二：使用设计软件

使用 Figma、Photoshop、GIMP 等工具创建：

1. 创建 128x128 像素的主图标
2. 导出为 PNG 格式
3. 使用图片编辑工具调整到 16x16 和 48x48 尺寸

### 方法三：使用命令行（需要 ImageMagick）

如果你有一个源图片（比如 `icon.png`），可以使用 ImageMagick 批量生成：

```bash
# 安装 ImageMagick（macOS）
brew install imagemagick

# 生成不同尺寸
convert icon.png -resize 16x16 icon16.png
convert icon.png -resize 48x48 icon48.png
convert icon.png -resize 128x128 icon128.png
```

## 推荐的图标设计

- **颜色**: 使用与插件主题一致的紫色渐变（#667eea - #764ba2）
- **图案**: 可以是聊天气泡、机器人头像、或 AI 相关的图标
- **风格**: 简洁现代，容易辨识
- **背景**: 建议使用透明背景或纯色背景

## 临时替代方案

如果暂时没有图标，可以使用纯色占位符：

1. 创建一个简单的 SVG 文件
2. 使用在线 SVG 转 PNG 工具转换
3. 或者使用浏览器截图功能创建简单的彩色方块

**注意**: 没有图标文件插件仍然可以正常工作，但在扩展管理页面和工具栏会显示默认图标。

