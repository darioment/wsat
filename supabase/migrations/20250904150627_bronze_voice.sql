/*
  # Actualizar tabla de certificados con información FIEL

  1. Changes
    - Agregar columnas para información detallada del certificado FIEL
    - `legal_name` (text) - Razón social del certificado
    - `valid_from` (timestamp) - Fecha de inicio de validez
    - `valid_to` (timestamp) - Fecha de fin de validez  
    - `serial_number` (text) - Número de serie del certificado

  2. Security
    - Mantener las políticas RLS existentes
    - No se requieren cambios de seguridad adicionales
*/

-- Agregar columnas para información FIEL
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'certificates' AND column_name = 'legal_name'
  ) THEN
    ALTER TABLE certificates ADD COLUMN legal_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'certificates' AND column_name = 'valid_from'
  ) THEN
    ALTER TABLE certificates ADD COLUMN valid_from timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'certificates' AND column_name = 'valid_to'
  ) THEN
    ALTER TABLE certificates ADD COLUMN valid_to timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'certificates' AND column_name = 'serial_number'
  ) THEN
    ALTER TABLE certificates ADD COLUMN serial_number text;
  END IF;
END $$;

-- Agregar columnas adicionales para download_requests
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'download_requests' AND column_name = 'total_packages'
  ) THEN
    ALTER TABLE download_requests ADD COLUMN total_packages integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'download_requests' AND column_name = 'package_ids'
  ) THEN
    ALTER TABLE download_requests ADD COLUMN package_ids text[];
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'download_requests' AND column_name = 'rfc_issuer'
  ) THEN
    ALTER TABLE download_requests ADD COLUMN rfc_issuer text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'download_requests' AND column_name = 'rfc_receiver'
  ) THEN
    ALTER TABLE download_requests ADD COLUMN rfc_receiver text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'download_requests' AND column_name = 'document_status'
  ) THEN
    ALTER TABLE download_requests ADD COLUMN document_status text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'download_requests' AND column_name = 'complement'
  ) THEN
    ALTER TABLE download_requests ADD COLUMN complement text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'download_requests' AND column_name = 'uuid_filter'
  ) THEN
    ALTER TABLE download_requests ADD COLUMN uuid_filter text;
  END IF;
END $$;

-- Actualizar estados válidos para incluir los nuevos estados del SAT
DO $$
BEGIN
  -- Eliminar constraint existente si existe
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'download_requests_status_check' 
    AND table_name = 'download_requests'
  ) THEN
    ALTER TABLE download_requests DROP CONSTRAINT download_requests_status_check;
  END IF;

  -- Agregar nuevo constraint con todos los estados del SAT
  ALTER TABLE download_requests ADD CONSTRAINT download_requests_status_check 
    CHECK (status IN ('pending', 'accepted', 'inprogress', 'finished', 'failure', 'rejected', 'expired', 'cancelled'));
END $$;

-- Índices adicionales para optimización
CREATE INDEX IF NOT EXISTS idx_certificates_valid_to ON certificates(valid_to);
CREATE INDEX IF NOT EXISTS idx_certificates_serial_number ON certificates(serial_number);
CREATE INDEX IF NOT EXISTS idx_download_requests_rfc_issuer ON download_requests(rfc_issuer);
CREATE INDEX IF NOT EXISTS idx_download_requests_rfc_receiver ON download_requests(rfc_receiver);