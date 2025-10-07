// Insights sobre produtos
interface ProductInsights {
  // Produtos próximos ao vencimento
  expiringProducts: Product[];
  
  // Produtos mais escaneados
  topScannedProducts: ProductWithScans[];
  
  // Produtos sem QR code
  productsWithoutQR: Product[];
  
  // Análise de ingredientes (alérgenos mais comuns)
  allergenAnalysis: AllergenStats[];
}