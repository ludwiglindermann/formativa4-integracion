# =====================================================================
# Formativa 5 (Semana 7) - Sube los cambios a GitHub con ramas feature,
# merges --no-ff y el tag v1.1.0.
# Uso (PowerShell, dentro de la carpeta formativa4-integracion):
#     powershell -ExecutionPolicy Bypass -File .\actualizar-semana7.ps1
# =====================================================================
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Feature($rama, $mensaje, [string[]]$rutas) {
    Write-Host "`n=== $rama ===" -ForegroundColor Yellow
    git checkout -q develop
    git checkout -q -b $rama
    git add -A -- $rutas
    git commit -q -m $mensaje
    git checkout -q develop
    git merge -q --no-ff $rama -m "Merge $rama en develop"
}

git checkout -q main
git pull -q

Feature "feature/pruebas-karma-sonarqube" "FrontEnd: pruebas con Karma + Jasmine (68 casos, cobertura 100% lineas / 96% ramas), Istanbul y configuracion de SonarQube" @("biblioteca-web", "docker-compose.sonarqube.yml")
Feature "feature/mejoras-feedback" "Mejoras del feedback: mismas validaciones en Angular y Spring Boot, Postman verifica PUT y 404 tras DELETE, healthcheck en Docker Compose" @("biblioteca-ms", "postman", "docker-compose.yml", "README.md", "actualizar-semana7.ps1")

Write-Host "`n=== develop -> main, tag v1.1.0 ===" -ForegroundColor Yellow
git checkout -q main
git merge -q --no-ff develop -m "Release v1.1.0: Formativa 5 - pruebas unitarias y cobertura con SonarQube"
git tag -a v1.1.0 -m "Formativa 5: Karma, Istanbul y SonarQube en el FrontEnd (cobertura sobre 80%)"

$sensibles = git ls-files | Select-String -Pattern "db-local\.properties$|(^|/)wallet/|\.env$|cwallet|ewallet|node_modules|coverage/|\.scannerwork"
if ($sensibles) { throw "ATENCION: hay archivos que no deben subirse: $sensibles. No se hizo push." }

git push -q origin main develop feature/pruebas-karma-sonarqube feature/mejoras-feedback --tags
Write-Host "`nListo." -ForegroundColor Green
git --no-pager log --oneline --graph -8
