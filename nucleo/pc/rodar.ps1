# Roda no PC: espera a vez (fila única), desempacota o pacote vindo da nuvem por cima da cópia de trabalho e executa um comando na raiz [I-20].
# Uso: powershell -ExecutionPolicy Bypass -File rodar.ps1 -Pacote <tar.gz> -Raiz <pasta do repositório> -Comando "node nucleo/quadro.mjs pagina=... saida=..."
param([string]$Pacote, [string]$Raiz, [string]$Comando, [int]$Porta = 8790)
$ErrorActionPreference = 'Stop'
$trava = Join-Path (Split-Path $Raiz) 'render.trava'
$limite = (Get-Date).AddMinutes(10)
while ((Test-Path $trava) -and ((Get-Date) -lt $limite)) {
  if (((Get-Date) - (Get-Item $trava).LastWriteTime).TotalMinutes -gt 5) { Remove-Item $trava -Force; break }
  Start-Sleep -Milliseconds 500 }
Set-Content $trava $Pacote
try {
  Set-Location $Raiz
  tar -xzf $Pacote -C $Raiz
  $env:PORTA = "$Porta"
  $env:FFMPEG = (Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Recurse -Filter ffmpeg.exe -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
  $aberto = $false; try { $aberto = (Test-NetConnection localhost -Port $Porta -WarningAction SilentlyContinue).TcpTestSucceeded } catch {}
  if (-not $aberto) { Start-Process python -ArgumentList '-m','http.server',"$Porta" -WorkingDirectory $Raiz -WindowStyle Hidden | Out-Null; Start-Sleep 2 }
  Invoke-Expression $Comando
} finally { Remove-Item $trava -Force -ErrorAction SilentlyContinue }
