import { cn } from "@/lib/utils";
import { CircleCheck, WifiOff, Loader2 } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();
  
  const config = {
    connected: {
      color: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
      icon: CircleCheck,
      label: "Connected"
    },
    pairing: {
      color: "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
      icon: Loader2,
      label: "Pairing",
      animate: true
    },
    offline: {
      color: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700",
      icon: WifiOff,
      label: "Offline"
    },
    disconnected: {
      color: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
      icon: WifiOff,
      label: "Disconnected"
    }
  };

  // Default to offline style if status unknown
  const style = config[normalizedStatus as keyof typeof config] || config.offline;
  const Icon = style.icon;

  return (
    <div className={cn(
      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shadow-sm",
      style.color,
      className
    )}>
      <Icon className={cn("w-3.5 h-3.5", style.animate && "animate-spin")} />
      <span>{style.label}</span>
    </div>
  );
}
