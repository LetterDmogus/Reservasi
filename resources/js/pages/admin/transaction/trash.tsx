import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, RefreshCw, Trash2, Search } from 'lucide-react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Transaction, PaginatedResponse } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface TrashProps {
    items: PaginatedResponse<Transaction>;
    filters: {
        search?: string;
    };
}

export default function Trash({ items, filters }: TrashProps) {
    const [search, setSearch] = useState(filters.search || '');

    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/transaction/trash',
                { search: search },
                { preserveState: true, preserveScroll: true, replace: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
    };

    const restoreTransaction = (id: number) => {
        if (confirm('Are you sure you want to restore this transaction?')) {
            router.post(`/transaction/${id}/restore`, {}, {
                preserveScroll: true,
            });
        }
    };

    const forceDeleteTransaction = (id: number) => {
        if (confirm('WARNING: This will permanently delete the transaction. This action cannot be undone!')) {
            router.delete(`/transaction/${id}/force-delete`, {
                preserveScroll: true,
            });
        }
    };

    const breadcrumbs = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Transactions', href: '/transactions' },
        { title: 'Recycle Bin', href: '/transaction/trash' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transaction Recycle Bin" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                        <div className="flex items-center gap-4 w-full md:w-auto">
                            <Link href="/transactions">
                                <Button variant="ghost" size="icon">
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                            </Link>
                            <h2 className="text-xl font-semibold">Transaction Recycle Bin</h2>
                        </div>
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search trashed transactions..."
                                value={search}
                                onChange={onSearchChange}
                                className="pl-9"
                            />
                        </div>
                    </div>

                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden border border-border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>User</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead className="text-right">Deleted At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.data.length > 0 ? (
                                    items.data.map((transaction) => (
                                        <TableRow key={transaction.id}>
                                            <TableCell>
                                                {new Date(transaction.date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                {transaction.user?.name || 'Unknown User'}
                                            </TableCell>
                                            <TableCell>
                                                <div className="max-w-[300px] truncate">
                                                    {transaction.desc}
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-mono">
                                                Rp {new Intl.NumberFormat('id-ID').format(transaction.amount)}
                                            </TableCell>
                                            <TableCell className="text-right text-xs text-muted-foreground">
                                                {transaction.deleted_at ? new Date(transaction.deleted_at).toLocaleString() : 'N/A'}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => restoreTransaction(transaction.id)}
                                                        title="Restore"
                                                        className="text-primary hover:text-primary hover:bg-primary/10"
                                                    >
                                                        <RefreshCw className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => forceDeleteTransaction(transaction.id)}
                                                        title="Delete Permanently"
                                                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            No trashed transactions found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                            Showing {items.from || 0} to {items.to || 0} of {items.total} trashed items
                        </div>
                        <div className="flex gap-2">
                            {items.links.map((link, i) => (
                                <Link
                                    key={i}
                                    href={link.url || '#'}
                                    className={`px-3 py-1 text-sm rounded-md border ${link.active
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-background hover:bg-accent'
                                        } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
