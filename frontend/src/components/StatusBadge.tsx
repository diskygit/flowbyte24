type Status = 'live' | 'warning' | 'down' | 'active' | 'inactive';

interface StatusBadgeProps {
    status: Status;
    label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {

    const colors = {
        live: 'bg-[#05C180]/10 text-[#05C180] border-[#05C180]/20',
        warning: 'bg-[#FFB400]/10 text-[#FFB400] border-[#FFB400]/20',
        down: 'bg-[#FF335A]/10 text-[#FF335A] border-[#FF335A]/20',
        active: 'bg-[#05C180]/10 text-[#05C180] border-[#05C180]/20',
        inactive: 'bg-muted text-muted-foreground border-border'
    };

    const dots = {
        live: 'bg-[#05C180]',
        warning: 'bg-[#FFB400]',
        down: 'bg-[#FF335A]',
        active: 'bg-[#05C180]',
        inactive: 'bg-slate-400'
    };

    // Fallback
    const colorClass = colors[status] || colors.live;
    const dotClass = dots[status] || dots.live;

    return (
        <div className={`inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border ${colorClass}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${dotClass} animate-pulse`} />
            {label && <span className="text-xs font-medium uppercase tracking-wider">{label}</span>}
        </div>
    );
}
