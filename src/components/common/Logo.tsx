import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
  showText?: boolean;
  variant?: 'horizontal' | 'vertical';
}

const sizeClasses = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
  xl: 'h-12 w-12',
  '2xl': 'h-16 w-16',
  '3xl': 'h-20 w-20',
  '4xl': 'h-28 w-28',
  '5xl': 'h-40 w-40',
};

const logoSources = {
  horizontal: '/logo-horizontal.svg',
  vertical: '/logo-qrpack.svg',
};

export function Logo({ className, size = 'md', showText = true, variant = 'horizontal' }: LogoProps) {
  return (
    <div className={cn('flex items-center', className)}>
      <img
        src={logoSources[variant]}
        alt="QR Pack Logo"
        className={cn(sizeClasses[size], 'object-contain')}
        onError={(e) => {
          // Fallback para caso o SVG não carregue
          const target = e.target as HTMLImageElement;
          target.style.display = 'none';
        }}
      />
    </div>
  );
}