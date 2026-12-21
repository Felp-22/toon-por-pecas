# Render final do Stálin 2D: espera 01:00 (janela de render 01:00-08:00), pega vaga só no comando pesado.
$ErrorActionPreference = 'Stop'
$proj = 'C:\Trabalho\producao-nullnuclear\tp-2d-stalin\stalin2d'
$trab = 'C:\Trabalho\producao-nullnuclear\trabalho\2d_stalin'
$ent  = 'C:\Trabalho\producao-nullnuclear\entrega\2d'
$log  = "$trab\noite.log"
function Log($m) { "$(Get-Date -Format 'dd/MM HH:mm:ss') $m" | Out-File $log -Append -Encoding utf8 }
New-Item -ItemType Directory -Force $ent | Out-Null
$alvo = (Get-Date).Date.AddDays($(if ((Get-Date).Hour -ge 1) { 1 } else { 0 })).AddHours(1).AddMinutes(1)
if ((Get-Date).Hour -lt 8 -and (Get-Date).Hour -ge 1) { $alvo = Get-Date }
Log "esperando ate $alvo"
while ((Get-Date) -lt $alvo) { Start-Sleep 30 }
. C:\Users\felip\OpenBot\Shared\render\trava.ps1
Set-Location $proj
try {
  Log 'render: inicio'
  Invoke-VagaRender -Nome 'stalin2d-render' -Bloco { node render.js escala=1 ini=0 fim=64.0333 saida="$trab\video_2d.mp4" *>> "$trab\render.log" }
  if (-not (Test-Path "$trab\video_2d.mp4")) { throw 'video_2d.mp4 nao saiu' }
  Log 'render: ok'
  $env:TRILHA_DE = '4.567'
  Invoke-VagaRender -Nome 'stalin2d-mix' -Bloco { python mix2.py 64.0333 "$trab\mix_2d.wav" "$trab\voz_2d.wav" cues.json *>> "$trab\mix.log" }
  Log 'mix: ok'
  $mp4 = "$ent\vilaoxheroi_stalin_2d.mp4"
  Invoke-VagaRender -Nome 'stalin2d-mux' -Bloco { ffmpeg -v error -y -i "$trab\video_2d.mp4" -i "$trab\mix_2d.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -t 64.0333 -movflags +faststart $mp4 *>> "$trab\mux.log" }
  Log ('md5: ' + (Get-FileHash $mp4 -Algorithm MD5).Hash)
  python C:\Users\felip\OpenBot\Shared\voz\medir_picote.py $mp4 --mix *>> "$trab\picote_mix.log"
  Log 'picote mix: feito'
  Log 'FIM OK'
} catch { Log "FALHOU: $_" }
