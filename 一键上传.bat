@echo off
title dune 一键上传 GitHub
cd /d E:\dune

set "GITEXE=C:\Program Files\Git\bin\git.exe"
set "GIT_TERMINAL_PROMPT=0"

echo ==============================================
echo    dune 一键上传（GitHub Actions 自动出 APK）
echo ==============================================
echo.

"%GITEXE%" add -A

"%GITEXE%" diff --cached --quiet
if %errorlevel%==0 (
    echo 没有发现任何改动，无需上传。
    echo.
    pause
    exit /b 0
)

echo 本次将上传的改动清单：
"%GITEXE%" diff --cached --stat
echo.

set "MSG="
set /p "MSG=请输入本次更新说明（一句话，直接回车自动生成）: "
if not defined MSG set "MSG=dune update %date% %time%"

echo.
echo 正在提交...
"%GITEXE%" commit -m "%MSG%"

echo 正在同步远端最新（防止云端先动）...
"%GITEXE%" pull --rebase
if errorlevel 1 goto pullfail

echo 正在上传到 GitHub...
set /a TRY=0

:pushloop
"%GITEXE%" push
if errorlevel 1 goto waitretry
goto done

:waitretry
set /a TRY=TRY+1
if %TRY% GEQ 4 goto pushfail
echo [网络波动] 10 秒后自动重试（第 %TRY%/3 次）...
timeout /t 10 /nobreak >nul
goto pushloop

:pullfail
echo.
echo [X] 同步云端失败（可能冲突）。建议先备份本地改动再处理。
pause
exit /b 1

:pushfail
echo.
echo [X] 上传失败，已重试远端 3 次。
echo     推送到 GitHub 时常间歇波动，稍后重跑本脚本即可。
pause
exit /b 1

:done
echo.
echo ==============================================
echo    上传成功！GitHub Actions 正在云端编译 APK
echo    到仓库 Actions 页查看构建进度
echo ==============================================
echo.
pause