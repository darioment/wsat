# SAT Descarga Masiva - Portal Web

Aplicación web completa para la descarga masiva de documentos fiscales del Servicio de Administración Tributaria (SAT) de México.

## Características

- ✅ **Gestión de Certificados FIEL**: Subida segura de certificados .cer y llaves privadas .key
- ✅ **Descarga Masiva**: Integración con el web service del SAT usando @nodecfdi/sat-ws-descarga-masiva
- ✅ **Filtros Avanzados**: Configuración de fechas, tipo de documentos y RFC
- ✅ **Monitoreo en Tiempo Real**: Estado y progreso de las descargas
- ✅ **Historial Completo**: Registro de todas las solicitudes realizadas
- ✅ **Interfaz Moderna**: Diseño responsivo con componentes interactivos
- ✅ **Base de Datos**: Integración con Supabase para persistencia
- ✅ **API REST**: Backend robusto con Express.js

## Tecnologías

### Frontend
- React 18 + TypeScript
- Tailwind CSS para estilos
- Lucide React para iconografía
- Axios para comunicación con API
- Date-fns para manejo de fechas

### Backend
- Node.js + Express
- Multer para subida de archivos
- @nodecfdi/sat-ws-descarga-masiva
- Supabase para base de datos
- Helmet + CORS para seguridad

## Configuración

### 1. Configurar Supabase (Opcional)

Si deseas usar base de datos persistente:

1. Crea un proyecto en [Supabase](https://supabase.com)
2. Copia las variables de entorno
3. Haz clic en "Connect to Supabase" en la interfaz

### 2. Variables de Entorno

Crea un archivo `.env` con:

```env
VITE_SUPABASE_URL=tu_supabase_url
VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

### 3. Ejecutar la Aplicación

```bash
# Instalar dependencias
npm install

# Ejecutar frontend y backend
npm run dev:full

# Solo frontend
npm run dev

# Solo backend
npm run dev:server
```

## Uso

### 1. Subir Certificados FIEL

- Sube tu archivo de certificado (.cer)
- Sube tu llave privada (.key)
- Ingresa tu RFC y contraseña

### 2. Solicitar Descarga

- Configura el rango de fechas (máximo 31 días)
- Selecciona el tipo de documento (emitidos/recibidos)
- Elige el tipo de solicitud (CFDI completos/metadatos)

### 3. Monitorear Progreso

- El estado se actualiza automáticamente cada 5 segundos
- Recibirás una URL de descarga cuando esté listo

## API Endpoints

### POST /api/upload-certificates
Sube certificados FIEL al servidor

### POST /api/request-download
Solicita una nueva descarga masiva

### GET /api/download-status/:requestId
Obtiene el estado de una solicitud específica

### GET /api/downloads
Lista todas las solicitudes de descarga

### GET /api/download/:requestId
Descarga el archivo ZIP con los XMLs

## Seguridad

- Rate limiting (100 requests/15 min)
- Validación de tipos de archivo
- Sanitización de inputs
- Headers de seguridad con Helmet
- Row Level Security en Supabase

## Limitaciones del SAT

- Horario de servicio: 6:00 AM - 10:00 PM
- Máximo 31 días por solicitud
- Archivos disponibles por 48 horas
- Límite de solicitudes simultáneas

## Estructura del Proyecto

```
src/
├── components/          # Componentes React
│   ├── Header.tsx       # Encabezado principal
│   ├── CertificateUpload.tsx  # Subida de certificados
│   ├── DownloadForm.tsx       # Formulario de descarga
│   ├── DownloadStatus.tsx     # Estado de descarga
│   ├── DownloadHistory.tsx    # Historial de descargas
│   └── Dashboard.tsx          # Panel de estadísticas
├── services/           # Servicios API
│   └── api.ts         # Cliente API
├── types/             # Definiciones TypeScript
│   └── index.ts       # Tipos principales
└── App.tsx           # Componente principal

server/
└── index.js          # Servidor Express

supabase/
└── migrations/       # Migraciones de base de datos
    └── create_sat_tables.sql
```

## Contribución

1. Fork el proyecto
2. Crea una rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

## Licencia

Este proyecto es de código abierto bajo la Licencia MIT.