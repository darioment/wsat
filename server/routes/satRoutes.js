import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { SatWebService } from '../services/satService.js';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configuración de Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + extension);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.cer', '.key'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no válido. Solo se permiten archivos .cer y .key'));
    }
  }
});

// Subir certificados FIEL
router.post('/upload-certificates', upload.fields([
  { name: 'certificate', maxCount: 1 },
  { name: 'privateKey', maxCount: 1 }
]), async (req, res) => {
  try {
    const { rfc, password } = req.body;
    const certificateFile = req.files?.certificate?.[0];
    const privateKeyFile = req.files?.privateKey?.[0];

    if (!certificateFile || !privateKeyFile) {
      return res.status(400).json({ 
        error: 'Se requieren ambos archivos: certificado (.cer) y llave privada (.key)' 
      });
    }

    if (!rfc || !password) {
      return res.status(400).json({ 
        error: 'RFC y contraseña son obligatorios' 
      });
    }

    // Validar certificados FIEL
    const isValid = SatWebService.validateFiel(
      certificateFile.path, 
      privateKeyFile.path, 
      password
    );

    if (!isValid) {
      // Limpiar archivos si la validación falla
      fs.unlinkSync(certificateFile.path);
      fs.unlinkSync(privateKeyFile.path);
      
      return res.status(400).json({ 
        error: 'Los certificados FIEL no son válidos o la contraseña es incorrecta' 
      });
    }

    // Obtener información del certificado
    const fielInfo = SatWebService.getFielInfo(
      certificateFile.path, 
      privateKeyFile.path, 
      password
    );

    if (!fielInfo) {
      return res.status(400).json({ 
        error: 'No se pudo obtener información del certificado FIEL' 
      });
    }

    // Verificar que el RFC coincida
    if (fielInfo.rfc !== rfc) {
      fs.unlinkSync(certificateFile.path);
      fs.unlinkSync(privateKeyFile.path);
      
      return res.status(400).json({ 
        error: `El RFC del certificado (${fielInfo.rfc}) no coincide con el RFC proporcionado (${rfc})` 
      });
    }

    // Guardar información en base de datos
    if (supabase) {
      const { data, error } = await supabase
        .from('certificates')
        .insert({
          rfc: fielInfo.rfc,
          certificate_path: certificateFile.path,
          private_key_path: privateKeyFile.path,
          legal_name: fielInfo.legalName,
          valid_from: fielInfo.validFrom,
          valid_to: fielInfo.validTo,
          serial_number: fielInfo.serialNumber,
          uploaded_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Error guardando certificado:', error);
      }
    }

    res.json({
      message: 'Certificados FIEL validados y subidos exitosamente',
      certificateId: certificateFile.filename,
      fielInfo: {
        rfc: fielInfo.rfc,
        legalName: fielInfo.legalName,
        validFrom: fielInfo.validFrom,
        validTo: fielInfo.validTo,
        isValid: fielInfo.isValid
      }
    });

  } catch (error) {
    console.error('Error subiendo certificados:', error);
    res.status(500).json({ 
      error: error.message || 'Error interno del servidor' 
    });
  }
});

// Solicitar descarga masiva
router.post('/request-download', async (req, res) => {
  try {
    const { 
      rfc, 
      certificateId, 
      password,
      dateFrom, 
      dateTo, 
      documentType,
      requestType,
      rfcIssuer,
      rfcReceiver,
      rfcMatch,
      documentStatus,
      complement,
      uuid
    } = req.body;

    // Buscar archivos de certificado
    const uploadPath = path.join(__dirname, '../uploads');
    const certificateFile = path.join(uploadPath, `certificate-${certificateId.split('-')[1]}-${certificateId.split('-')[2]}.cer`);
    const privateKeyFile = path.join(uploadPath, `privateKey-${certificateId.split('-')[1]}-${certificateId.split('-')[2]}.key`);

    if (!fs.existsSync(certificateFile) || !fs.existsSync(privateKeyFile)) {
      return res.status(400).json({ 
        error: 'Certificados no encontrados. Por favor, sube los certificados nuevamente.' 
      });
    }

    // Crear servicio SAT
    const satService = new SatWebService({
      certificatePath: certificateFile,
      privateKeyPath: privateKeyFile,
      passPhrase: password,
      rfc
    });

    // Autenticar con SAT
    const isAuthenticated = await satService.authenticate();
    if (!isAuthenticated) {
      return res.status(401).json({ 
        error: 'Error de autenticación con el SAT. Verifica tus certificados y contraseña.' 
      });
    }

    // Realizar solicitud de descarga
    const downloadResult = await satService.requestDownload({
      dateFrom,
      dateTo,
      documentType,
      requestType,
      rfcIssuer,
      rfcReceiver,
      rfcMatch,
      documentStatus,
      complement,
      uuid
    });

    // Guardar solicitud en base de datos
    if (supabase) {
      const { data, error } = await supabase
        .from('download_requests')
        .insert({
          request_id: downloadResult.requestId,
          rfc,
          date_from: dateFrom,
          date_to: dateTo,
          document_type: documentType,
          request_type: requestType,
          status: downloadResult.status,
          total_packages: downloadResult.totalPackages,
          package_ids: downloadResult.packageIds,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Error guardando solicitud:', error);
      }
    }

    res.json({
      requestId: downloadResult.requestId,
      status: downloadResult.status,
      message: downloadResult.message,
      totalPackages: downloadResult.totalPackages
    });

  } catch (error) {
    console.error('Error procesando solicitud:', error);
    res.status(500).json({ 
      error: error.message || 'Error procesando solicitud de descarga' 
    });
  }
});

// Verificar estado de descarga
router.get('/download-status/:requestId', async (req, res) => {
  try {
    const { requestId } = req.params;

    // Buscar solicitud en base de datos
    let requestData = null;
    if (supabase) {
      const { data, error } = await supabase
        .from('download_requests')
        .select('*')
        .eq('request_id', requestId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      requestData = data;
    }

    if (!requestData) {
      return res.status(404).json({ error: 'Solicitud no encontrada' });
    }

    // Si la solicitud no está terminada, verificar con SAT
    if (requestData.status === 'accepted' || requestData.status === 'inprogress') {
      try {
        // Recrear servicio SAT (necesitaríamos los certificados)
        // Por simplicidad, simulamos la verificación aquí
        // En producción, deberías almacenar los certificados de forma segura
        
        // Actualizar estado simulado
        const newStatus = Math.random() > 0.5 ? 'inprogress' : 'finished';
        const progress = newStatus === 'finished' ? 100 : Math.floor(Math.random() * 80) + 10;

        if (supabase) {
          await supabase
            .from('download_requests')
            .update({
              status: newStatus,
              progress,
              ...(newStatus === 'finished' && { completed_at: new Date().toISOString() })
            })
            .eq('request_id', requestId);
        }

        requestData.status = newStatus;
        requestData.progress = progress;
        if (newStatus === 'finished') {
          requestData.completed_at = new Date().toISOString();
        }

      } catch (verifyError) {
        console.error('Error verificando con SAT:', verifyError);
      }
    }

    res.json({
      requestId: requestData.request_id,
      status: requestData.status,
      progress: requestData.progress || 0,
      downloadUrl: requestData.status === 'finished' ? `/api/download/${requestId}` : null,
      totalDocuments: requestData.total_documents,
      processedDocuments: requestData.processed_documents,
      totalPackages: requestData.total_packages,
      createdAt: requestData.created_at,
      completedAt: requestData.completed_at,
      error: requestData.error_message
    });

  } catch (error) {
    console.error('Error obteniendo estado:', error);
    res.status(500).json({ error: 'Error obteniendo estado de descarga' });
  }
});

// Descargar archivo ZIP
router.get('/download/:requestId', async (req, res) => {
  try {
    const { requestId } = req.params;

    // Buscar solicitud en base de datos
    let requestData = null;
    if (supabase) {
      const { data, error } = await supabase
        .from('download_requests')
        .select('*')
        .eq('request_id', requestId)
        .single();

      if (error) {
        return res.status(404).json({ error: 'Solicitud no encontrada' });
      }
      requestData = data;
    }

    if (!requestData || requestData.status !== 'finished') {
      return res.status(400).json({ 
        error: 'La descarga no está disponible o no ha terminado' 
      });
    }

    // En producción, aquí descargarías los paquetes reales del SAT
    // y los combinarías en un ZIP
    const downloadPath = path.join(__dirname, '../downloads', `${requestId}.zip`);
    
    if (fs.existsSync(downloadPath)) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="cfdi-${requestId}.zip"`);
      
      const fileStream = fs.createReadStream(downloadPath);
      fileStream.pipe(res);
    } else {
      // Simular descarga para demo
      res.setHeader('Content-Type', 'application/json');
      res.json({
        message: `Descarga simulada para solicitud ${requestId}`,
        note: 'En producción, este endpoint serviría el archivo ZIP con los XMLs del SAT',
        requestId,
        status: requestData.status
      });
    }

  } catch (error) {
    console.error('Error descargando archivo:', error);
    res.status(500).json({ error: 'Error descargando archivo' });
  }
});

// Listar todas las descargas
router.get('/downloads', async (req, res) => {
  try {
    if (supabase) {
      const { data, error } = await supabase
        .from('download_requests')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        throw error;
      }

      const formattedData = data.map(item => ({
        requestId: item.request_id,
        rfc: item.rfc,
        status: item.status,
        dateFrom: item.date_from,
        dateTo: item.date_to,
        documentType: item.document_type,
        requestType: item.request_type,
        totalDocuments: item.total_documents,
        processedDocuments: item.processed_documents,
        totalPackages: item.total_packages,
        progress: item.progress,
        downloadUrl: item.status === 'finished' ? `/api/download/${item.request_id}` : null,
        createdAt: item.created_at,
        completedAt: item.completed_at,
        error: item.error_message
      }));

      res.json(formattedData);
    } else {
      // Datos simulados para demo
      res.json([
        {
          requestId: 'req_1704067200000_abc123',
          rfc: 'XAXX010101000',
          status: 'finished',
          dateFrom: '2024-01-01',
          dateTo: '2024-01-31',
          documentType: 'issued',
          requestType: 'cfdi',
          totalDocuments: 45,
          processedDocuments: 45,
          totalPackages: 3,
          progress: 100,
          downloadUrl: '/api/download/req_1704067200000_abc123',
          createdAt: '2024-01-01T00:00:00.000Z',
          completedAt: '2024-01-01T00:15:00.000Z'
        },
        {
          requestId: 'req_1704153600000_def456',
          rfc: 'XAXX010101000',
          status: 'inprogress',
          dateFrom: '2024-02-01',
          dateTo: '2024-02-28',
          documentType: 'received',
          requestType: 'metadata',
          totalDocuments: 128,
          processedDocuments: 89,
          totalPackages: 5,
          progress: 70,
          downloadUrl: null,
          createdAt: '2024-02-01T00:00:00.000Z',
          completedAt: null
        }
      ]);
    }
  } catch (error) {
    console.error('Error obteniendo historial:', error);
    res.status(500).json({ error: 'Error obteniendo historial de descargas' });
  }
});

// Cancelar solicitud de descarga
router.delete('/cancel-download/:requestId', async (req, res) => {
  try {
    const { requestId } = req.params;

    if (supabase) {
      const { data, error } = await supabase
        .from('download_requests')
        .update({ 
          status: 'cancelled',
          completed_at: new Date().toISOString()
        })
        .eq('request_id', requestId)
        .select()
        .single();

      if (error) {
        return res.status(404).json({ error: 'Solicitud no encontrada' });
      }

      res.json({
        message: 'Solicitud cancelada exitosamente',
        requestId
      });
    } else {
      res.json({
        message: 'Solicitud cancelada exitosamente (simulado)',
        requestId
      });
    }

  } catch (error) {
    console.error('Error cancelando solicitud:', error);
    res.status(500).json({ error: 'Error cancelando solicitud' });
  }
});

// Obtener estadísticas del dashboard
router.get('/dashboard-stats', async (req, res) => {
  try {
    if (supabase) {
      // Obtener estadísticas reales de la base de datos
      const { data: allRequests, error } = await supabase
        .from('download_requests')
        .select('status, total_documents');

      if (error) {
        throw error;
      }

      const stats = allRequests.reduce((acc, request) => {
        acc.totalDownloads++;
        
        if (request.status === 'pending' || request.status === 'accepted' || request.status === 'inprogress') {
          acc.pendingDownloads++;
        } else if (request.status === 'finished') {
          acc.completedDownloads++;
          acc.totalDocuments += request.total_documents || 0;
        }
        
        return acc;
      }, {
        totalDownloads: 0,
        pendingDownloads: 0,
        completedDownloads: 0,
        totalDocuments: 0
      });

      res.json(stats);
    } else {
      // Estadísticas simuladas
      res.json({
        totalDownloads: 156,
        pendingDownloads: 3,
        completedDownloads: 142,
        totalDocuments: 15420
      });
    }

  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ error: 'Error obteniendo estadísticas' });
  }
});

export default router;