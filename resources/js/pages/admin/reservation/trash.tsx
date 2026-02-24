import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react'; // Cleaned up imports
import { Reservation, PaginatedResponse, BreadcrumbItem } from '@/types';
import { useState, useEffect, useRef } from 'react';

interface TrashProps {
    items: PaginatedResponse<Reservation>; // items passed from RecycleBinController
    filters: {
        search?: string;
    };
    resource: string;
}

export default function Trash({ items, filters, resource }: TrashProps) {
    const [search, setSearch] = useState(filters.search || '');
    const isFirstRender = useRef(true);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Reservation',
            href: '/reservations',
        },
        {
            title: 'Recycle Bin',
            href: `/reservation/trash`,
        },
    ];

    // Debounce search
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                `/${resource}/trash`,
                { search: search },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, resource]);

    const restore = (id: number) => {
        if (confirm('Are you sure you want to restore this reservation?')) {
            router.post(`/${resource}/${id}/restore`);
        }
    };

    const forceDelete = (id: number) => {
        if (confirm('Are you sure you want to permanently delete this reservation? This action cannot be undone.')) {
            router.delete(`/${resource}/${id}/force-delete`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reservation Recycle Bin" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-end mb-4">
                        <div className="flex items-center space-x-2">
                            <input
                                type="text"
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-sidebar-foreground bg-sidebar"
                            />
                            <Link
                                href="/reservations"
                                className="text-gray-600 hover:text-gray-900 bg-gray-200 px-4 py-2 rounded"
                            >
                                Back to List
                            </Link>
                        </div>
                    </div>
                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-sidebar-foreground">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Reservation Code
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Expired At
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Deposit Amount
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Deleted At
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {items.data.length > 0 ? (
                                        items.data.map((reservation) => (
                                            <tr key={reservation.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-sidebar-foreground">
                                                        {reservation.reservation_code}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-sidebar-foreground">
                                                        {reservation.expired_at}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-sidebar-foreground">
                                                        {reservation.status}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-sidebar-foreground">
                                                        {reservation.deposit_amount}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-sidebar-foreground text-red-500">
                                                        {reservation.deleted_at ? new Date(reservation.deleted_at).toLocaleDateString() : '-'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                    <button
                                                        onClick={() => restore(reservation.id)}
                                                        className="text-green-600 hover:text-green-900"
                                                    >
                                                        Restore
                                                    </button>
                                                    <button
                                                        onClick={() => forceDelete(reservation.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                    >
                                                        Delete Permanently
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                                                No trash items found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {items.data && items.links && items.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{items.from}</span> to{' '}
                                                <span className="font-medium">{items.to}</span> of{' '}
                                                <span className="font-medium">{items.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {items.links.map((link, index) => (
                                                    <Link
                                                        key={index}
                                                        href={link.url || '#'}
                                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${link.active
                                                            ? 'z-10 bg-sidebar border-white text-white'
                                                            : 'bg-sidebar border-white text-gray-500 hover:bg-gray-50'
                                                            } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                    />
                                                ))}
                                            </nav>
                                        </div>
                                    </div>
                                </nav>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
