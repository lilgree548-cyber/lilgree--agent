Target amd64-unicode
!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "WinVer.nsh"

Name "LilGree"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\LilGree"
RequestExecutionLevel user
SetCompressor lzma
SetCompressorDictSize 16
ShowInstDetails nevershow
ShowUninstDetails nevershow
VIProductVersion "0.3.0.0"
VIAddVersionKey "ProductName" "LilGree"
VIAddVersionKey "FileDescription" "LilGree Setup (Windows x64)"
VIAddVersionKey "FileVersion" "0.3.0"
VIAddVersionKey "ProductVersion" "0.3.0"
VIAddVersionKey "LegalCopyright" "LilGree contributors"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\LilGree"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TEXT "LilGree 将安装到当前用户的电脑账户。已内置 Qwen3-1.7B 免费本地模型和运行环境，无需管理员权限。$\r$\n$\r$\n如已启动旧版本，请在安装前先关闭它。对话、文件和设置单独保存在本机。"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION Launch
!define MUI_FINISHPAGE_RUN_TEXT "启动 LilGree"
!define MUI_FINISHPAGE_TEXT "从桌面或开始菜单打开 LilGree。使用期间请保留终端窗口。按 Ctrl+C 停止本地服务。"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "SimpChinese"

Function .onInit
  ${IfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "需要 Windows 10 或更高版本。" /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Function Launch
  ExecShell "open" "$SMPROGRAMS\LilGree.lnk"
FunctionEnd

Section "LilGree"
  SetShellVarContext current
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\LilGree"
  SetOutPath "$INSTDIR\app"
  File /r /x model.gguf "${STAGE}\*"
  SetOutPath "$INSTDIR\app\runtime\offline"
  SetCompress off
  File "${STAGE}\runtime\offline\model.gguf"
  SetCompress auto
  SetOutPath "$INSTDIR\app"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\LilGree.lnk" "$INSTDIR\app\runtime\node.exe" '"$INSTDIR\app\windows.js"' "$INSTDIR\app\runtime\node.exe"
  CreateShortcut "$DESKTOP\LilGree.lnk" "$INSTDIR\app\runtime\node.exe" '"$INSTDIR\app\windows.js"' "$INSTDIR\app\runtime\node.exe"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "LilGree"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "0.3.0"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\app\runtime\node.exe"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\LilGree"
  IfFileExists "$INSTDIR\app\windows.js" +2
    Abort
  Delete "$DESKTOP\LilGree.lnk"
  Delete "$SMPROGRAMS\LilGree.lnk"
  DeleteRegKey HKCU "${UNKEY}"
  RMDir /r "$INSTDIR\app"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
