// Mapa mostrando onde os QR codes estão sendo escaneados
interface ScanLocation {
  country: string;
  region: string;
  city: string;
  scanCount: number;
  latitude: number;
  longitude: number;
}