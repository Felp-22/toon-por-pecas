# Roda um comando na fila única de render do PC: espera a trava C:\Trabalho\render-trava.txt sumir e o cs2 fechar,
# cria a trava com o nome do agente, roda em prioridade baixa e apaga a trava ao terminar.
# Uso: powershell -File nucleo/pc/com_trava.ps1 -Comando "node nucleo/quadro.mjs ..." -Nome "agente - caso" [-Pasta C:\Trabalho\toon-por-pecas]
param([string]$Comando, [string]$Nome = 'toon-por-pecas', [string]$Pasta = 'C:\Trabalho\toon-por-pecas', [int]$EsperaMax = 240)
$trava = 'C:\Trabalho\render-trava.txt'
$limite = (Get-Date).AddMinutes($EsperaMax)
while ((Get-Date) -lt $limite) {
  $cs2 = Get-Process cs2 -ErrorAction SilentlyContinue
  if (-not (Test-Path $trava) -and -not $cs2) { break }
  Start-Sleep 15
}
if ((Test-Path $trava) -or (Get-Process cs2 -ErrorAction SilentlyContinue)) { Write-Output 'TRAVA OCUPADA: desisti'; exit 3 }
Set-Content $trava ("$Nome " + (Get-Date -Format s)) -Encoding utf8
try {
  Set-Location $Pasta
  [System.Diagnostics.Process]::GetCurrentProcess().PriorityClass = 'BelowNormal'
  Invoke-Expression $Comando
} finally { Remove-Item $trava -Force -ErrorAction SilentlyContinue }
