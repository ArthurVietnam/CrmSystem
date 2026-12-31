#ifndef MyAppVersion
  #define MyAppVersion "1.0.0"
#endif

[Setup]
AppId={{8E74E5A9-6C3D-4F2B-9A14-7D3B2105C8F1}
AppName=DniestrCRM POS
AppVersion={#MyAppVersion}
AppPublisher=DniestrCRM
AppPublisherURL=https://muntyandev.ru
DefaultDirName={localappdata}\Programs\DniestrCRM-POS
DefaultGroupName=DniestrCRM POS
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir=build\installer
OutputBaseFilename=DniestrCRM-POS-Setup
SetupIconFile=windows\runner\resources\app_icon.ico
UninstallDisplayIcon={app}\dniestr_pos.exe
Compression=lzma2/max
SolidCompression=yes
WizardStyle=modern
CloseApplications=yes
CloseApplicationsFilter=dniestr_pos.exe
RestartApplications=yes
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "russian"; MessagesFile: "compiler:Languages\Russian.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "build\windows\x64\runner\Release\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\DniestrCRM POS"; Filename: "{app}\dniestr_pos.exe"
Name: "{group}\Uninstall DniestrCRM POS"; Filename: "{uninstallexe}"
Name: "{autodesktop}\DniestrCRM POS"; Filename: "{app}\dniestr_pos.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\dniestr_pos.exe"; Description: "{cm:LaunchProgram,DniestrCRM POS}"; Flags: nowait postinstall skipifsilent
