# Changelog — Kymos Backend

Todos los cambios relevantes de este repositorio se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/).

> **Sincronización con Frontend:** este repositorio comparte prefijo `MAJOR.MINOR` con `Kymos-Frontend` (skill `gestionar-versiones` y `gestionar-repositorios`).

## [Unreleased]

### Agregado
- **Adaptador serverless para Vercel (`#007`, `api/index.js`, `vercel.json`):** `createRequestHandler()` en `src/app.js`, endpoint informativo `GET /`, soporte transparente de `req.body` en `readJsonBody` y pruebas unitarias del handler serverless (`docs/03 - Adaptador serverless Vercel para despliegue continuo.md`).
- **Arquitectura modular y sistema de seguimiento (`src/` y `docs/`):** separación en `config/`, `http/` (`cors`, `responses`, `router`), `modules/health/` y `app.js`, más `docs/README.md`, `docs/arquitectura-modular.md`, `docs/tareas-pendientes.md` y `docs/bugs-y-errores.md` (`docs/02 - Arquitectura modular y sistema de seguimiento de Backend.md`).
- Carga automática de `.env` (`src/config/env.js`), plantilla `.env.example` y guía de arquitectura **Supabase + Schemas** (`dev` / `develop` / `public`) en `docs/guia-base-de-datos-supabase.md` (`docs/01 - Limpieza de base arcade y preparación para Supabase.md`).

### Cambiado
- `GET /api/health` ahora informa el `schema` de base de datos activo y habilita cabecera `Authorization` en CORS para futuros tokens JWT de Supabase Auth.

### Eliminado
- Servicio en memoria `src/records-service.js` y endpoints `/api/records` heredados del prototipo arcade 2D anterior.

## [0.1.0] - 2026-12-03

### Agregado
- **Estructura base del servidor Kymos** en Node.js 20+ (ESM sin dependencias externas iniciales) con pruebas nativas (`node --test`) (`docs/00 - Inicio del proyecto Backend y arquitectura API base.md`).
- **Configuración y fuente de versión (`src/config.js`):** carga `PORT`, `HOST`, `CORS_ORIGIN` y la versión directamente desde `package.json`.
- **Servicio de récords y ranking (`src/records-service.js`):** lógica desacoplada de validación y ordenamiento del Top 5 migrada para centralizar la autoridad de rankings en el servidor.
- **Servidor HTTP base (`src/server.js`, `src/index.js`):** endpoints `GET /api/health`, `GET /api/records` y `POST /api/records` con soporte CORS para `Kymos-Frontend`.
- **Documentación incremental y control de mejoras** (`docs/` y `docs/mejoras-e-issues.md`).
