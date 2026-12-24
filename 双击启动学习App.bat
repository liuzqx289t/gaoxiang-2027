@echo off
chcp 65001 >nul
title 高项通关宝 2027 - 软考高级学习App（含自然人声播客引擎）

echo ========================================================
echo    高项通关宝 2027 · PWA + 自然人声双人播客服务 正在启动
echo ========================================================
echo.

cd /d "%~dp0gaoxiang-app"

if not exist "node_modules" (
  echo [1/3] 首次启动正在安装依赖，请稍候...
  call npm install
)

if not exist "dist\index.html" (
  echo [2/3] 正在构建生产版 PWA 应用...
  call npm run build
)

echo [3/3] 启动本地学习与 AI 神经人声播客服务（端口 4173）...
echo   * 使用期间请勿关闭本窗口，学习结束后直接关闭即可 *
echo.

start "" "http://localhost:4173"
node server.mjs
pause
