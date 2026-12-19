# Makes the small card photos the shop loads first (assets/images/photos/thumbs/<id>.jpg).
# Run this after adding or replacing a product photo, then run: node tools/generate-assets.js
param([int]$size = 480, [long]$quality = 80)
Add-Type -AssemblyName System.Drawing
$photos = Join-Path $PSScriptRoot '..\assets\images\photos'
$out = Join-Path $photos 'thumbs'
New-Item -ItemType Directory -Force $out | Out-Null
$ids = [regex]::Matches((Get-Content (Join-Path $PSScriptRoot 'generate-assets.js') -Raw -Encoding UTF8), "(?m)^\s*P\('([\w-]+)'") | ForEach-Object { $_.Groups[1].Value }
$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$par = New-Object System.Drawing.Imaging.EncoderParameters 1
$par.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), $quality
$n = 0
foreach ($id in $ids) {
  $src = Join-Path $photos "$id.jpg"
  if (-not (Test-Path $src)) { continue }
  $im = [System.Drawing.Image]::FromFile((Resolve-Path $src))
  # Centre-crop to a square, the same way the cards do.
  $s = [math]::Min($im.Width, $im.Height)
  $b = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $from = New-Object System.Drawing.Rectangle ([int](($im.Width - $s) / 2)), ([int](($im.Height - $s) / 2)), $s, $s
  $g.DrawImage($im, (New-Object System.Drawing.Rectangle 0, 0, $size, $size), $from, [System.Drawing.GraphicsUnit]::Pixel)
  $b.Save((Join-Path $out "$id.jpg"), $enc, $par)
  $g.Dispose(); $b.Dispose(); $im.Dispose(); $n++
}
"$n thumbnails written"
