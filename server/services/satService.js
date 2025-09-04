import { 
  Service,
  Fiel,
  RequestBuilder,
  DateTime,
  DateTimePeriod,
  DownloadType,
  RequestType,
  RfcMatch,
  ComplementoCfdi,
  EstadoComprobante,
  DocumentStatus,
  DocumentType,
  UuidMatch
} from '@nodecfdi/sat-ws-descarga-masiva';
import fs from 'fs';
import path from 'path';

export class SatWebService {
  constructor(credentials) {
    this.credentials = credentials;
    this.service = null;
    this.fiel = null;
  }

  /**
   * Inicializa el servicio SAT con los certificados FIEL
   */
  async initialize() {
    try {
      // Leer certificado y llave privada
      const certificateContents = fs.readFileSync(this.credentials.certificatePath, 'binary');
      const privateKeyContents = fs.readFileSync(this.credentials.privateKeyPath, 'binary');

      // Crear FIEL
      this.fiel = Fiel.create(certificateContents, privateKeyContents, this.credentials.passPhrase);
      
      if (!this.fiel.isValid()) {
        throw new Error('Los certificados FIEL no son válidos');
      }

      // Crear servicio
      this.service = new Service(this.fiel);
      
      return true;
    } catch (error) {
      console.error('Error inicializando servicio SAT:', error);
      throw new Error(`Error inicializando servicio SAT: ${error.message}`);
    }
  }

  /**
   * Autentica con el SAT
   */
  async authenticate() {
    try {
      if (!this.service) {
        await this.initialize();
      }

      const authResult = await this.service.authenticate();
      return authResult.isValid();
    } catch (error) {
      console.error('Error autenticando con SAT:', error);
      throw new Error(`Error de autenticación SAT: ${error.message}`);
    }
  }

  /**
   * Solicita una descarga masiva al SAT
   */
  async requestDownload(filters) {
    try {
      if (!this.service) {
        await this.initialize();
      }

      // Crear período de fechas
      const since = DateTime.create(filters.dateFrom);
      const until = DateTime.create(filters.dateTo);
      const period = DateTimePeriod.create(since, until);

      // Configurar tipo de descarga
      const downloadType = filters.documentType === 'issued' 
        ? DownloadType.issued() 
        : DownloadType.received();

      // Configurar tipo de solicitud
      const requestType = filters.requestType === 'cfdi' 
        ? RequestType.cfdi() 
        : RequestType.metadata();

      // Crear builder de solicitud
      const requestBuilder = new RequestBuilder()
        .withPeriod(period)
        .withDownloadType(downloadType)
        .withRequestType(requestType);

      // Aplicar filtros adicionales
      if (filters.rfcIssuer) {
        const rfcMatch = filters.rfcMatch === 'like' ? RfcMatch.like() : RfcMatch.equals();
        requestBuilder.withRfcIssuer(filters.rfcIssuer, rfcMatch);
      }

      if (filters.rfcReceiver) {
        const rfcMatch = filters.rfcMatch === 'like' ? RfcMatch.like() : RfcMatch.equals();
        requestBuilder.withRfcReceiver(filters.rfcReceiver, rfcMatch);
      }

      if (filters.documentStatus) {
        const status = filters.documentStatus === 'active' 
          ? DocumentStatus.active() 
          : DocumentStatus.cancelled();
        requestBuilder.withDocumentStatus(status);
      }

      if (filters.complement) {
        const complement = ComplementoCfdi.create(filters.complement);
        requestBuilder.withComplement(complement);
      }

      if (filters.uuid) {
        const uuid = UuidMatch.create(filters.uuid);
        requestBuilder.withUuid(uuid);
      }

      // Realizar solicitud
      const request = requestBuilder.build();
      const result = await this.service.query(request);

      return {
        requestId: result.getRequestId(),
        status: result.getStatus().getValue(),
        message: result.getMessage(),
        packageIds: result.getPackageIds(),
        totalPackages: result.getPackageIds().length
      };

    } catch (error) {
      console.error('Error solicitando descarga:', error);
      throw new Error(`Error en solicitud SAT: ${error.message}`);
    }
  }

  /**
   * Verifica el estado de una solicitud
   */
  async verifyRequest(requestId) {
    try {
      if (!this.service) {
        await this.initialize();
      }

      const result = await this.service.verify(requestId);

      return {
        requestId,
        status: result.getStatus().getValue(),
        statusRequest: result.getStatusRequest().getValue(),
        numberCfdis: result.getNumberCfdis(),
        packageIds: result.getPackageIds(),
        message: result.getMessage()
      };

    } catch (error) {
      console.error('Error verificando solicitud:', error);
      throw new Error(`Error verificando solicitud SAT: ${error.message}`);
    }
  }

  /**
   * Descarga un paquete específico
   */
  async downloadPackage(packageId) {
    try {
      if (!this.service) {
        await this.initialize();
      }

      const result = await this.service.download(packageId);

      return {
        packageId,
        content: Buffer.from(result.getPackageContent(), 'binary'),
        filename: `${packageId}.zip`
      };

    } catch (error) {
      console.error('Error descargando paquete:', error);
      throw new Error(`Error descargando paquete SAT: ${error.message}`);
    }
  }

  /**
   * Descarga todos los paquetes de una solicitud
   */
  async downloadAllPackages(packageIds) {
    const results = [];

    for (const packageId of packageIds) {
      try {
        const packageResult = await this.downloadPackage(packageId);
        results.push(packageResult);
      } catch (error) {
        console.error(`Error descargando paquete ${packageId}:`, error);
        // Continuar con los demás paquetes
      }
    }

    return results;
  }

  /**
   * Valida certificados FIEL
   */
  static validateFiel(certificatePath, privateKeyPath, passPhrase) {
    try {
      const certificateContents = fs.readFileSync(certificatePath, 'binary');
      const privateKeyContents = fs.readFileSync(privateKeyPath, 'binary');
      
      const fiel = Fiel.create(certificateContents, privateKeyContents, passPhrase);
      return fiel.isValid();
    } catch (error) {
      console.error('Error validando FIEL:', error);
      return false;
    }
  }

  /**
   * Obtiene información del certificado FIEL
   */
  static getFielInfo(certificatePath, privateKeyPath, passPhrase) {
    try {
      const certificateContents = fs.readFileSync(certificatePath, 'binary');
      const privateKeyContents = fs.readFileSync(privateKeyPath, 'binary');
      
      const fiel = Fiel.create(certificateContents, privateKeyContents, passPhrase);
      
      return {
        isValid: fiel.isValid(),
        rfc: fiel.getRfc(),
        legalName: fiel.getLegalName(),
        validFrom: fiel.getValidFrom(),
        validTo: fiel.getValidTo(),
        serialNumber: fiel.getSerial()
      };
    } catch (error) {
      console.error('Error obteniendo información FIEL:', error);
      return null;
    }
  }
}