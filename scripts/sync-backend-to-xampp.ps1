# Copy cas-lms-backend from this repo into XAMPP htdocs (required for upload/avatar API)
$src = Join-Path $PSScriptRoot "..\cas-lms-backend"
$dest = "C:\xampp\htdocs\cas-lms-backend"

if (-not (Test-Path $src)) {
    Write-Error "Source not found: $src"
    exit 1
}

if (-not (Test-Path "C:\xampp")) {
    Write-Error "XAMPP not found at C:\xampp. Install XAMPP or copy cas-lms-backend manually."
    exit 1
}

New-Item -ItemType Directory -Force -Path $dest | Out-Null
Copy-Item -Path "$src\*" -Destination $dest -Recurse -Force
Write-Host "Synced backend to $dest"
Write-Host "Test upload route: http://localhost/cas-lms-backend/ping"
Write-Host "Then upload avatar from web Settings or mobile More tab."
