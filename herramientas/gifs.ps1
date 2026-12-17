param(
  [Parameter(Mandatory)][ValidateSet('separar','incrustar')][string]$Modo,
  [Parameter(Mandatory)][string]$Entrada,
  [Parameter(Mandatory)][string]$Salida
)
# separar:   cambia los GIF incrustados (base64) por enlaces a gifs/*.gif  -> versión web liviana
# incrustar: cambia los enlaces gifs/*.gif por el GIF en base64           -> archivo .html para descargar
$ErrorActionPreference = 'Stop'
$enc = New-Object System.Text.UTF8Encoding($false)
$raiz = Split-Path -Parent $PSScriptRoot
$t = [IO.File]::ReadAllText($Entrada, $enc)
foreach ($g in Get-ChildItem (Join-Path $raiz 'gifs') -Filter *.gif) {
  $dato = "data:image/gif;base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes($g.FullName))
  $ruta = "gifs/" + $g.Name
  if ($Modo -eq 'separar') { $de = "src:'$dato'"; $a = "src:'$ruta'" } else { $de = "src:'$ruta'"; $a = "src:'$dato'" }
  $i = $t.IndexOf($de, [StringComparison]::Ordinal); $n = if ($i -lt 0) { 0 } elseif ($t.IndexOf($de, $i + 1, [StringComparison]::Ordinal) -ge 0) { 2 } else { 1 }
  if ($n -ne 1) { throw "$($g.Name): se esperaba 1 coincidencia y hay $n" }
  $t = $t.Substring(0, $i) + $a + $t.Substring($i + $de.Length)
  "$($g.Name) listo"
}
[IO.File]::WriteAllText($Salida, $t, $enc)
"{0}: {1:N1} MB" -f (Split-Path -Leaf $Salida), ((Get-Item $Salida).Length / 1MB)
