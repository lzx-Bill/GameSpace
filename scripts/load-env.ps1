$envFile = Join-Path (Split-Path $PSScriptRoot -Parent) ".env"
if (-not (Test-Path $envFile)) {
    throw "Missing .env. Copy .env.example to .env and replace JWT_SECRET."
}

Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]*)=(.*)$') {
        [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
}

if (-not $env:JWT_SECRET -or $env:JWT_SECRET -like 'replace-*') {
    throw "JWT_SECRET must be replaced with a Base64-encoded 32-byte secret."
}
