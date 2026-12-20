@echo off
TITLE VIBE Platform - Stop Services
cd /d "%~dp0"

echo [*] Stopping VIBE Backend (port 5000) and Frontend (port 5173)...

powershell -NoProfile -Command ^
  "$ports = @(5000, 5173); " ^
  "$killed = @(); " ^
  "foreach ($port in $ports) { " ^
  "  $lines = netstat -ano | Select-String (':' + $port + '\s+.*LISTENING\s+(\d+)'); " ^
  "  foreach ($line in $lines) { " ^
  "    if ($line -match 'LISTENING\s+(\d+)$') { " ^
  "      $procId = [int]$matches[1]; " ^
  "      if ($procId -gt 0 -and -not ($killed -contains $procId)) { " ^
  "        taskkill /F /T /PID $procId | Out-Null; " ^
  "        $killed += $procId; " ^
  "        Write-Host ('[OK] Stopped process tree PID ' + $procId + ' (port ' + $port + ')'); " ^
  "      } " ^
  "    } " ^
  "  } " ^
  "} " ^
  "$hidden = Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*run.bat*--hidden*' -or $_.CommandLine -like '*concurrently*vibe*' }; " ^
  "foreach ($p in $hidden) { " ^
  "  if ($p.ProcessId -and -not ($killed -contains $p.ProcessId)) { " ^
  "    taskkill /F /T /PID $p.ProcessId | Out-Null; " ^
  "    $killed += $p.ProcessId; " ^
  "    Write-Host ('[OK] Stopped launcher PID ' + $p.ProcessId); " ^
  "  } " ^
  "} " ^
  "if ($killed.Count -eq 0) { Write-Host '[i] No running VIBE backend or frontend processes found.' }"

timeout /t 2 /nobreak >nul
