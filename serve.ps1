param(
  [string]$Root = "C:\Users\ASUS\OneDrive\Desktop\Codex",
  [int]$Port = 5500
)

$encoding = [System.Text.Encoding]::UTF8
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Parse('127.0.0.1'), $Port)
$listener.Start()

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()

    try {
      $stream = $client.GetStream()
      $reader = [System.IO.StreamReader]::new($stream, $encoding, $false, 1024, $true)
      $requestLine = $reader.ReadLine()

      if ([string]::IsNullOrWhiteSpace($requestLine)) {
        $client.Close()
        continue
      }

      while (($line = $reader.ReadLine()) -ne $null -and $line -ne '') {
        # Consume request headers.
      }

      $parts = $requestLine.Split(' ')
      $requestPath = if ($parts.Length -ge 2) { $parts[1] } else { '/' }
      $requestPath = [System.Uri]::UnescapeDataString(($requestPath -split '\?')[0]).TrimStart('/')

      if ([string]::IsNullOrWhiteSpace($requestPath)) {
        $requestPath = 'index.html'
      }

      $safePath = $requestPath -replace '/', '\\'
      $filePath = Join-Path $Root $safePath

      if (Test-Path -LiteralPath $filePath -PathType Leaf) {
        $body = [System.IO.File]::ReadAllBytes($filePath)
        $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
        $contentType = switch ($ext) {
          '.html' { 'text/html; charset=utf-8' }
          '.css'  { 'text/css; charset=utf-8' }
          '.js'   { 'application/javascript; charset=utf-8' }
          '.json' { 'application/json; charset=utf-8' }
          default { 'application/octet-stream' }
        }

        $header = "HTTP/1.1 200 OK`r`nContent-Type: $contentType`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
        $headerBytes = $encoding.GetBytes($header)
        $stream.Write($headerBytes, 0, $headerBytes.Length)
        $stream.Write($body, 0, $body.Length)
      }
      else {
        $bodyText = 'Not Found'
        $bodyBytes = $encoding.GetBytes($bodyText)
        $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($bodyBytes.Length)`r`nConnection: close`r`n`r`n"
        $headerBytes = $encoding.GetBytes($header)
        $stream.Write($headerBytes, 0, $headerBytes.Length)
        $stream.Write($bodyBytes, 0, $bodyBytes.Length)
      }

      $stream.Flush()
    }
    finally {
      $client.Close()
    }
  }
}
finally {
  $listener.Stop()
}
