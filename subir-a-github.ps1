# =====================================================================
# Formativa 4 - Crea el repositorio Git con ramas feature, merges --no-ff,
# tag v1.0.0 y lo sube a GitHub.
#
# ANTES: crear en GitHub un repositorio VACIO llamado formativa4-integracion
#        (sin README, sin .gitignore, sin licencia).
# Uso (PowerShell, dentro de la carpeta formativa4-integracion):
#     powershell -ExecutionPolicy Bypass -File .\subir-a-github.ps1
# =====================================================================
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$remoto = "https://github.com/ludwiglindermann/formativa4-integracion.git"

if (Test-Path .git) { throw "Esta carpeta ya tiene un repositorio Git. No se hizo nada." }

function Feature($rama, $mensaje, [string[]]$rutas) {
    Write-Host "`n=== $rama ===" -ForegroundColor Yellow
    git checkout -q develop
    git checkout -q -b $rama
    git add -- $rutas
    git commit -q -m $mensaje
    git checkout -q develop
    git merge -q --no-ff $rama -m "Merge $rama en develop"
}

git init -q -b main
git add .gitignore README.md scripts postman
git commit -q -m "Estructura inicial: README, scripts Oracle de BIBLIOTECA_MS y coleccion Postman"
git checkout -q -b develop

Feature "feature/arquetipo-docker" "Arquetipo 1.1.0: agrega Dockerfile y .dockerignore a los microservicios generados" @("biblioteca-archetype")
Feature "feature/microservicio-docker-pruebas" "biblioteca-ms 1.1.0: Dockerfile y pruebas unitarias del servicio y del controlador" @("biblioteca-ms")
Feature "feature/frontend-angular" "biblioteca-web: app Angular con CRUD de libros conectado a biblioteca-ms (patron Facade) y pruebas Vitest" @("biblioteca-web")
Feature "feature/docker-compose" "Docker Compose: app web con nginx + microservicio, comunicados por la red de Docker" @("docker-compose.yml", ".env.example", "subir-a-github.ps1")

Write-Host "`n=== develop -> main, tag v1.0.0 ===" -ForegroundColor Yellow
git checkout -q main
git merge -q --no-ff develop -m "Release v1.0.0: Formativa 4 - integracion FrontEnd y BackEnd"
git tag -a v1.0.0 -m "Formativa 4: Angular integrado con biblioteca-ms y Docker"

# Revision de seguridad: nada sensible en Git
$sensibles = git ls-files | Select-String -Pattern "db-local\.properties$|(^|/)wallet/|\.env$|cwallet|ewallet|node_modules"
if ($sensibles) { throw "ATENCION: hay archivos que no deben subirse: $sensibles. No se hizo push." }

git remote add origin $remoto
git push -q -u origin main develop feature/arquetipo-docker feature/microservicio-docker-pruebas feature/frontend-angular feature/docker-compose --tags
Write-Host "`nListo. Repositorio: $remoto" -ForegroundColor Green
git --no-pager log --oneline --graph -15
