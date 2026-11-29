param(
    [string]$SdkRoot = $env:ANDROID_HOME,
    [string]$Keystore = $env:DUTY_LANTERN_ANDROID_KEYSTORE,
    [string]$KeyAlias = 'duty-lantern'
)

$ErrorActionPreference = 'Stop'
if (-not $SdkRoot) { throw 'Set ANDROID_HOME or provide -SdkRoot.' }
if (-not $Keystore -or -not (Test-Path -LiteralPath $Keystore -PathType Leaf)) { throw 'Provide the Android signing keystore from outside the repository.' }
if (-not $env:DUTY_LANTERN_ANDROID_PASSWORD) { throw 'Set DUTY_LANTERN_ANDROID_PASSWORD in this shell before building.' }

$root = Split-Path -Parent $PSScriptRoot
$native = Join-Path $root 'native/android'
$build = Join-Path $root ('native-build/android/' + [guid]::NewGuid().ToString('N'))
$output = Join-Path $root 'native-build/releases'
$androidJar = Get-ChildItem -LiteralPath (Join-Path $SdkRoot 'platforms') -Filter android.jar -Recurse -File |
    Where-Object { $_.DirectoryName -match 'android-36$' } | Select-Object -First 1 -ExpandProperty FullName
$aapt = Get-ChildItem -LiteralPath (Join-Path $SdkRoot 'build-tools') -Filter aapt2.exe -Recurse -File |
    Where-Object { $_.DirectoryName -match '(36\.0\.0|android-16)$' } | Select-Object -First 1
if (-not $androidJar -or -not $aapt) { throw 'Install Android SDK Platform 36 and Build Tools 36.0.0.' }
$sdk = $aapt.DirectoryName

$icons = Join-Path $build 'res/mipmap-xxxhdpi'
$assets = Join-Path $build 'assets'
$classes = Join-Path $build 'classes'
$dex = Join-Path $build 'dex'
New-Item -ItemType Directory -Path $icons, $assets, $classes, $dex, $output -Force | Out-Null
Push-Location -LiteralPath $root
try {
    npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'The app build failed.' }
} finally { Pop-Location }
Copy-Item -LiteralPath (Join-Path $root 'docs/icon-192.png') -Destination (Join-Path $icons 'lantern.png')
Copy-Item -LiteralPath (Join-Path $root 'dist') -Destination (Join-Path $assets 'site') -Recurse

$compiled = Join-Path $build 'res.zip'
$unsigned = Join-Path $build 'unsigned.apk'
$aligned = Join-Path $build 'aligned.apk'
$signed = Join-Path $output 'Duty-Lantern-Android.apk'
& $aapt.FullName compile --dir (Join-Path $build 'res') -o $compiled
if ($LASTEXITCODE -ne 0) { throw 'Android resources failed to compile.' }
& $aapt.FullName link -I $androidJar --manifest (Join-Path $native 'AndroidManifest.xml') -o $unsigned $compiled
if ($LASTEXITCODE -ne 0) { throw 'The Android package failed to link.' }
& javac.exe -encoding UTF-8 -source 8 -target 8 -classpath $androidJar -d $classes (Join-Path $native 'MainActivity.java')
if ($LASTEXITCODE -ne 0) { throw 'The Android app failed to compile.' }
$javaClasses = @(Get-ChildItem -LiteralPath $classes -Recurse -Filter '*.class' -File | ForEach-Object FullName)
& (Join-Path $sdk 'd8.bat') --lib $androidJar --min-api 26 --output $dex @javaClasses
if ($LASTEXITCODE -ne 0) { throw 'The Android app failed DEX conversion.' }
# jar keeps forward slashes in APK asset paths on Windows.
& jar.exe --update --file $unsigned -C $dex classes.dex -C $build assets
if ($LASTEXITCODE -ne 0) { throw 'Could not add the app code and assets to the Android package.' }
$entries = & jar.exe --list --file $unsigned
if ($LASTEXITCODE -ne 0 -or $entries -notcontains 'assets/site/index.html' -or $entries -notcontains 'assets/site/fonts/dm-sans.woff2') {
    throw 'The Android package is missing its offline assets.'
}
& (Join-Path $sdk 'zipalign.exe') -f 4 $unsigned $aligned
if ($LASTEXITCODE -ne 0) { throw 'The Android package failed alignment.' }
& (Join-Path $sdk 'apksigner.bat') sign --ks $Keystore --ks-key-alias $KeyAlias --ks-pass 'env:DUTY_LANTERN_ANDROID_PASSWORD' --key-pass 'env:DUTY_LANTERN_ANDROID_PASSWORD' --out $signed $aligned
if ($LASTEXITCODE -ne 0) { throw 'The Android package failed signing.' }
& (Join-Path $sdk 'apksigner.bat') verify --verbose --print-certs $signed
if ($LASTEXITCODE -ne 0) { throw 'The Android package signature is invalid.' }
Write-Output "APK: $signed"
