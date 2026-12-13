# Desenha cada página de um PDF numa imagem PNG, com o leitor de PDF que já vem no Windows. Serve para
# olhar a ficha em PDF (src/themes/arkham/sheet-pdf.js) depois de mexer nela. Uso, na pasta do projeto:
#   powershell -ExecutionPolicy Bypass -File tools/ver-pdf.ps1 -Pdf ficha.pdf -Saida pagina.png
# gera pagina-1.png, pagina-2.png…
param([Parameter(Mandatory)][string]$Pdf, [Parameter(Mandatory)][string]$Saida, [uint32]$Largura = 1190)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]

# O Windows responde depois ("async"): estas duas funções esperam a resposta.
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$withResult = $asTask | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$noResult = $asTask | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
function Wait-Result($call, $type) { $task = $withResult.MakeGenericMethod($type).Invoke($null, @($call)); $task.Wait(); $task.Result }
function Wait-Done($call) { $noResult.Invoke($null, @($call)).Wait() }

$file = Wait-Result ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Resolve-Path $Pdf).Path)) ([Windows.Storage.StorageFile])
$doc = Wait-Result ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$base = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Saida) -replace '\.png$', ''
for ($i = 0; $i -lt $doc.PageCount; $i++) {
  $image = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
  $options = New-Object Windows.Data.Pdf.PdfPageRenderOptions
  $options.DestinationWidth = $Largura
  Wait-Done ($doc.GetPage($i).RenderToStreamAsync($image, $options))
  $from = [System.IO.WindowsRuntimeStreamExtensions]::AsStream($image)
  $from.Position = 0
  $to = [IO.File]::Create("$base-$($i + 1).png")
  $from.CopyTo($to)
  $to.Close()
  "$base-$($i + 1).png"
}
