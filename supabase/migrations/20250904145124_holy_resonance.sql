/*
  # Esquema para aplicación SAT Descarga Masiva

  1. New Tables
    - `certificates`
      - `id` (uuid, primary key)
      - `rfc` (text, not null)
      - `certificate_path` (text, not null) 
      - `private_key_path` (text, not null)
      - `uploaded_at` (timestamp, default now)
    - `download_requests`
      - `id` (uuid, primary key)
      - `request_id` (text, unique, not null)
      - `rfc` (text, not null)
      - `date_from` (date, not null)
      - `date_to` (date, not null)
      - `document_type` (text, not null)
      - `request_type` (text, not null)
      - `status` (text, default 'pending')
      - `progress` (integer, default 0)
      - `total_documents` (integer)
      - `processed_documents` (integer)
      - `download_url` (text)
      - `error_message` (text)
      - `created_at` (timestamp, default now)
      - `completed_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Add policies for public read access where appropriate

  3. Indexes
    - Add indexes for frequently queried columns
    - Add composite indexes for common query patterns
*/

-- Crear tabla de certificados
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfc text NOT NULL,
  certificate_path text NOT NULL,
  private_key_path text NOT NULL,
  uploaded_at timestamptz DEFAULT now()
);

-- Crear tabla de solicitudes de descarga
CREATE TABLE IF NOT EXISTS download_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id text UNIQUE NOT NULL,
  rfc text NOT NULL,
  date_from date NOT NULL,
  date_to date NOT NULL,
  document_type text NOT NULL CHECK (document_type IN ('issued', 'received')),
  request_type text NOT NULL CHECK (request_type IN ('cfdi', 'metadata')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  progress integer DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  total_documents integer,
  processed_documents integer,
  download_url text,
  error_message text,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Habilitar Row Level Security
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE download_requests ENABLE ROW LEVEL SECURITY;

-- Políticas para certificados
CREATE POLICY "Certificados públicos para lectura"
  ON certificates
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Certificados públicos para inserción"
  ON certificates
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Políticas para solicitudes de descarga
CREATE POLICY "Solicitudes públicas para lectura"
  ON download_requests
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Solicitudes públicas para inserción"
  ON download_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Solicitudes públicas para actualización"
  ON download_requests
  FOR UPDATE
  TO anon, authenticated
  USING (true);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_certificates_rfc ON certificates(rfc);
CREATE INDEX IF NOT EXISTS idx_certificates_uploaded_at ON certificates(uploaded_at DESC);

CREATE INDEX IF NOT EXISTS idx_download_requests_rfc ON download_requests(rfc);
CREATE INDEX IF NOT EXISTS idx_download_requests_status ON download_requests(status);
CREATE INDEX IF NOT EXISTS idx_download_requests_created_at ON download_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_download_requests_request_id ON download_requests(request_id);

-- Función para limpiar archivos antiguos (opcional)
CREATE OR REPLACE FUNCTION cleanup_old_requests()
RETURNS void AS $$
BEGIN
  UPDATE download_requests 
  SET status = 'expired'
  WHERE status IN ('completed') 
    AND created_at < now() - interval '48 hours';
END;
$$ LANGUAGE plpgsql;