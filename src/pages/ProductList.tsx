import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Package, Plus, Search, Filter, QrCode, Edit, Trash2 } from 'lucide-react';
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

export default function ProductList() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Mock data
  const products = [
    {
      id: '1',
      name: 'Biscoito Integral',
      category: 'Alimentos',
      date: '2024-01-15',
      qrGenerated: true,
    },
    {
      id: '2',
      name: 'Cereal Matinal',
      category: 'Alimentos',
      date: '2024-01-14',
      qrGenerated: true,
    },
    {
      id: '3',
      name: 'Barra de Proteína',
      category: 'Suplementos',
      date: '2024-01-13',
      qrGenerated: false,
    },
    {
      id: '4',
      name: 'Suco Natural',
      category: 'Bebidas',
      date: '2024-01-12',
      qrGenerated: true,
    },
    {
      id: '5',
      name: 'Granola Premium',
      category: 'Alimentos',
      date: '2024-01-11',
      qrGenerated: false,
    },
  ];
  
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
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
                
                <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{product.category}</p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{product.date}</span>
                  
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link to={`/products/${product.id}/edit`}>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" size="sm" className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-border">
                  <Link to={`/product/${product.id}`}>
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
    </AppLayout>
  );
}