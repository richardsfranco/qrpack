import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Plus,
  Package,
  QrCode,
  Copy,
  FilePenLine,
  Trash2,
  Download,
  Filter,
  PackageSearch,
  Loader2,
} from 'lucide-react';
import { useProducts, useDeleteProduct } from '@/hooks/useProducts';
import { ProductPagination } from '@/components/ProductPagination';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { QRCodeSVG } from 'qrcode.react'; // Corrigido: usando qrcode.react

interface LocalizedText {
  pt: string;
  en: string;
  es: string;
}

interface Product {
  id: string;
  name: LocalizedText; // Corrigido: voltando para LocalizedText
  description?: string;
  sku?: string;
  barcode?: string;
  category: string;
  subcategory?: string;
  weight?: number;
  date: string;
  qrGenerated: boolean;
  images?: string[]; // Array de imagens do produto
}

export default function ProductList() {
  const { t, i18n } = useTranslation(['productList', 'common']);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('');
  const itemsPerPage = 10;
  const currentLanguage = i18n.language as keyof LocalizedText;
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const qrCodeRef = useRef<HTMLDivElement>(null);

  // React Query hooks
  const { data: productsData, isLoading, error } = useProducts({
    page: currentPage,
    limit: itemsPerPage,
    search: searchTerm,
    category: selectedCategory,
  });

  const deleteProductMutation = useDeleteProduct();
  const deleting = deleteProductMutation.isPending;

  // Mapear produtos do Supabase para o formato esperado
  const products: Product[] = (productsData?.products || []).map(product => {
    const pt = product.translations?.find((t: any) => t.language === 'pt');
    const en = product.translations?.find((t: any) => t.language === 'en');
    const es = product.translations?.find((t: any) => t.language === 'es');

    return {
      id: product.id,
      name: {
        pt: pt?.name || product.name || '',
        en: en?.name || product.name || '',
        es: es?.name || product.name || ''
      },
      description: pt?.description || product.description || '',
      sku: product.sku || '',
      barcode: product.barcode || '',
      category: product.category || 'food',
      subcategory: product.subcategory || '',
      weight: product.weight || 0,
      date: product.created_at ? new Date(product.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      qrGenerated: true,
      images: product.images || []
    } as unknown as Product;
  });

  const handleDuplicateProduct = (product: Product) => {
    const productToDuplicate = {
      ...product,
      name: {
        pt: `${product.name.pt} - Cópia`,
        en: `${product.name.en} - Copy`,
        es: `${product.name.es} - Copia`,
      },
    };
    localStorage.setItem('productToDuplicate', JSON.stringify(productToDuplicate));
    window.location.href = '/products/new?duplicate=true';
  };

  const downloadQRCode = () => {
    if (!qrCodeRef.current || !selectedProduct) return;

    const svg = qrCodeRef.current.querySelector('svg');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL('image/png');
        
        const downloadLink = document.createElement('a');
        downloadLink.download = `qr-code-${selectedProduct.name[currentLanguage] || selectedProduct.name.pt}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      
      img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
    }
  };

  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product);
  };

  const confirmDeleteProduct = () => {
    if (!productToDelete) return;
    deleteProductMutation.mutate(productToDelete.id, {
      onSuccess: () => {
        setProductToDelete(null);
      }
    });
  };

  const getCategoryTranslation = (category: string): string => {
    const categoryTranslations: Record<string, string> = {
      'Alimentos': t('productList:alimentos'),
      'Bebidas': t('productList:bebidas'),
      'Suplementos': t('productList:suplementos')
    };
    return categoryTranslations[category] || category;
  };

  // Resetar página quando busca ou categoria mudar
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setCurrentPage(1);
  };

  // Filtros locais para busca instantânea (opcional)
  const filteredProducts = products;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t('common:products')}</h1>
            <p className="text-muted-foreground mt-1">{t('productList:managePackages')}</p>
          </div>
          <Link to="/products/new">
            <Button className="bg-gradient-primary hover:opacity-90">
              <Plus className="h-4 w-4 mr-2" />
              {t('common:newProduct')}
            </Button>
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('productList:searchProducts')}
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-10"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                {selectedCategory ? getCategoryTranslation(selectedCategory) : t('productList:filter')}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t('productList:filter')}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleCategoryChange('')}>{t('productList:all')}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCategoryChange('food')}>{t('productList:food')}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCategoryChange('beverages')}>{t('productList:beverages')}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCategoryChange('supplements')}>{t('productList:supplements')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">{t('common:loading')}...</span>
          </div>
        ) : error ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <PackageSearch className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Erro ao carregar produtos</p>
            </div>
          </div>
        ) : filteredProducts.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('productList:product')}</TableHead>
                <TableHead>{t('productList:category')}</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Peso (g)</TableHead>
                <TableHead>{t('productList:date')}</TableHead>
                <TableHead>Ações</TableHead>
                <TableHead>{t('productList:publicPage')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product, index) => (
                <motion.tr
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="hover:bg-muted/50"
                >
                  <TableCell className="font-medium">
                    <Link to={`/products/${product.id}`} className="flex items-center space-x-3 hover:text-primary">
                      {product.images && product.images.length > 0 ? (
                        <img 
                          src={product.images[0]} 
                          alt={product.name[currentLanguage] || product.name.pt}
                          className="h-8 w-8 object-cover rounded-md border border-border"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <Package className={`h-5 w-5 text-muted-foreground ${product.images && product.images.length > 0 ? 'hidden' : ''}`} />
                      <span>{product.name[currentLanguage] || product.name.pt}</span>
                    </Link>
                  </TableCell>
                  <TableCell>{getCategoryTranslation(product.category)}</TableCell>
                  <TableCell>{product.sku || '-'}</TableCell>
                  <TableCell>{product.weight ? `${product.weight}g` : '-'}</TableCell>
                  <TableCell>{product.date}</TableCell>
                  <TableCell className="flex space-x-1">
                    <Button variant="ghost" size="icon" onClick={() => setSelectedProduct(product)} title={t('productList:viewQRCode')}>
                      <QrCode className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDuplicateProduct(product)}
                      title={t('productList:duplicateProduct')}
                    >
                      <Copy className="h-5 w-5" />
                    </Button>
                    <Link to={`/products/edit/${product.id}`}>
                      <Button variant="ghost" size="icon" title={t('common:editProduct')}>
                        <FilePenLine className="h-5 w-5" />
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      title={t('productList:deleteProduct')} 
                      onClick={() => handleDeleteProduct(product)}
                      disabled={deleteProductMutation.isPending}
                    >
                      {deleteProductMutation.isPending ? (
                        <Loader2 className="h-5 w-5 animate-spin text-destructive" />
                      ) : (
                        <Trash2 className="h-5 w-5 text-destructive" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Button variant="link" asChild>
                      <a href={`/product/${product.id}`} target="_blank" rel="noopener noreferrer">{t('productList:viewPublicPage')}</a>
                    </Button>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        ) : null}

        {/* Paginação */}
        {!isLoading && !error && productsData && productsData.totalPages > 1 && (
          <ProductPagination
            currentPage={currentPage}
            totalPages={productsData.totalPages}
            totalItems={productsData.totalCount}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
          />
        )}

        {/* Mensagem quando não há produtos */}
        {!isLoading && !error && filteredProducts.length === 0 && (
          <div className="text-center py-12 border-2 border-dashed border-border rounded-lg">
            <div className="flex justify-center mb-4">
              <PackageSearch className="h-16 w-16 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{t('productList:noProductsFound')}</h3>
            <p className="text-muted-foreground mb-4">{t('productList:startByRegistering')}</p>
            <Button asChild className="bg-gradient-primary hover:opacity-90">
              <Link to="/products/new">
                <Plus className="mr-2 h-4 w-4" />
                {t('productList:registerProduct')}
              </Link>
            </Button>
          </div>
        )}
      </div>

      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('productList:productQRCode')}</DialogTitle>
            <DialogDescription>
              {selectedProduct && (selectedProduct.name[currentLanguage] || selectedProduct.name.pt)}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center my-4" ref={qrCodeRef}>
            {selectedProduct && (
              <QRCodeSVG 
                value={`${window.location.origin}/product/${selectedProduct.id}`} 
                size={256}
              />
            )}
          </div>
          <DialogFooter className="sm:justify-between">
            <Button variant="outline" onClick={() => setSelectedProduct(null)}>{t('common:close')}</Button>
            <Button onClick={downloadQRCode} className="bg-gradient-primary hover:opacity-90">
              <Download className="h-4 w-4 mr-2" />
              {t('productList:downloadQRCode')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!productToDelete} onOpenChange={() => setProductToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('productList:confirmDeletion')}</DialogTitle>
            <DialogDescription>
              Tem certeza de que deseja excluir o produto "{productToDelete?.name[currentLanguage] || productToDelete?.name.pt}"?
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProductToDelete(null)} disabled={!!deleting}>
              {t('productList:close')}
            </Button>
            <Button variant="destructive" onClick={confirmDeleteProduct} disabled={!!deleting}>
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('common:deleting')}...
                </>
              ) : (
                t('productList:confirm')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}