import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    trend?: {
        value: number;
        label: string;
        direction: 'up' | 'down';
    };
    icon?: LucideIcon;
    className?: string;
    description?: string;
}

export function StatCard({ title, value, trend, icon: Icon, className, description }: StatCardProps) {
    return (
        <Card className={cn('overflow-hidden', className)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                    {title}
                </CardTitle>
                {Icon && <Icon className="size-4 text-muted-foreground" />}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {(trend || description) && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        {trend && (
                            <span className={cn(
                                "flex items-center font-medium",
                                trend.direction === 'up' ? "text-green-500" : "text-red-500"
                            )}>
                                {trend.direction === 'up' ? <ArrowUp className="size-3 mr-1" /> : <ArrowDown className="size-3 mr-1" />}
                                {trend.value}%
                            </span>
                        )}
                        {trend && <span className="text-muted-foreground opacity-70 ml-1">{trend.label}</span>}
                        {!trend && description}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
