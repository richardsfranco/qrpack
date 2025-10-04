import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Package, Plus, Search, Filter, QrCode, Edit, Trash2, Copy, Download } from 'lucide-react';
import { LocalizedText } from '@/types/product';
import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
import { QRCodeSVG } from 'qrcode.react';

export default function ProductList() {
  const { t, i18n } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const currentLanguage = i18n.language as keyof LocalizedText;
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<any>(null);

  const handleDuplicateProduct = (product: any) => {
    // Armazenar dados do produto para duplicação no localStorage
    const productToDuplicate = {
      ...product,
      name: {
        pt: `${product.name.pt} - Cópia`,
        en: `${product.name.en} - Copy`,
        es: `${product.name.es} - Copia`
      }
    };
    localStorage.setItem('productToDuplicate', JSON.stringify(productToDuplicate));
    
    // Navegar para o formulário de novo produto
    window.location.href = '/products/new?duplicate=true';
  };

  const handleShowQRCode = (product: any) => {
    setSelectedProduct(product);
    setShowQRModal(true);
  };

  const handleDownloadQRCode = () => {
    if (!selectedProduct) return;
    
    const svg = document.querySelector('#qr-code-svg');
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

  const getProductUrl = (productId: string) => {
    return `${window.location.origin}/product/${productId}`;
  };

  const handleDeleteProduct = (product: any) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const confirmDeleteProduct = () => {
    if (productToDelete) {
      // Aqui seria implementada a lógica real de exclusão
      // Por enquanto, apenas simularemos removendo do array local
      console.log(`Produto ${productToDelete.name[currentLanguage] || productToDelete.name.pt} excluído`);
      
      // Fechar modal e limpar estado
      setShowDeleteModal(false);
      setProductToDelete(null);
      
      // Aqui você poderia adicionar uma notificação de sucesso
      // toast.success('Produto excluído com sucesso!');
    }
  };

  const cancelDeleteProduct = () => {
    setShowDeleteModal(false);
    setProductToDelete(null);
  };
  
  // Simular sessão da empresa
  useEffect(() => {
    localStorage.setItem('companySession', 'true');
  }, []);
  
  // Mock data
  const products = [
    {
      id: '1',
      name: {
        pt: 'Biscoito Integral',
        en: 'Whole Grain Cookie',
        es: 'Galleta Integral'
      },
      category: 'Alimentos',
      gramature: '200g',
      date: '2024-01-15',
      qrGenerated: true,
    },
    {
      id: '2',
      name: {
        pt: 'Cereal Matinal',
        en: 'Morning Cereal',
        es: 'Cereal Matutino'
      },
      category: 'Alimentos',
      gramature: '500g',
      date: '2024-01-14',
      qrGenerated: true,
    },
    {
      id: '3',
      name: {
        pt: 'Barra de Proteína',
        en: 'Protein Bar',
        es: 'Barra de Proteína'
      },
      category: 'Suplementos',
      gramature: '60g',
      date: '2024-01-13',
      qrGenerated: false,
    },
    {
      id: '4',
      name: {
        pt: 'Suco Natural',
        en: 'Natural Juice',
        es: 'Jugo Natural'
      },
      category: 'Bebidas',
      gramature: '1L',
      date: '2024-01-12',
      qrGenerated: true,
    },
    {
      id: '5',
      name: {
        pt: 'Granola Premium',
        en: 'Premium Granola',
        es: 'Granola Premium'
      },
      category: 'Alimentos',
      gramature: '300g',
      date: '2024-01-11',
      qrGenerated: false,
    },
  ];
  
  const filteredProducts = products.filter(product => {
    const productName = product.name[currentLanguage] || product.name.pt || '';
    return productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           product.category.toLowerCase().includes(searchTerm.toLowerCase());
  });
  
  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{t('products')}</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie todas as suas embalagens cadastradas
            </p>
          </div>
          <Link to="/products/new">
            <Button className="bg-gradient-primary hover:opacity-90">
              <Plus className="h-4 w-4 mr-2" />
              {t('newProduct')}
            </Button>
          </Link>
        </div>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filtrar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-card">
              <DropdownMenuItem>Todos</DropdownMenuItem>
              <DropdownMenuItem>Alimentos</DropdownMenuItem>
              <DropdownMenuItem>Bebidas</DropdownMenuItem>
              <DropdownMenuItem>Suplementos</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-6 hover:shadow-lg transition-all bg-gradient-card group">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 rounded-lg bg-gradient-primary">
                    <Package className="h-6 w-6 text-primary-foreground" />
                  </div>
                  {product.qrGenerated && (
                    <div className="p-2 rounded-lg bg-card text-accent">
                      <QrCode className="h-4 w-4" />
                    </div>
                  )}
                </div>
                
                <div className="mb-1">
                  <h3 className="font-semibold text-lg inline">{product.name[currentLanguage] || product.name.pt}</h3>
                  {product.gramature && (
                    <span className="ml-2 px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
                      {product.gramature}
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-4">{product.category}</p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{product.date}</span>
                  
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleShowQRCode(product)}
                      title="Visualizar QR Code"
                    >
                      <QrCode className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDuplicateProduct(product)}
                      title="Duplicar produto"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Link to={`/products/${product.id}/edit`}>
                      <Button variant="ghost" size="sm" title="Editar produto">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-destructive" 
                      title="Excluir produto"
                      onClick={() => handleDeleteProduct(product)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-border">
                  <Link to={`/product/${product.id}?preview=true`}>
                    <Button variant="outline" className="w-full" size="sm">
                      Visualizar Página Pública
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
        
        {filteredProducts.length === 0 && (
          <Card className="p-12 text-center bg-gradient-card">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum produto encontrado</h3>
            <p className="text-muted-foreground mb-4">
              Comece cadastrando seu primeiro produto
            </p>
            <Link to="/products/new">
              <Button className="bg-gradient-primary hover:opacity-90">
                <Plus className="h-4 w-4 mr-2" />
                Cadastrar Produto
              </Button>
            </Link>
          </Card>
        )}
      </div>

      {/* Modal de QR Code */}
      <Dialog open={showQRModal} onOpenChange={setShowQRModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code do Produto</DialogTitle>
            <DialogDescription>
              {selectedProduct && (selectedProduct.name[currentLanguage] || selectedProduct.name.pt)}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-center py-6">
            {selectedProduct && (
              <QRCodeSVG
                id="qr-code-svg"
                value={getProductUrl(selectedProduct.id)}
                size={200}
                level="M"
                includeMargin={true}
              />
            )}
          </div>
          
          <DialogFooter className="flex justify-between">
            <Button variant="outline" onClick={() => setShowQRModal(false)}>
              Fechar
            </Button>
            <Button onClick={handleDownloadQRCode} className="bg-gradient-primary hover:opacity-90">
              <Download className="h-4 w-4 mr-2" />
              Baixar QR Code
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Confirmação de Exclusão */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar Exclusão</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir este produto?
              {productToDelete && (
                <span className="block mt-2 font-medium text-foreground">
                  "{productToDelete.name[currentLanguage] || productToDelete.name.pt}"
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter className="flex justify-end space-x-2">
            <Button variant="outline" onClick={cancelDeleteProduct}>
              Cancelar
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmDeleteProduct}
              className="bg-destructive hover:bg-destructive/90"
            >
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}