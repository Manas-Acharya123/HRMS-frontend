import { LucideIcon } from "lucide-react";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: "primary" | "success" | "warning" | "destructive";

  iconClassName?: string;
  valueClassName?: string;
}

export const StatsCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
  color = "primary",

  iconClassName,
  valueClassName,
}: StatsCardProps) => {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    destructive: "bg-destructive/10 text-destructive",
  };

  const iconContainerClass = `p-2 sm:p-3 ${colorClasses[color]}`;
  const defaultIconClass = "h-5 w-5 sm:h-6 sm:w-6";
  const defaultValueClass = "text-2xl sm:text-3xl";

  return (
    <Card className="p-4 sm:p-6 h-full flex flex-col justify-between hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>

          <p className={cn("mt-2 font-bold", defaultValueClass, valueClassName)}>{value}</p>

          {trend && (
            <p
              className={`mt-1 text-xs ${trendUp ? "text-success" : "text-destructive"
                }`}
            >
              {trend}
            </p>
          )}
        </div>

        <div className={`rounded-lg ${iconContainerClass}`}>
          <Icon className={cn(defaultIconClass, iconClassName)} />
        </div>
      </div>
    </Card>
  );
};