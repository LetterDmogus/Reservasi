import { Head, usePage, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, SharedData, Reservation, AssetUnit } from '@/types';
import { ChartCard } from '@/components/dashboard/chart-card';
import { StatCard } from '@/components/dashboard/stat-card';
import {
    CreditCard, DollarSign, Package, Clock, LayoutGrid,
    ArrowRight, XCircle, CheckCircle, Info, Search,
    Activity as ActivityIcon, HardDrive, AlertTriangle,
    Eye
} from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState, useEffect } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

// Dummy Data for Graphs (Kept for Admin)
const todayData = [
    { time: '08:00', value: 120 },
    { time: '10:00', value: 300 },
    { time: '12:00', value: 200 },
    { time: '14:00', value: 450 },
    { time: '16:00', value: 320 },
    { time: '18:00', value: 600 },
];

const monthData = [
    { day: '1', value: 1200 },
    { day: '5', value: 3000 },
    { day: '10', value: 2000 },
    { day: '15', value: 4500 },
    { day: '20', value: 3200 },
    { day: '25', value: 6000 },
    { day: '30', value: 4800 },
];

interface DashboardProps {
    // Admin Props
    adminStats?: {
        total_sales: number;
        total_income: number;
        yesterday_income: number;
        income_change: number;
    };
    graphData?: {
        monthly: any[];
        daily: any[];
        yesterday: any[];
    };

    // Manager Props
    managerStats?: {
        total_income: number;
        total_orders: number;
    };
    recentTransactions?: Array<{
        id: number;
        user_name: string;
        amount: number;
        date: string;
        type: string;
    }>;

    // User Props
    reservations?: {
        pending: Reservation[];
        approved: Reservation[];
        completed: Reservation[];
        rejected: Reservation[];
        cancelled: Reservation[];
    };
    // Shared Stats (Type varies by role)
    stats?: any;

    // Staff Props
    recentActivities?: Array<{
        id: number;
        user_name: string;
        asset_name: string;
        serial_number: string;
        status: string;
        date: string;
    }>;
    unitSearchResult?: AssetUnit | null;
    filters?: {
        unit_search?: string;
    };
}

export default function Dashboard({ adminStats, graphData, managerStats, recentTransactions, reservations, stats, recentActivities, unitSearchResult, filters }: DashboardProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;
    const roleId = user?.role_id;

    // Admin: 4, Superadmin: 5
    const isAdmin = roleId === 4 || roleId === 5;
    const isManager = roleId === 3;
    const isStaff = roleId === 2;
    const isUser = roleId === 1;

    const [activeTab, setActiveTab] = useState<keyof NonNullable<DashboardProps['reservations']>>('approved');
    const [unitSearch, setUnitSearch] = useState(filters?.unit_search || '');
    const [graphTimeframe, setGraphTimeframe] = useState<'monthly' | 'daily' | 'yesterday'>('daily');

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    const handleCancel = (reservationId: number) => {
        if (confirm('Are you sure you want to cancel this reservation and get a refund?')) {
            router.post(`/reservations/${reservationId}/cancel`, {}, {
                preserveScroll: true
            });
        }
    };

    const handleUnitSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/dashboard', { unit_search: unitSearch }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending': return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-none uppercase text-[10px]">Pending</Badge>;
            case 'approved': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none uppercase text-[10px]">In Loan</Badge>;
            case 'completed': return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none uppercase text-[10px]">Completed</Badge>;
            case 'rejected': return <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-none uppercase text-[10px]">Rejected</Badge>;
            case 'cancelled': return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-none uppercase text-[10px]">Cancelled</Badge>;
            default: return <Badge variant="outline" className="text-[10px]">{status.toUpperCase()}</Badge>;
        }
    };

    const getUnitStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
            case 'available': return <Badge className="bg-green-100 text-green-700">Available</Badge>;
            case 'rented': return <Badge className="bg-blue-100 text-blue-700">In Loan</Badge>;
            case 'maintenance': return <Badge className="bg-yellow-100 text-yellow-700">Maintenance</Badge>;
            case 'broken': return <Badge className="bg-red-100 text-red-700">Broken</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    const renderReservationTable = (data: Reservation[]) => {
        if (data.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center border-2 border-dashed rounded-lg bg-muted/20">
                    <div className="p-4 bg-muted rounded-full mb-4">
                        <Package className="size-8 text-muted-foreground" />
                    </div>
                    <h4 className="text-lg font-medium mb-1">No {activeTab} reservations</h4>
                    <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
                        Explore our catalog to find assets you want to rent.
                    </p>
                    <Link href="/catalog">
                        <Button variant="outline" size="sm" className="gap-2">
                            Go to Catalog <ArrowRight className="size-4" />
                        </Button>
                    </Link>
                </div>
            );
        }

        return (
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Asset(s)</TableHead>
                            <TableHead>Dates</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((res) => (
                            <TableRow key={res.id}>
                                <TableCell className="max-w-[250px]">
                                    <div className="flex flex-col gap-1">
                                        {res.reservation_details?.map((detail, idx) => (
                                            <div key={detail.id} className={idx > 0 ? "pt-1 border-t border-border/50" : ""}>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium">{detail.asset_unit?.asset_type.name || 'N/A'}</span>
                                                    <span className="text-[10px] text-muted-foreground font-mono">{detail.asset_unit?.serial_number}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col text-xs text-muted-foreground">
                                        <span>Start: {res.reservation_details?.[0]?.start_date}</span>
                                        <span>End: {res.reservation_details?.[0]?.end_date}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{getStatusBadge(res.status)}</TableCell>
                                <TableCell className="text-right">
                                    {res.status === 'pending' && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive h-8 px-2 hover:bg-destructive/10"
                                            onClick={() => handleCancel(res.id)}
                                        >
                                            <XCircle className="size-3 mr-1" /> Cancel
                                        </Button>
                                    )}
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <Info className="size-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-4 p-4 lg:p-8 max-w-7xl mx-auto w-full">
                {isAdmin ? (
                    <div className="space-y-6">
                        <div className="flex flex-col gap-2">
                            <h1 className="text-3xl font-bold tracking-tight">Admin Overview</h1>
                            <p className="text-muted-foreground text-lg">Financial performance and order monitoring.</p>
                        </div>

                        {/* Top Cards */}
                        <div className="grid gap-4 md:grid-cols-3">
                            <StatCard
                                title="Total Sales"
                                value={adminStats?.total_sales || 0}
                                icon={Package}
                                className="bg-primary/5 dark:bg-primary/10 border-primary/20"
                                description="Total completed reservations"
                            />
                            <StatCard
                                title="Total Income"
                                value={formatCurrency(adminStats?.total_income || 0)}
                                icon={DollarSign}
                                className="bg-green-500/5 dark:bg-green-500/10 border-green-500/20"
                                description="Overall revenue from transactions"
                            />
                            <StatCard
                                title="Yesterday's Income"
                                value={formatCurrency(adminStats?.yesterday_income || 0)}
                                icon={CreditCard}
                                trend={{
                                    value: Math.abs(adminStats?.income_change || 0),
                                    direction: (adminStats?.income_change || 0) >= 0 ? 'up' : 'down',
                                    label: 'from day before'
                                }}
                                className="bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20"
                            />
                        </div>

                        {/* Interactive Graphs */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-semibold tracking-tight">Performance Analytics</h3>
                                <div className="flex gap-1 p-1 bg-muted/50 rounded-lg">
                                    {(['yesterday', 'daily', 'monthly'] as const).map((t) => (
                                        <Button
                                            key={t}
                                            variant={graphTimeframe === t ? 'secondary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setGraphTimeframe(t)}
                                            className="capitalize h-8 text-xs px-3"
                                        >
                                            {t === 'daily' ? 'Last 30 Days' : t === 'monthly' ? 'This Year' : t}
                                        </Button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col gap-6">
                                <div className="h-[350px]">
                                    <ChartCard
                                        title={`${graphTimeframe.charAt(0).toUpperCase() + graphTimeframe.slice(1)} Income`}
                                        data={graphData?.[graphTimeframe] || []}
                                        dataKey="income"
                                        xAxisKey="label"
                                        color="#16a34a"
                                        isCurrency={true}
                                    />
                                </div>
                                <div className="h-[350px]">
                                    <ChartCard
                                        title={`${graphTimeframe.charAt(0).toUpperCase() + graphTimeframe.slice(1)} Orders`}
                                        data={graphData?.[graphTimeframe] || []}
                                        dataKey="orders"
                                        xAxisKey="label"
                                        color="#2563eb"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ) : isManager ? (
                    <div className="space-y-8">
                        <div className="flex flex-col gap-2">
                            <h1 className="text-3xl font-bold tracking-tight">Manager Dashboard</h1>
                            <p className="text-muted-foreground text-lg">Financial monitoring and reporting oversight.</p>
                        </div>

                        {/* Manager Stats */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <StatCard
                                title="Total Revenue"
                                value={formatCurrency(managerStats?.total_income || 0)}
                                icon={DollarSign}
                                description="Total income from all transactions"
                                className="bg-green-500/5 dark:bg-green-500/10 border-green-500/20"
                            />
                            <StatCard
                                title="Total Orders"
                                value={managerStats?.total_orders || 0}
                                icon={Package}
                                description="Completed and approved reservations"
                                className="bg-primary/5 dark:bg-primary/10 border-primary/20"
                            />
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-semibold tracking-tight">Recent Financial Transactions</h3>
                                <Link href="/manager/reports/transactions">
                                    <Button variant="outline" size="sm" className="gap-2">
                                        View All Reports <ArrowRight className="size-4" />
                                    </Button>
                                </Link>
                            </div>

                            <div className="rounded-md border bg-card">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>User</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead className="text-right">Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentTransactions && recentTransactions.length > 0 ? (
                                            recentTransactions.map((t) => (
                                                <TableRow key={t.id}>
                                                    <TableCell className="font-medium">{t.user_name}</TableCell>
                                                    <TableCell>{formatCurrency(t.amount)}</TableCell>
                                                    <TableCell>
                                                        <Badge variant={t.type === 'kredit' ? 'default' : 'secondary'} className="capitalize">
                                                            {t.type}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-right text-muted-foreground">{t.date}</TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                                    No transactions recorded.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>
                ) : isStaff ? (
                    <div className="space-y-8">
                        <div className="flex flex-col gap-2">
                            <h1 className="text-3xl font-bold tracking-tight">Staff Overview</h1>
                            <p className="text-muted-foreground text-lg">Manage operations and monitor asset health.</p>
                        </div>

                        {/* Focus Metrics */}
                        <div className="grid gap-4 md:grid-cols-3">
                            <StatCard
                                title="Pending Approvals"
                                value={stats?.pending_loans || 0}
                                icon={Clock}
                                description="Reservations awaiting staff decision"
                                className="bg-yellow-500/5 dark:bg-yellow-500/10 border-yellow-500/20"
                            />
                            <StatCard
                                title="Returns Due Today"
                                value={stats?.returns_today || 0}
                                icon={Package}
                                description="Items expected to be returned today"
                                className="bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20"
                            />
                            <StatCard
                                title="Under Maintenance"
                                value={stats?.maintenance || 0}
                                icon={AlertTriangle}
                                description="Broken or maintenance units"
                                className="bg-red-500/5 dark:bg-red-500/10 border-red-500/20"
                            />
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            {/* Quick Search */}
                            <div className="space-y-4">
                                <h3 className="text-xl font-semibold tracking-tight">Quick Asset Search</h3>
                                <div className="p-6 bg-card rounded-lg border shadow-sm">
                                    <form onSubmit={handleUnitSearch} className="flex gap-2">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Enter Serial Number or Name..."
                                                className="pl-9"
                                                value={unitSearch}
                                                onChange={(e) => setUnitSearch(e.target.value)}
                                            />
                                        </div>
                                        <Button type="submit">Search</Button>
                                    </form>

                                    {unitSearchResult ? (
                                        <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border animate-in fade-in slide-in-from-top-2">
                                            <div className="flex justify-between items-start">
                                                <div className="space-y-1">
                                                    <p className="text-xs font-mono text-muted-foreground">{unitSearchResult.serial_number}</p>
                                                    <h4 className="font-bold text-lg">{unitSearchResult.asset_type?.name}</h4>
                                                    <p className="text-sm text-muted-foreground">{unitSearchResult.name}</p>
                                                </div>
                                                {getUnitStatusBadge(unitSearchResult.status)}
                                            </div>
                                            <div className="mt-4 flex gap-2">
                                                <Link href={`/admin/asset-units?search=${unitSearchResult.serial_number}`}>
                                                    <Button variant="outline" size="sm" className="gap-1">
                                                        <Eye className="size-4" /> View Details
                                                    </Button>
                                                </Link>
                                            </div>
                                        </div>
                                    ) : filters?.unit_search && (
                                        <div className="mt-6 text-center py-8 bg-muted/30 rounded-lg border border-dashed text-muted-foreground">
                                            No asset found for "{filters.unit_search}"
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Activities */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-semibold tracking-tight">Recent Activities</h3>
                                    <Link href="/staff/reservations" className="text-sm text-primary hover:underline">View all</Link>
                                </div>
                                <div className="bg-card rounded-lg border shadow-sm overflow-hidden">
                                    <div className="divide-y">
                                        {recentActivities && recentActivities.length > 0 ? (
                                            recentActivities.map((activity) => (
                                                <div key={activity.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 bg-primary/10 rounded-full">
                                                            <ActivityIcon className="size-4 text-primary" />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">
                                                                <span className="font-bold">{activity.user_name}</span> processed <span className="font-bold">{activity.asset_name}</span>
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">{activity.date} • SN: {activity.serial_number}</span>
                                                        </div>
                                                    </div>
                                                    {getStatusBadge(activity.status)}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-8 text-center text-muted-foreground italic">
                                                No recent loan activities.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : isUser ? (
                    <div className="space-y-8">
                        <div className="flex flex-col gap-2">
                            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.name}!</h1>
                            <p className="text-muted-foreground text-lg">Here's an overview of your asset reservations.</p>
                        </div>

                        {/* User Statistics */}
                        <div className="grid gap-4 md:grid-cols-3">
                            <StatCard
                                title="Active & Pending"
                                value={stats?.approved || 0}
                                icon={Package}
                                description="Items awaiting or currently in your possession"
                                className="bg-primary/5 dark:bg-primary/10 border-primary/20"
                            />
                            <StatCard
                                title="Late Returns"
                                value={stats?.late_returned || 0}
                                icon={Clock}
                                description="Overdue items that need immediate attention"
                                className={stats?.late_returned && stats.late_returned > 0 ? "bg-red-500/5 dark:bg-red-500/10 border-red-500/20 shadow-red-500/10" : ""}
                            />
                            <StatCard
                                title="Total Reservations"
                                value={stats?.total_reservations || 0}
                                icon={LayoutGrid}
                                description="Lifetime total of assets requested"
                                className="bg-sidebar border-border"
                            />
                        </div>

                        {/* User Reservation Flow */}
                        <div className="space-y-6">
                            <div className="flex flex-col gap-4">
                                <h3 className="text-xl font-semibold tracking-tight">My Reservations</h3>
                                <div className="flex overflow-x-auto gap-1 p-1 bg-muted/50 rounded-lg w-fit whitespace-nowrap">
                                    {(['pending', 'approved', 'completed', 'rejected', 'cancelled'] as const).map((status) => (
                                        <button
                                            key={status}
                                            onClick={() => setActiveTab(status)}
                                            className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === status
                                                ? 'bg-card text-foreground shadow-sm'
                                                : 'text-muted-foreground hover:text-foreground'
                                                }`}
                                        >
                                            <span className="capitalize">{status === 'approved' ? 'In Loan' : status}</span>
                                            {reservations && reservations[status].length > 0 && (
                                                <span className={`ml-2 px-1.5 py-0.5 text-[10px] rounded-full ${activeTab === status ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20'
                                                    }`}>
                                                    {reservations[status].length}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="transition-all duration-300">
                                {reservations && renderReservationTable(reservations[activeTab])}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex h-[calc(100vh-10rem)] items-center justify-center rounded-lg border border-dashed shadow-sm">
                        <div className="flex flex-col items-center gap-1 text-center">
                            <h3 className="text-2xl font-bold tracking-tight">Welcome to Reservasi!</h3>
                            <p className="text-sm text-muted-foreground">Your dashboard content will be updated soon.</p>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
