param([string]$Subdomain = "gmarket-libreville")
while ($true) {
  Write-Output "$(Get-Date -Format 'HH:mm:ss') tunnel start (subdomain=$Subdomain)"
  npx -y localtunnel --port 5173 --subdomain $Subdomain --print-requests
  Write-Output "$(Get-Date -Format 'HH:mm:ss') tunnel exit code $LASTEXITCODE -> retry in 5s"
  Start-Sleep -Seconds 5
}
