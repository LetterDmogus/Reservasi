import AppLayout from '@/layouts/app-layout';
import { Button } from '@headlessui/react';
import { Head, Link, router } from '@inertiajs/react';
import { TrustLevel, User, PaginatedResponse, BreadcrumbItem } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import TrustLevelForm from '@/components/form/trust-level-form';
import { RecycleBin } from '@/components/recycle-bin';

interface IndexProps {
    trustLevels: PaginatedResponse<TrustLevel>;
    users: User[];
    filters: {
        search: string;
    };
}

export default function Index({ trustLevels, users, filters }: IndexProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingTrustLevel, setEditingTrustLevel] = useState<TrustLevel | null>(null);
    const [search, setSearch] = useState(filters.search || '');

    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/trust-levels',
                { search: search },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Trust Level',
            href: '/trust-levels',
        },
    ];

    const handleFormSuccess = () => {
        setShowCreateModal(false);
        setEditingTrustLevel(null);
    };

    const deleteTrustLevel = (id: number) => {
        if (confirm('Are you sure you want to delete this trust level?')) {
            router.delete(`/trust-levels/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Trust Level" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-end mb-4">
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="mr-5 border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-sidebar-foreground bg-sidebar"
                        />
                        <RecycleBin path="trust-level" />
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            className="text-white hover:text-white bg-blue-500 px-4 py-2 rounded cursor-pointer"
                        >
                            Create Trust Level
                        </Button>
                    </div>
                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-sidebar-foreground">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            User
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            Points
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            Level
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            Max Borrow
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {trustLevels.data.map((tl) => (
                                        <tr key={tl.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-sidebar-foreground">
                                                    {tl.user?.name}
                                                </div>
                                                <div className="text-xs text-sidebar-foreground opacity-75">
                                                    {tl.user?.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {tl.trust_point}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {tl.trust_level}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {tl.max_borrow_limit}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                <button
                                                    onClick={() => setEditingTrustLevel(tl)}
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => deleteTrustLevel(tl.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {trustLevels.data && trustLevels.links && trustLevels.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{trustLevels.from}</span> to{' '}
                                                <span className="font-medium">{trustLevels.to}</span> of{' '}
                                                <span className="font-medium">{trustLevels.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {trustLevels.links.map((link, index) => (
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

                {/* Create Modal */}
                <Modal
                    show={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    title="Create New Trust Level"
                    maxWidth="lg"
                >
                    <TrustLevelForm
                        users={users}
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>

                {/* Edit Modal */}
                <Modal
                    show={!!editingTrustLevel}
                    onClose={() => setEditingTrustLevel(null)}
                    title={`Edit Trust Level for: ${editingTrustLevel?.user?.name}`}
                    maxWidth="lg"
                >
                    {editingTrustLevel && (
                        <TrustLevelForm
                            users={users}
                            trustLevel={{
                                id: editingTrustLevel.id,
                                user_id: editingTrustLevel.user_id,
                                trust_point: editingTrustLevel.trust_point,
                                trust_level: editingTrustLevel.trust_level,
                                max_borrow_limit: editingTrustLevel.max_borrow_limit,
                            }}
                            onSuccess={handleFormSuccess}
                            onCancel={() => setEditingTrustLevel(null)}
                        />
                    )}
                </Modal>
            </div>
        </AppLayout>
    );
}
