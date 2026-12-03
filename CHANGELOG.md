# Changelog — Kymos Backend

Todos los cambios relevantes de este repositorio se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/).

> **Sincronización con Frontend:** este repositorio comparte prefijo `MAJOR.MINOR` con `Kymos-Frontend` (skill `gestionar-versiones` y `gestionar-repositorios`).

## [Unreleased]

## [0.1.0] - 2026-12-03

### Agregado
- **Estructura base del servidor Kymos** en Node.js 20+ (ESM sin dependencias externas iniciales) con pruebas nativas (`node --test`) (`docs/00 - Inicio del proyecto Backend y arquitectura API base.md`).
- **Configuración y fuente de versión (`src/config.js`):** carga `PORT`, `HOST`, `CORS_ORIGIN` y la versión directamente desde `package.json`.
- **Servicio de récords y ranking (`src/records-service.js`):** lógica desacoplada de validación y ordenamiento del Top 5 migrada para centralizar la autoridad de rankings en el servidor.
- **Servidor HTTP base (`src/server.js`, `src/index.js`):** endpoints `GET /api/health`, `GET /api/records` y `POST /api/records` con soporte CORS para `Kymos-Frontend`.
- **Documentación incremental y control de mejoras** (`docs/` y `docs/mejoras-e-issues.md`).
