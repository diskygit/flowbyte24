import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function GlassCard({ children, className = '', glow = false }: GlassCardProps) {
  return (
    <div
      className={`
        relative rounded-xl border border-primary/20 bg-card/50 backdrop-blur-sm p-6
        ${glow ? 'shadow-[0_0_20px_rgba(59,130,246,0.15)]' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
