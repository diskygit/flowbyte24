import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface GlassCardProps {
    children: ReactNode;
    className?: string;
    delay?: number;
    glow?: boolean;
}

export const GlassCard = ({ children, className = '', delay = 0, glow = false }: GlassCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: delay }}
            className={`glass-panel rounded-2xl p-6 ${glow ? 'shadow-[0_0_40px_-10px_rgba(67,97,238,0.3)] border-primary/20' : ''} ${className}`}
        >
            {/* Holographic noise/gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
            <div className="relative z-10 h-full">
                {children}
            </div>
        </motion.div>
    );
};
