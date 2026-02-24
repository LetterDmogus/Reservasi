import { Head, Link, router } from '@inertiajs/react';
import { Search, FileText, FileSpreadsheet, Download, CalendarDays, Filter, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Transaction, PaginatedResponse } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface Summary {
    total_debit: number;
    total_kredit: number;
    net_balance: number;
    total_transactions: number;
}

interface IndexProps {
    transactions: PaginatedResponse<Transaction> | null;
    summary: Summary | null;
    statuses: string[];
    filters: {
        start_date?: string;
        end_date?: string;
        type?: string;
        status?: string;
        search?: string;
    };
}

export default function Index({ transactions, summary, statuses, filters }: IndexProps) {
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');
    const [type, setType] = useState(filters.type || '');
    const [status, setStatus] = useState(filters.status || '');
    const [search, setSearch] = useState(filters.search || '');
    const isFirstRender = useRef(true);

    const hasDateRange = filters.start_date && filters.end_date;

    // Debounced search
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (!hasDateRange) return;

        const timer = setTimeout(() => {
            loadReport({ search });
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    const loadReport = (extraParams: Record<string, string> = {}) => {
        router.get(
            '/manager/reports/transactions',
            {
                start_date: startDate,
                end_date: endDate,
                type,
                status,
                search,
                ...extraParams,
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const handleLoadReport = () => {
        if (!startDate || !endDate) return;
        loadReport();
    };

    const handleFilterChange = (key: string, value: string) => {
        const newParams: Record<string, string> = {
            start_date: startDate,
            end_date: endDate,
            type,
            status,
            search,
        };
        newParams[key] = value;

        if (key === 'type') setType(value);
        if (key === 'status') setStatus(value);

        router.get('/manager/reports/transactions', newParams, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const getExportUrl = (format: 'pdf' | 'excel') => {
        const params = new URLSearchParams();
        if (startDate) params.set('start_date', startDate);
        if (endDate) params.set('end_date', endDate);
        if (type) params.set('type', type);
        if (status) params.set('status', status);
        if (search) params.set('search', search);
        return `/manager/reports/transactions/export-${format}?${params.toString()}`;
    };

    const breadcrumbs = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Reports', href: '#' },
        { title: 'Transaction Report', href: '/manager/reports/transactions' },
    ];

    const formatCurrency = (amount: number) => {
        return 'Rp ' + new Intl.NumberFormat('id-ID').format(amount);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transaction Report" />

            <div className="py-8">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">

                    {/* Page Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold flex items-center gap-2">
                                <FileText className="h-6 w-6 text-primary" />
                                Laporan Transaksi Keuangan
                            </h1>
                            <p className="text-sm text-muted-foreground mt-1">
                                Pilih rentang tanggal untuk melihat laporan transaksi
                            </p>
                        </div>

                        {/* Export Buttons */}
                        {hasDateRange && transactions && (
                            <div className="flex gap-2">
                                <a href={getExportUrl('pdf')} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" className="gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950">
                                        <Download className="h-4 w-4" />
                                        Export PDF
                                    </Button>
                                </a>
                                <a href={getExportUrl('excel')} target="_blank" rel="noopener noreferrer">
                                    <Button variant="outline" className="gap-2 border-green-200 text-green-600 hover:bg-green-50 hover:text-green-700 dark:border-green-800 dark:text-green-400 dark:hover:bg-green-950">
                                        <FileSpreadsheet className="h-4 w-4" />
                                        Export Excel
                                    </Button>
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Date Range Selector Card */}
                    <div className="bg-sidebar rounded-xl border border-border p-6 shadow-sm">
                        <div className="flex items-center gap-2 mb-4">
                            <CalendarDays className="h-5 w-5 text-primary" />
                            <h2 className="font-semibold text-base">Pilih Periode Laporan</h2>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4 items-end">
                            <div className="flex-1 w-full">
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Tanggal Mulai</label>
                                <Input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full"
                                />
                            </div>
                            <div className="flex-1 w-full">
                                <label className="block text-sm font-medium text-muted-foreground mb-1.5">Tanggal Akhir</label>
                                <Input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    min={startDate}
                                    className="w-full"
                                />
                            </div>
                            <Button
                                onClick={handleLoadReport}
                                disabled={!startDate || !endDate}
                                className="w-full sm:w-auto px-8"
                            >
                                <Search className="h-4 w-4 mr-2" />
                                Tampilkan Laporan
                            </Button>
                        </div>
                    </div>

                    {/* Show content only when date range is selected */}
                    {hasDateRange && (
                        <>
                            {/* Summary Cards */}
                            {summary && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div className="bg-sidebar rounded-xl border border-border p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Transaksi</p>
                                                <p className="text-2xl font-bold mt-1">{summary.total_transactions}</p>
                                            </div>
                                            <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                                <ArrowRightLeft className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-sidebar rounded-xl border border-border p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Debit</p>
                                                <p className="text-2xl font-bold mt-1 text-green-600 dark:text-green-400">{formatCurrency(summary.total_debit)}</p>
                                            </div>
                                            <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-sidebar rounded-xl border border-border p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Kredit</p>
                                                <p className="text-2xl font-bold mt-1 text-red-600 dark:text-red-400">{formatCurrency(summary.total_kredit)}</p>
                                            </div>
                                            <div className="h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                                <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-sidebar rounded-xl border border-border p-5 shadow-sm">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Saldo Bersih</p>
                                                <p className={`text-2xl font-bold mt-1 ${summary.net_balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                    {formatCurrency(summary.net_balance)}
                                                </p>
                                            </div>
                                            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${summary.net_balance >= 0 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                                                {summary.net_balance >= 0
                                                    ? <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                                                    : <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                                                }
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Filters Bar */}
                            <div className="bg-sidebar rounded-xl border border-border p-4 shadow-sm">
                                <div className="flex items-center gap-2 mb-3">
                                    <Filter className="h-4 w-4 text-muted-foreground" />
                                    <span className="text-sm font-medium text-muted-foreground">Filter</span>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Cari nama pengguna atau deskripsi..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="pl-9"
                                        />
                                    </div>
                                    <select
                                        value={type}
                                        onChange={(e) => handleFilterChange('type', e.target.value)}
                                        className="h-9 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="">Semua Tipe</option>
                                        <option value="debit">Debit</option>
                                        <option value="kredit">Kredit</option>
                                    </select>
                                    <select
                                        value={status}
                                        onChange={(e) => handleFilterChange('status', e.target.value)}
                                        className="h-9 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="">Semua Status</option>
                                        {statuses.map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Transaction Table */}
                            {transactions && (
                                <>
                                    <div className="bg-sidebar shadow-sm rounded-xl overflow-hidden border border-border">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="w-[50px]">No</TableHead>
                                                    <TableHead className="w-[110px]">Tanggal</TableHead>
                                                    <TableHead>Pengguna</TableHead>
                                                    <TableHead>Deskripsi</TableHead>
                                                    <TableHead>Kode Reservasi</TableHead>
                                                    <TableHead className="w-[80px]">Tipe</TableHead>
                                                    <TableHead className="text-right w-[130px]">Jumlah</TableHead>
                                                    <TableHead className="w-[100px]">Status</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {transactions.data.length > 0 ? (
                                                    transactions.data.map((transaction, index) => (
                                                        <TableRow key={transaction.id}>
                                                            <TableCell className="text-muted-foreground">
                                                                {(transactions.current_page - 1) * transactions.per_page + index + 1}
                                                            </TableCell>
                                                            <TableCell className="font-medium text-sm">
                                                                {new Date(transaction.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex flex-col">
                                                                    <span className="text-sm font-medium">{transaction.user?.name}</span>
                                                                    <span className="text-xs text-muted-foreground">{transaction.user?.email}</span>
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <div className="flex flex-col min-w-[180px]">
                                                                    <span className="text-sm truncate">{transaction.desc}</span>
                                                                    {transaction.reservation && (
                                                                        <span className="text-xs text-primary">
                                                                            Ref: {transaction.reservation.reservation_code}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">
                                                                    {transaction.reservation?.reservation_code ?? '-'}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${transaction.type === 'debit'
                                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                                    }`}>
                                                                    {transaction.type.toUpperCase()}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="text-right font-mono font-medium">
                                                                {formatCurrency(transaction.amount)}
                                                            </TableCell>
                                                            <TableCell>
                                                                <span className="text-xs px-2 py-1 rounded-full bg-muted font-medium">
                                                                    {transaction.status}
                                                                </span>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="h-24 text-center">
                                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                                <FileText className="h-8 w-8" />
                                                                <span>Tidak ada transaksi ditemukan untuk periode ini.</span>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>

                                    {/* Pagination */}
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-muted-foreground">
                                            Menampilkan {transactions.from || 0} sampai {transactions.to || 0} dari {transactions.total} transaksi
                                        </div>
                                        <div className="flex gap-1.5">
                                            {transactions.links.map((link, i) => (
                                                <Link
                                                    key={i}
                                                    href={link.url || '#'}
                                                    className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${link.active
                                                        ? 'bg-primary text-primary-foreground border-primary'
                                                        : 'bg-background hover:bg-accent border-border'
                                                        } ${!link.url && 'opacity-50 cursor-not-allowed pointer-events-none'}`}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </>
                    )}

                    {/* Empty State — No dates selected */}
                    {!hasDateRange && (
                        <div className="bg-sidebar rounded-xl border border-border p-12 shadow-sm">
                            <div className="flex flex-col items-center justify-center text-center gap-4">
                                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                                    <CalendarDays className="h-8 w-8 text-primary" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold">Pilih Periode Laporan</h3>
                                    <p className="text-sm text-muted-foreground mt-1 max-w-md">
                                        Silakan pilih tanggal mulai dan tanggal akhir pada form di atas, kemudian klik "Tampilkan Laporan" untuk melihat data transaksi.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </AppLayout>
    );
}
