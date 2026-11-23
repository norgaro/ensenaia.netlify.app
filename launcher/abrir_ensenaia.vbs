' Abre EnsenaIA sin ventana de consola: lanza PowerShell oculto con launcher\lanzador.ps1.
' (Archivo solo ASCII a proposito: la ruta real se calcula al ejecutar.)
Dim sh, fso, carpeta, ps1, args, i
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
carpeta = fso.GetParentFolderName(WScript.ScriptFullName)
ps1 = carpeta & "\lanzador.ps1"
args = ""
For i = 0 To WScript.Arguments.Count - 1
  args = args & " " & WScript.Arguments(i)
Next
sh.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & ps1 & """" & args, 0, False
