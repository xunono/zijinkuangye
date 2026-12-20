@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   紫金矿业跨境合规平台 - 本地一键启动
echo ============================================
echo.

node -v >nul 2>nul
if errorlevel 1 (
  echo [错误] 没有找到 Node.js，请先安装 Node.js 22.5 或更高版本。
  echo 下载地址：https://nodejs.org/
  pause
  exit /b 1
)

echo [1/3] 检查依赖...
if not exist "backend\node_modules" (
  echo 正在安装后端依赖，请稍候...
  call npm install --prefix backend --no-audit --no-fund
)
if not exist "frontend\node_modules" (
  echo 正在安装前端依赖，请稍候...
  call npm install --prefix frontend --no-audit --no-fund
)

echo [2/3] 构建前端页面...
call npm run build --prefix frontend

echo [3/3] 启动服务并打开浏览器...
start "" cmd /c "timeout /t 4 >nul & start http://localhost:3001"

echo.
echo 服务地址：http://localhost:3001
echo 后端接口：http://localhost:3001/api/health
echo 演示账号：admin / admin123
echo 关闭服务：按 Ctrl + C
echo.

node backend\index.js
pause
