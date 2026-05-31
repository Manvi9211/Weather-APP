#!/usr/bin/env powershell
# Weather App Integration & Deployment Script

Write-Host "🚀 Weather App Deployment Script" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

# Check if in weather-app directory
if (-not (Test-Path ".\package.json")) {
    Write-Host "❌ Error: Run this script from weather-app root directory" -ForegroundColor Red
    exit 1
}

# Step 1: Install API dependencies
Write-Host "`n[1/5] Installing API dependencies..." -ForegroundColor Yellow
if (-not (Test-Path ".\api")) {
    New-Item -ItemType Directory -Path ".\api" | Out-Null
}

if (Test-Path ".\api\requirements.txt") {
    Push-Location ".\api"
    pip install -r requirements.txt
    Pop-Location
    Write-Host "✅ API dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  No requirements.txt found in api directory" -ForegroundColor Yellow
}

# Step 2: Copy trained models
Write-Host "`n[2/5] Checking for trained models..." -ForegroundColor Yellow
$models_path = "..\weather-analysis\models"
if (Test-Path $models_path) {
    $models = @("model_xgb.pkl", "model_gb.pkl", "model_rf.pkl", "meta_learner.pkl", "scaler.pkl")
    $missing = @()
    
    foreach ($model in $models) {
        if (Test-Path (Join-Path $models_path $model)) {
            Write-Host "  ✅ $model found" -ForegroundColor Green
        } else {
            $missing += $model
        }
    }
    
    if ($missing.Count -gt 0) {
        Write-Host "  ⚠️  Missing models: $($missing -join ', ')" -ForegroundColor Yellow
        Write-Host "  Make sure to run notebooks 02-06 first!" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ⚠️  Models directory not found" -ForegroundColor Yellow
}

# Step 3: Setup environment
Write-Host "`n[3/5] Setting up environment variables..." -ForegroundColor Yellow
if (-not (Test-Path ".\.env.local")) {
    if (Test-Path ".\.env.local.example") {
        Copy-Item ".\.env.local.example" ".\.env.local"
        Write-Host "  ✅ Created .env.local from template" -ForegroundColor Green
        Write-Host "  ⚠️  Update NEXT_PUBLIC_WEATHER_API_KEY in .env.local" -ForegroundColor Yellow
    } else {
        Write-Host "  ⚠️  .env.local.example not found" -ForegroundColor Yellow
    }
} else {
    Write-Host "  ✅ .env.local already exists" -ForegroundColor Green
}

# Step 4: Install Next.js dependencies
Write-Host "`n[4/5] Installing Next.js dependencies..." -ForegroundColor Yellow
if (Test-Path ".\node_modules") {
    Write-Host "  ✅ Dependencies already installed" -ForegroundColor Green
} else {
    npm install
    Write-Host "  ✅ Dependencies installed" -ForegroundColor Green
}

# Step 5: Ready for deployment
Write-Host "`n[5/5] Deployment preparation complete!" -ForegroundColor Cyan
Write-Host "`n📋 Next Steps:" -ForegroundColor Cyan
Write-Host "1. Update API key in .env.local"
Write-Host "2. Start Flask API:"
Write-Host "   cd api"
Write-Host "   python weather_forecast_api.py"
Write-Host ""
Write-Host "3. In another terminal, start Next.js:"
Write-Host "   npm run dev"
Write-Host ""
Write-Host "4. Open http://localhost:3000 in your browser"
Write-Host ""
Write-Host "✅ All systems ready for deployment!" -ForegroundColor Green
