@echo off
echo =====================================
echo    コラムス - ゲーム起動
echo =====================================
echo.
echo 開発サーバーを起動しています...
echo ブラウザが自動で開きます（数秒お待ちください）
echo.
echo サーバーを停止するには Ctrl+C を押してください
echo =====================================
echo.

REM ブラウザを遅延起動（サーバーが起動するまで待機）
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:5173"

REM 開発サーバー起動
npm run dev
