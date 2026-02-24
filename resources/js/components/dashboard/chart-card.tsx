import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface ChartCardProps {
    title: string;
    data: any[];
    dataKey: string;
    xAxisKey: string;
    color?: string;
    isCurrency?: boolean;
}

type ChartType = 'area' | 'bar' | 'line';

export function ChartCard({ title, data, dataKey, xAxisKey, color = "#8884d8", isCurrency = false }: ChartCardProps) {
    const [chartType, setChartType] = useState<ChartType>('area');

    const formatYAxis = (value: number) => {
        if (!isCurrency) return value.toString();

        if (value >= 1000000) {
            return `Rp ${(value / 1000000).toFixed(1)}jt`;
        }
        if (value >= 1000) {
            return `Rp ${(value / 1000).toFixed(0)}rb`;
        }
        return `Rp ${value}`;
    };

    const renderChart = () => {
        const CommonProps = {
            data: data,
            margin: { top: 10, right: 10, left: 20, bottom: 0 },
        };

        const ChartComponents = {
            area: AreaChart,
            bar: BarChart,
            line: LineChart,
        };

        const DataComponents = {
            area: Area,
            bar: Bar,
            line: Line,
        };

        const SelectedChart = ChartComponents[chartType];
        const SelectedData = DataComponents[chartType];

        return (
            <ResponsiveContainer width="100%" height="100%">
                <SelectedChart {...CommonProps}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                    <XAxis
                        dataKey={xAxisKey}
                        stroke="#888888"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#888888"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={formatYAxis}
                        width={60}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            borderColor: 'hsl(var(--border))',
                            borderRadius: 'calc(var(--radius) - 2px)',
                            color: 'hsl(var(--card-foreground))'
                        }}
                        itemStyle={{ color: 'hsl(var(--primary))' }}
                        cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
                        formatter={(value: any) => [isCurrency ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(value)) : value, title]}
                    />
                    <SelectedData
                        {...({
                            type: "monotone",
                            dataKey: dataKey,
                            stroke: color,
                            fill: color,
                            strokeWidth: 2,
                            activeDot: { r: 6 },
                            ...(chartType === 'bar' ? { radius: [4, 4, 0, 0] } : {}),
                            fillOpacity: chartType === 'area' ? 0.2 : 1
                        } as any)}
                    />
                </SelectedChart>
            </ResponsiveContainer>
        );
    };

    return (
        <Card className="col-span-1 h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-normal">{title}</CardTitle>
                <Select value={chartType} onValueChange={(v: ChartType) => setChartType(v)}>
                    <SelectTrigger className="w-[100px] h-8 text-xs">
                        <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="area">Area</SelectItem>
                        <SelectItem value="bar">Bar</SelectItem>
                        <SelectItem value="line">Line</SelectItem>
                    </SelectContent>
                </Select>
            </CardHeader>
            <CardContent>
                <div className="h-[200px] w-full mt-4">
                    {renderChart()}
                </div>
            </CardContent>
        </Card>
    );
}
