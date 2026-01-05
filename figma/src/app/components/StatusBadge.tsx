type Status = 'live' | 'warning' | 'down';

interface StatusBadgeProps {
  status: Status;
  label?: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const colors = {
    live: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    down: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  const dots = {
    live: 'bg-green-500',
    warning: 'bg-yellow-500',
    down: 'bg-red-500',
  };

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${colors[status]}`}>
      <div className={`w-2 h-2 rounded-full ${dots[status]} animate-pulse`} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
