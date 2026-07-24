# Setup Git and Push to GitHub

Write-Host "Initializing local git repository..." -ForegroundColor Cyan
git init

Write-Host "Adding remote origin..." -ForegroundColor Cyan
git remote add origin https://github.com/Haramfatimamurad/E-learning-Platfomr.git

Write-Host "Checking out main branch..." -ForegroundColor Cyan
git checkout -b main

Write-Host "Staging files (respecting .gitignore)..." -ForegroundColor Cyan
git add .

Write-Host "Creating initial commit..." -ForegroundColor Cyan
git commit -m "Initial commit"

Write-Host "Pushing to GitHub (main branch)..." -ForegroundColor Cyan
git push -u origin main

Write-Host "Done! Your codebase has been pushed to GitHub." -ForegroundColor Green
