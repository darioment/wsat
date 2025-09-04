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

export interface SatCredentials {
  certificatePath: string;
  privateKeyPath: string;
  passPhrase: string;
  rfc: string;
}

export interface DownloadFilters {
  dateFrom: string;
  dateTo: string;
  documentType: 'issued' | 'received';
  requestType: 'cfdi' | 'metadata';
  rfcIssuer?: string;
  rfcReceiver?: string;
  rfcMatch?: 'exact' | 'like';
  documentStatus?: 'active' | 'cancelled';
  complement?: string;
  uuid?: string;
}

export interface SatDownloadResult {
  requestId: string;
  status: 'accepted' | 'inprogress' | 'finished' | 'failure' | 'rejected' | 'expired';
  message: string;
  packageIds?: string[];
  totalPackages?: number;
}

export interface SatVerifyResult {
  requestId: string;
  status: 'accepted' | 'inprogress' | 'finished' | 'failure' | 'rejected' | 'expired';
  statusRequest: string;
  numberCfdis: number;
  packageIds: string[];
  message: string;
}

export interface SatDownloadPackageResult {
  packageId: string;
  content: Buffer;
  filename: string;
}

export class SatWebService {
  private service: Service;
  private fiel: Fiel;

  constructor(credentials: SatCredentials) {
    // Leer certificado y llave privada
    const certificateContents = fs.readFileSync(credentials.certificatePath, 'binary');
    const privateKeyContents = fs.readFileSync(credentials.privateKeyPath, 'binary');

    // Crear FIEL
    this.fiel = Fiel.create(certificateContents, privateKeyContents, credentials.passPhrase);
    
    // Crear servicio
    this.service = new Service(this.fiel);
  }

  /**
   * Autentica con el SAT y obtiene el token de acceso
   */
  async authenticate(): Promise<boolean> {
    try {
      const authResult = await this.service.authenticate();
      return authResult.isValid();
    } catch (error) {
      console.error('Error autenticando con SAT:', error);
      return false;
    }
  }

  /**
   * Solicita una descarga masiva al SAT
   */
  async requestDownload(filters: DownloadFilters): Promise<SatDownloadResult> {
    try {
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
        status: result.getStatus().getValue() as any,
        message: result.getMessage(),
        packageIds: result.getPackageIds(),
        totalPackages: result.getPackageIds().length
      };

    } catch (error: any) {
      console.error('Error solicitando descarga:', error);
      throw new Error(`Error en solicitud SAT: ${error.message}`);
    }
  }

  /**
   * Verifica el estado de una solicitud de descarga
   */
  async verifyRequest(requestId: string): Promise<SatVerifyResult> {
    try {
      const result = await this.service.verify(requestId);

      return {
        requestId,
        status: result.getStatus().getValue() as any,
        statusRequest: result.getStatusRequest().getValue(),
        numberCfdis: result.getNumberCfdis(),
        packageIds: result.getPackageIds(),
        message: result.getMessage()
      };

    } catch (error: any) {
      console.error('Error verificando solicitud:', error);
      throw new Error(`Error verificando solicitud SAT: ${error.message}`);
    }
  }

  /**
   * Descarga un paquete específico
   */
  async downloadPackage(packageId: string): Promise<SatDownloadPackageResult> {
    try {
      const result = await this.service.download(packageId);

      return {
        packageId,
        content: Buffer.from(result.getPackageContent(), 'binary'),
        filename: `${packageId}.zip`
      };

    } catch (error: any) {
      console.error('Error descargando paquete:', error);
      throw new Error(`Error descargando paquete SAT: ${error.message}`);
    }
  }

  /**
   * Descarga todos los paquetes de una solicitud
   */
  async downloadAllPackages(packageIds: string[]): Promise<SatDownloadPackageResult[]> {
    const results: SatDownloadPackageResult[] = [];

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
   * Valida que los certificados FIEL sean válidos
   */
  static validateFiel(certificatePath: string, privateKeyPath: string, passPhrase: string): boolean {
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
  static getFielInfo(certificatePath: string, privateKeyPath: string, passPhrase: string) {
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