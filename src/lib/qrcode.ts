import QRCode from 'qrcode';
import { Product } from '@/types/product';

/**
 * Gera uma URL pública para o produto
 * Usa VITE_QR_BASE_URL se configurada, senão usa o domínio atual
 */
export function generateProductUrl(productId: string): string {
  // Usar variável de ambiente se configurada, senão usar domínio atual
  const baseUrl = import.meta.env.VITE_QR_BASE_URL || window.location.origin;
  return `${baseUrl}/product/${productId}`;
}

/**
 * Gera informações do produto para o QR Code
 */
export function generateProductInfo(product: Product): string {
  const productUrl = generateProductUrl(product.id);
  
  // Para QR Code, vamos usar apenas a URL para simplicidade e melhor legibilidade
  return productUrl;
}