import { supabase } from '@/lib/supabase';

export type BucketName = 'product-images' | 'product-documents' | 'product-videos' | 'user-avatars' | 'company-logos';

export interface UploadOptions {
  bucket: BucketName;
  folder?: string;
  fileName?: string;
  upsert?: boolean;
}

export interface UploadResult {
  url: string | null;
  path: string | null;
  error: any;
}

class StorageService {
  // Upload genérico de arquivo
  async uploadFile(file: File, options: UploadOptions): Promise<UploadResult> {
    try {
      const fileExt = file.name.split('.').pop();
      const timestamp = Date.now();
      
      let fileName = options.fileName || `${timestamp}.${fileExt}`;
      let filePath = fileName;
      
      if (options.folder) {
        filePath = `${options.folder}/${fileName}`;
      }

      const { data, error } = await supabase.storage
        .from(options.bucket)
        .upload(filePath, file, {
          upsert: options.upsert || false
        });

      if (error) {
        return { url: null, path: null, error };
      }

      const { data: { publicUrl } } = supabase.storage
        .from(options.bucket)
        .getPublicUrl(data.path);

      return { url: publicUrl, path: data.path, error: null };
    } catch (error) {
      console.error('Erro no upload:', error);
      return { url: null, path: null, error };
    }
  }

  // Upload de imagem de produto
  async uploadProductImage(file: File, productId: string): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'product-images',
      folder: productId,
      fileName: `image_${Date.now()}.${file.name.split('.').pop()}`
    });
  }

  // Upload de documento de produto
  async uploadProductDocument(file: File, productId: string): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'product-documents',
      folder: productId,
      fileName: `doc_${Date.now()}.${file.name.split('.').pop()}`
    });
  }

  // Upload de vídeo de produto
  async uploadProductVideo(file: File, productId: string): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'product-videos',
      folder: productId,
      fileName: `video_${Date.now()}.${file.name.split('.').pop()}`
    });
  }

  // Upload de avatar de usuário
  async uploadUserAvatar(file: File, userId: string): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'user-avatars',
      folder: userId,
      fileName: `avatar.${file.name.split('.').pop()}`,
      upsert: true // Substitui o avatar existente
    });
  }

  // Upload de logo da empresa
  async uploadCompanyLogo(file: File, companyId: string): Promise<UploadResult> {
    return this.uploadFile(file, {
      bucket: 'company-logos',
      folder: companyId,
      fileName: `logo.${file.name.split('.').pop()}`,
      upsert: true // Substitui o logo existente
    });
  }

  // Deletar arquivo
  async deleteFile(bucket: BucketName, path: string): Promise<{ error: any }> {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);

      return { error };
    } catch (error) {
      console.error('Erro ao deletar arquivo:', error);
      return { error };
    }
  }

  // Deletar múltiplos arquivos
  async deleteFiles(bucket: BucketName, paths: string[]): Promise<{ error: any }> {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove(paths);

      return { error };
    } catch (error) {
      console.error('Erro ao deletar arquivos:', error);
      return { error };
    }
  }

  // Listar arquivos de uma pasta
  async listFiles(bucket: BucketName, folder?: string): Promise<{ files: any[], error: any }> {
    try {
      const { data: files, error } = await supabase.storage
        .from(bucket)
        .list(folder);

      return { files: files || [], error };
    } catch (error) {
      console.error('Erro ao listar arquivos:', error);
      return { files: [], error };
    }
  }

  // Obter URL pública de um arquivo
  getPublicUrl(bucket: BucketName, path: string): string {
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return publicUrl;
  }

  // Obter URL assinada (para arquivos privados)
  async getSignedUrl(bucket: BucketName, path: string, expiresIn: number = 3600): Promise<{ url: string | null, error: any }> {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(path, expiresIn);

      return { url: data?.signedUrl || null, error };
    } catch (error) {
      console.error('Erro ao gerar URL assinada:', error);
      return { url: null, error };
    }
  }

  // Validar tipo de arquivo
  validateFileType(file: File, allowedTypes: string[]): boolean {
    return allowedTypes.includes(file.type);
  }

  // Validar tamanho do arquivo
  validateFileSize(file: File, maxSizeInBytes: number): boolean {
    return file.size <= maxSizeInBytes;
  }

  // Validação completa de arquivo para imagens de produto
  validateProductImage(file: File): { valid: boolean; error?: string } {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!this.validateFileType(file, allowedTypes)) {
      return { valid: false, error: 'Tipo de arquivo não permitido. Use JPEG, PNG, WebP ou GIF.' };
    }

    if (!this.validateFileSize(file, maxSize)) {
      return { valid: false, error: 'Arquivo muito grande. Tamanho máximo: 5MB.' };
    }

    return { valid: true };
  }

  // Validação completa de arquivo para documentos de produto
  validateProductDocument(file: File): { valid: boolean; error?: string } {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ];
    const maxSize = 10 * 1024 * 1024; // 10MB

    if (!this.validateFileType(file, allowedTypes)) {
      return { valid: false, error: 'Tipo de arquivo não permitido. Use PDF, DOC, DOCX ou TXT.' };
    }

    if (!this.validateFileSize(file, maxSize)) {
      return { valid: false, error: 'Arquivo muito grande. Tamanho máximo: 10MB.' };
    }

    return { valid: true };
  }

  // Validação completa de arquivo para vídeos de produto
  validateProductVideo(file: File): { valid: boolean; error?: string } {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg'];
    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!this.validateFileType(file, allowedTypes)) {
      return { valid: false, error: 'Tipo de arquivo não permitido. Use MP4, WebM ou OGG.' };
    }

    if (!this.validateFileSize(file, maxSize)) {
      return { valid: false, error: 'Arquivo muito grande. Tamanho máximo: 50MB.' };
    }

    return { valid: true };
  }

  // Validação completa de arquivo para avatar de usuário
  validateUserAvatar(file: File): { valid: boolean; error?: string } {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSize = 2 * 1024 * 1024; // 2MB

    if (!this.validateFileType(file, allowedTypes)) {
      return { valid: false, error: 'Tipo de arquivo não permitido. Use JPEG, PNG ou WebP.' };
    }

    if (!this.validateFileSize(file, maxSize)) {
      return { valid: false, error: 'Arquivo muito grande. Tamanho máximo: 2MB.' };
    }

    return { valid: true };
  }

  // Validação completa de arquivo para logo da empresa
  validateCompanyLogo(file: File): { valid: boolean; error?: string } {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    const maxSize = 2 * 1024 * 1024; // 2MB

    if (!this.validateFileType(file, allowedTypes)) {
      return { valid: false, error: 'Tipo de arquivo não permitido. Use JPEG, PNG, WebP ou SVG.' };
    }

    if (!this.validateFileSize(file, maxSize)) {
      return { valid: false, error: 'Arquivo muito grande. Tamanho máximo: 2MB.' };
    }

    return { valid: true };
  }

  // Redimensionar imagem (usando canvas)
  async resizeImage(file: File, maxWidth: number, maxHeight: number, quality: number = 0.8): Promise<File> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calcular novas dimensões mantendo proporção
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Desenhar imagem redimensionada
        ctx?.drawImage(img, 0, 0, width, height);

        // Converter para blob
        canvas.toBlob((blob) => {
          if (blob) {
            const resizedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now()
            });
            resolve(resizedFile);
          } else {
            resolve(file);
          }
        }, file.type, quality);
      };

      img.src = URL.createObjectURL(file);
    });
  }
}

export const storageService = new StorageService();