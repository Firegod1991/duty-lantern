param(
    [string]$MakeNsis = $env:DUTY_LANTERN_MAKENSIS,
    [switch]$SkipInstaller
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$native = Join-Path $root 'native/windows'
$build = Join-Path $root ('native-build/windows/' + [guid]::NewGuid().ToString('N'))
$app = Join-Path $build 'app'
$output = Join-Path $root 'native-build/releases'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$webViewVersion = '1.0.2903.40'
$sdk = Join-Path ([Environment]::GetFolderPath('UserProfile')) ".nuget/packages/microsoft.web.webview2/$webViewVersion"
if (-not (Test-Path -LiteralPath (Join-Path $sdk 'lib/net462/Microsoft.Web.WebView2.Core.dll'))) {
    $toolCache = Join-Path $env:LOCALAPPDATA 'DutyLanternBuild/webview2'
    New-Item -ItemType Directory -Path $toolCache -Force | Out-Null
    $sdk = Join-Path $toolCache $webViewVersion
    $archive = Join-Path $toolCache "$webViewVersion.zip"
    $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$webViewVersion/microsoft.web.webview2.$webViewVersion.nupkg"
    Invoke-WebRequest -Uri $url -OutFile $archive
    Expand-Archive -LiteralPath $archive -DestinationPath $sdk -Force
}

New-Item -ItemType Directory -Path $app, $output -Force | Out-Null
Push-Location -LiteralPath $root
try {
    npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'The app build failed.' }
    Copy-Item -LiteralPath (Join-Path $root 'dist') -Destination (Join-Path $app 'site') -Recurse
    $version = (Get-Content -LiteralPath 'package.json' -Raw | ConvertFrom-Json).version
} finally { Pop-Location }

$png = [IO.File]::ReadAllBytes((Join-Path $root 'docs/icon-192.png'))
$iconPath = Join-Path $app 'lantern.ico'
$iconStream = [IO.BinaryWriter]::new([IO.File]::Create($iconPath))
try {
    $iconStream.Write([uint16]0)
    $iconStream.Write([uint16]1)
    $iconStream.Write([uint16]1)
    $iconStream.Write([byte[]]@(192, 192, 0, 0))
    $iconStream.Write([uint16]1)
    $iconStream.Write([uint16]32)
    $iconStream.Write([uint32]$png.Length)
    $iconStream.Write([uint32]22)
    $iconStream.Write($png)
} finally { $iconStream.Dispose() }

$managed = Join-Path $sdk 'lib/net462'
$core = Join-Path $managed 'Microsoft.Web.WebView2.Core.dll'
$winForms = Join-Path $managed 'Microsoft.Web.WebView2.WinForms.dll'
$loader = Join-Path $sdk 'runtimes/win-x64/native/WebView2Loader.dll'
& $compiler /nologo /target:winexe /platform:x64 /optimize+ /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "/reference:$core" "/reference:$winForms" "/win32icon:$iconPath" "/out:$app/Duty Lantern.exe" (Join-Path $native 'DutyLantern.cs')
if ($LASTEXITCODE -ne 0) { throw 'The Windows app failed to compile.' }
Copy-Item -LiteralPath $core, $winForms, $loader -Destination $app
Copy-Item -LiteralPath (Join-Path $sdk 'LICENSE.txt') -Destination (Join-Path $app 'WebView2-LICENSE.txt')
Copy-Item -LiteralPath (Join-Path $sdk 'NOTICE.txt') -Destination (Join-Path $app 'WebView2-NOTICE.txt')
Write-Output "Windows app: $app"
if ($SkipInstaller) { return }

if (-not $MakeNsis) { $MakeNsis = (Get-Command makensis.exe -ErrorAction SilentlyContinue).Source }
if (-not $MakeNsis -or -not (Test-Path -LiteralPath $MakeNsis -PathType Leaf)) { throw 'Set DUTY_LANTERN_MAKENSIS to the path to makensis.exe.' }

$cleanup = Join-Path $build 'cleanup.nsh'
$uninstall = foreach ($file in Get-ChildItem -LiteralPath $app -Recurse -File) {
    $relative = $file.FullName.Substring($app.Length + 1)
    if ($relative -match '["$]') { throw "Unexpected character in archive path: $relative" }
    'Delete "$INSTDIR\' + $relative + '"'
}
$uninstall += foreach ($directory in Get-ChildItem -LiteralPath $app -Recurse -Directory | Sort-Object { $_.FullName.Length } -Descending) {
    'RMDir "$INSTDIR\' + $directory.FullName.Substring($app.Length + 1) + '"'
}
$uninstall | Set-Content -LiteralPath $cleanup -Encoding ascii
$installer = Join-Path $output 'Duty-Lantern-Setup-x64.exe'
& $MakeNsis /WX /V2 "/DOUTPUT=$installer" "/DRELEASE_FILES=$app" "/DRELEASE_VERSION=$version" "/DCLEANUP=$cleanup" (Join-Path $native 'setup.nsi')
if ($LASTEXITCODE -ne 0) { throw 'NSIS failed to build the installer.' }
Write-Output "Installer: $installer"
