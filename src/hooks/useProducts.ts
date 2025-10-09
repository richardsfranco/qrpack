import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services/productService';
import { useToast } from '@/hooks/use-toast';

// Chaves para o cache do React Query
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...productKeys.lists(), filters] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
};

// Hook para listar produtos com paginação e cache
export function useProducts(options?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: productKeys.list({
      page: options?.page || 1,
      limit: options?.limit || 10,
      search: options?.search || '',
      category: options?.category || '',
    }),
    queryFn: () => productService.getProducts({
      page: options?.page,
      limit: options?.limit,
      search: options?.search,
      category: options?.category,
    }),
    enabled: options?.enabled !== false,
    staleTime: 2 * 60 * 1000, // 2 minutos
    gcTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hook para obter um produto específico
export function useProduct(productId: string, enabled = true) {
  return useQuery({
    queryKey: productKeys.detail(productId),
    queryFn: () => productService.getProductById(productId),
    enabled: enabled && !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para criar produto
export function useCreateProduct() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: any) => productService.createProduct(data),
    onSuccess: (result) => {
      if (result.error) {
        toast({
          title: 'Erro ao criar produto',
          description: result.error.message || 'Erro desconhecido',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Produto criado com sucesso!',
          description: 'O produto foi adicionado à sua lista.',
        });
        // Invalidar cache de produtos
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      }
    },
    onError: (error) => {
      toast({
        title: 'Erro ao criar produto',
        description: 'Ocorreu um erro inesperado.',
        variant: 'destructive',
      });
    },
  });
}

// Hook para atualizar produto
export function useUpdateProduct() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: any }) =>
      productService.updateProduct(productId, data),
    onSuccess: (result, variables) => {
      if (result.error) {
        toast({
          title: 'Erro ao atualizar produto',
          description: result.error.message || 'Erro desconhecido',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Produto atualizado com sucesso!',
          description: 'As alterações foram salvas.',
        });
        // Invalidar cache específico do produto e listas
        queryClient.invalidateQueries({ queryKey: productKeys.detail(variables.productId) });
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      }
    },
    onError: (error) => {
      toast({
        title: 'Erro ao atualizar produto',
        description: 'Ocorreu um erro inesperado.',
        variant: 'destructive',
      });
    },
  });
}

// Hook para deletar produto
export function useDeleteProduct() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (productId: string) => productService.deleteProduct(productId),
    onSuccess: (result, productId) => {
      if (result.error) {
        toast({
          title: 'Erro ao excluir produto',
          description: result.error.message || 'Erro desconhecido',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Produto excluído com sucesso!',
          description: 'O produto foi removido da sua lista.',
        });
        // Invalidar cache
        queryClient.invalidateQueries({ queryKey: productKeys.lists() });
        queryClient.removeQueries({ queryKey: productKeys.detail(productId) });
      }
    },
    onError: (error) => {
      toast({
        title: 'Erro ao excluir produto',
        description: 'Ocorreu um erro inesperado.',
        variant: 'destructive',
      });
    },
  });
}