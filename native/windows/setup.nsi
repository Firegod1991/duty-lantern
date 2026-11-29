Unicode True
Name "Duty Lantern"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\Duty Lantern"
InstallDirRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma
Icon "${RELEASE_FILES}\lantern.ico"
UninstallIcon "${RELEASE_FILES}\lantern.ico"
VIProductVersion "${RELEASE_VERSION}.0"
VIAddVersionKey "ProductName" "Duty Lantern"
VIAddVersionKey "CompanyName" "Duty Lantern"
VIAddVersionKey "FileDescription" "Duty Lantern setup"
VIAddVersionKey "FileVersion" "${RELEASE_VERSION}"
VIAddVersionKey "LegalCopyright" "Duty Lantern"

!include "x64.nsh"
!include "MUI2.nsh"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Duty Lantern.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Duty Lantern needs 64-bit Windows."
    Abort
  ${EndIf}
FunctionEnd

Section "Install"
  SetOutPath "$INSTDIR"
  File /r "${RELEASE_FILES}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$SMPROGRAMS\Duty Lantern.lnk" "$INSTDIR\Duty Lantern.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "DisplayName" "Duty Lantern"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "Publisher" "Duty Lantern"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "DisplayVersion" "${RELEASE_VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "DisplayIcon" "$INSTDIR\Duty Lantern.exe,0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "URLInfoAbout" "https://github.com/Firegod1991/duty-lantern"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern" "NoRepair" 1
SectionEnd

Section "Uninstall"
  !include "${CLEANUP}"
  Delete "$INSTDIR\Uninstall.exe"
  Delete "$SMPROGRAMS\Duty Lantern.lnk"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Duty Lantern"
  RMDir "$INSTDIR"
SectionEnd
