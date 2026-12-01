@echo off
chcp 65001 >nul
title MATT APP BUGET
cd /d "%~dp0"
echo.
echo   ============================================
echo      MATT APP BUGET - Demarrage en cours...
echo   ============================================
echo.
echo   Le navigateur va s'ouvrir automatiquement.
echo   NE FERME PAS cette fenetre tant que tu utilises l'app.
echo.
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3000"
node server.js
echo.
echo   L'app a ete arretee. Appuie sur une touche pour fermer.
pause >nul
