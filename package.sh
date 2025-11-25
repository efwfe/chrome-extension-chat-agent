#!/bin/bash

# Chrome Extension 打包脚本

echo "🚀 开始打包 Chat Agent Extension..."

# 创建临时目录
TEMP_DIR="dist"
ZIP_NAME="chat-agent-v1.0.0.zip"

# 清理旧的构建
if [ -d "$TEMP_DIR" ]; then
    echo "🧹 清理旧的构建文件..."
    rm -rf "$TEMP_DIR"
fi

# 创建打包目录
mkdir -p "$TEMP_DIR"

# 复制文件
echo "📦 复制扩展文件..."
cp manifest.json "$TEMP_DIR/"
cp background.js "$TEMP_DIR/"
cp content.js "$TEMP_DIR/"
cp content.css "$TEMP_DIR/"
cp options.html "$TEMP_DIR/"
cp options.js "$TEMP_DIR/"
cp popup.html "$TEMP_DIR/"
cp popup.js "$TEMP_DIR/"

# 复制图标（如果存在）
if [ -d "icons" ]; then
    echo "🎨 复制图标文件..."
    mkdir -p "$TEMP_DIR/icons"
    cp -r icons/*.png "$TEMP_DIR/icons/" 2>/dev/null || echo "⚠️  警告: 未找到图标文件，请运行 create-icons.html 生成图标"
fi

# 创建 ZIP 文件
echo "🗜️  创建 ZIP 压缩包..."
cd "$TEMP_DIR"
zip -r "../$ZIP_NAME" . -x "*.DS_Store"
cd ..

echo "✅ 打包完成！"
echo "📂 输出文件: $ZIP_NAME"
echo ""
echo "📝 下一步:"
echo "   1. 访问 https://chrome.google.com/webstore/devconsole"
echo "   2. 上传 $ZIP_NAME"
echo "   3. 填写扩展信息并提交审核"
echo ""
echo "💡 测试安装:"
echo "   1. 访问 chrome://extensions/"
echo "   2. 开启开发者模式"
echo "   3. 点击 '加载已解压的扩展程序'"
echo "   4. 选择 '$TEMP_DIR' 目录"

