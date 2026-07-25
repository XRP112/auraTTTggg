$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, 5500)
$listener.Start()
Write-Host "AURA Localhost Server running at http://localhost:5500/"

$root = "c:\Users\tofa7a\Desktop\aura.t"

while ($true) {
    try {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        $reader = New-Object System.IO.StreamReader($stream)
        
        $requestLine = $reader.ReadLine()
        if ([string]::IsNullOrEmpty($requestLine)) { $client.Close(); continue }
        
        $parts = $requestLine.Split(' ')
        if ($parts.Length -lt 2) { $client.Close(); continue }
        
        $url = $parts[1]
        if ($url -eq "/") { $url = "/index.html" }
        $urlPath = $url.Split('?')[0].Split('#')[0]
        
        $file = Join-Path $root $urlPath.TrimStart('/')
        
        if (Test-Path $file -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($file)
            $mime = "text/plain"
            if ($file.EndsWith(".html")) { $mime = "text/html; charset=utf-8" }
            elseif ($file.EndsWith(".css")) { $mime = "text/css; charset=utf-8" }
            elseif ($file.EndsWith(".js")) { $mime = "text/javascript; charset=utf-8" }
            elseif ($file.EndsWith(".png")) { $mime = "image/png" }

            $header = "HTTP/1.1 200 OK`r`nContent-Type: $mime`r`nContent-Length: $($bytes.Length)`r`nAccess-Control-Allow-Origin: *`r`nConnection: close`r`n`r`n"
            $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($header)
            
            $stream.Write($headerBytes, 0, $headerBytes.Length)
            $stream.Write($bytes, 0, $bytes.Length)
        } else {
            $notFound = "HTTP/1.1 404 Not Found`r`nContent-Length: 0`r`nConnection: close`r`n`r`n"
            $notFoundBytes = [System.Text.Encoding]::UTF8.GetBytes($notFound)
            $stream.Write($notFoundBytes, 0, $notFoundBytes.Length)
        }
        $stream.Flush()
        $client.Close()
    } catch {
        # continue loop
    }
}
