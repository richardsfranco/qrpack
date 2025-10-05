import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Package,
  Plus,
  Search,
  Filter,
  QrCode,
  FilePenLine,
  Trash2,
  Copy,
  PackageSearch,
  Download,
} from 'lucide-react';
import { LocalizedText } from '@/types/product';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { QRCodeCanvas as QRCode } from 'qrcode.react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface Product {
  id: string;
  name: LocalizedText;
  category: string;
  gramature: string;
  date: string;
  qrGenerated: boolean;
}

export default function ProductList() {
  const { t, i18n } = useTranslation(['productList', 'common']);
  const [searchTerm, setSearchTerm] = useState('');
  const currentLanguage = i18n.language as keyof LocalizedText;
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const qrCodeRef = useRef<HTMLDivElement>(null);

  // Mock data for demonstration
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      name: { pt: 'Biscoito Integral', en: 'Whole Grain Cookie', es: 'Galleta Integral' },
      category: 'food',
      gramature: '200g',
      date: '2024-01-15',
      qrGenerated: true,
    },
    {
      id: '2',
      name: { pt: 'Cereal Matinal', en: 'Morning Cereal', es: 'Cereal Matutino' },
      category: 'food',
      gramature: '500g',
      date: '2024-01-14',
      qrGenerated: true,
    },
    {
      id: '3',
      name: { pt: 'Barra de Proteína', en: 'Protein Bar', es: 'Barra de Proteína' },
      category: 'supplements',
      gramature: '60g',
      date: '2024-01-13',
      qrGenerated: false,
    },
    {
      id: '4',
      name: { pt: 'Suco Natural', en: 'Natural Juice', es: 'Jugo Natural' },
      category: 'beverages',
      gramature: '1L',
      date: '2024-01-12',
      qrGenerated: true,
    },
    {
      id: '5',
      name: { pt: 'Granola Premium', en: 'Premium Granola', es: 'Granola Premium' },
      category: 'food',
      gramature: '300g',
      date: '2024-01-11',
      qrGenerated: false,
    },
  ]);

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

    const canvas = qrCodeRef.current.querySelector('canvas');
    if (canvas) {
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `qr-code-${selectedProduct.name[currentLanguage] || selectedProduct.name.pt}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    }
  };

  const handleDeleteProduct = (product: Product) => {
    setProductToDelete(product);
  };

  const confirmDeleteProduct = () => {
    if (productToDelete) {
      setProducts(products.filter((p) => p.id !== productToDelete.id));
      console.log(`Produto ${productToDelete.name[currentLanguage] || productToDelete.name.pt} excluído`);
      setProductToDelete(null);
    }
  };

  useEffect(() => {
    localStorage.setItem('companySession', 'true');
  }, []);

  const getCategoryTranslation = (category: string): string => {
    const categoryTranslations: Record<string, string> = {
      'Alimentos': t('productList:alimentos'),
      'Bebidas': t('productList:bebidas'),
      'Suplementos': t('productList:suplementos')
    };
    return categoryTranslations[category] || category;
  };

  const filteredProducts = products.filter((product) => {
    const productName = product.name[currentLanguage] || product.name.pt || '';
    return (
      productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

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
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                {t('productList:filter')}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-card">
              <DropdownMenuItem>{t('productList:all')}</DropdownMenuItem>
              <DropdownMenuItem>{t('productList:food')}</DropdownMenuItem>
              <DropdownMenuItem>{t('productList:beverages')}</DropdownMenuItem>
              <DropdownMenuItem>{t('productList:supplements')}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {filteredProducts.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('productList:product')}</TableHead>
                <TableHead>{t('productList:category')}</TableHead>
                <TableHead>{t('productList:gramature')}</TableHead>
                <TableHead>{t('productList:date')}</TableHead>
                <TableHead>{t('common:actions')}</TableHead>
                <TableHead>{t('productList:publicPage')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    <Link to={`/products/${product.id}`} className="flex items-center gap-2 hover:underline">
                      <Package className="h-5 w-5 text-muted-foreground" />
                      {product.name[currentLanguage] || product.name.pt}
                    </Link>
                  </TableCell>
                  <TableCell>{getCategoryTranslation(product.category)}</TableCell>
                  <TableCell>{product.gramature}</TableCell>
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
                    <Button variant="ghost" size="icon" title={t('productList:deleteProduct')} onClick={() => handleDeleteProduct(product)}>
                      <Trash2 className="h-5 w-5 text-destructive" />
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Button variant="link" asChild>
                      <a href={`/product/${product.id}`} target="_blank" rel="noopener noreferrer">{t('productList:viewPublicPage')}</a>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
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
            {selectedProduct && <QRCode value={`${window.location.origin}/product/${selectedProduct.id}`} size={256} />}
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
              {t('common:confirmDelete')}
              {productToDelete && (
                <span className="block mt-2 font-medium text-foreground">
                  "{productToDelete.name[currentLanguage] || productToDelete.name.pt}"
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProductToDelete(null)}>{t('common:cancel')}</Button>
            <Button variant="destructive" onClick={confirmDeleteProduct}>{t('common:confirm')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}