import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search, Trash2, History } from 'lucide-react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Transaction, PaginatedResponse, User, Reservation } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import TransactionForm from '@/components/form/transaction-form';

interface IndexProps {
    transactions: PaginatedResponse<Transaction>;
    users: User[];
    reservations: Reservation[];
    filters: {
        search?: string;
    };
}

export default function Index({ transactions, users, reservations, filters }: IndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/transactions',
                { search: search },
                { preserveState: true, preserveScroll: true, replace: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
    };

    const deleteTransaction = (id: number) => {
        if (confirm('Are you sure you want to move this transaction to trash?')) {
            router.delete(`/transactions/${id}`, {
                preserveScroll: true,
            });
        }
    };

    const breadcrumbs = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Transactions', href: '/transactions' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search transactions..."
                                value={search}
                                onChange={onSearchChange}
                                className="pl-9"
                            />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            <Link href="/transaction/trash">
                                <Button variant="outline" className="w-full md:w-auto">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Recycle Bin
                                </Button>
                            </Link>
                            <Button onClick={() => setIsCreateModalOpen(true)} className="w-full md:w-auto">
                                <Plus className="mr-2 h-4 w-4" />
                                Add Transaction
                            </Button>
                        </div>
                    </div>

                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden border border-border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>User</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {transactions.data.length > 0 ? (
                                    transactions.data.map((transaction) => (
                                        <TableRow key={transaction.id}>
                                            <TableCell className="font-medium">
                                                {new Date(transaction.date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span>{transaction.user.name}</span>
                                                    <span className="text-xs text-muted-foreground">{transaction.user.email}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col min-w-[200px]">
                                                    <span className="truncate">{transaction.desc}</span>
                                                    {transaction.reservation && (
                                                        <span className="text-xs text-primary">
                                                            Ref: {transaction.reservation.reservation_code}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${transaction.type === 'debit'
                                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                    }`}>
                                                    {transaction.type.toUpperCase()}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right font-mono">
                                                Rp {new Intl.NumberFormat('id-ID').format(transaction.amount)}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-xs">{transaction.status}</span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => deleteTransaction(transaction.id)}
                                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            No transactions found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                            Showing {transactions.from || 0} to {transactions.to || 0} of {transactions.total} transactions
                        </div>
                        <div className="flex gap-2">
                            {transactions.links.map((link, i) => (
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

            <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Add New Transaction</DialogTitle>
                    </DialogHeader>
                    <TransactionForm
                        users={users}
                        reservations={reservations}
                        onSuccess={() => setIsCreateModalOpen(false)}
                        onCancel={() => setIsCreateModalOpen(false)}
                    />
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
