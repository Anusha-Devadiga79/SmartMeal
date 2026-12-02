@echo off
echo =============================================
echo   SmartMeal - Your Kitchen, Your Recipes
echo =============================================
echo.
echo Installing dependencies...
cd frontend
npm install
echo.
echo Starting development server...
echo App will open at: http://localhost:5173
echo.
npm run dev
pause
+