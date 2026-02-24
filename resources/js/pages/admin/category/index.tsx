import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { Button } from '@headlessui/react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Category, PaginatedResponse, BreadcrumbItem, SharedData } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import CategoryForm from '@/components/form/category-form';
import { RecycleBin } from '@/components/recycle-bin';

interface IndexProps {
    categories: PaginatedResponse<Category>;
    filters: {
        search: string;
    };
}



export default function Index({ categories, filters }: IndexProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [isFormProcessing, setIsFormProcessing] = useState(false);
    const [search, setSearch] = useState(filters.search);
    const { auth } = usePage<SharedData>().props;
    const isAdmin = auth.user?.role_id === 4 || auth.user?.role_id === 5;
    const isStaff = auth.user?.role_id === 2;

    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/categories',
                { search: search },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Category',
            href: '/categories',
        },
    ];

    const handleFormSuccess = () => {
        setShowCreateModal(false);
        setEditingCategory(null);
    };

    const deleteCategory = (id: number) => {
        if (confirm('Are you sure you want to delete this category?')) {
            router.delete(`/categories/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Category" />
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
                        <RecycleBin path="category" />
                        {isAdmin && (
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                className="text-white hover:text-white bg-blue-500 px-4 py-2 rounded cursor-pointer"
                            >
                                Create Category
                            </Button>
                        )}
                    </div>
                    <div className="bg-sidebar shadow-sm rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-sidebar-foreground">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Name
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Description
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Slug
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {categories.data.map((category) => (
                                        <tr key={category.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-sidebar-foreground">
                                                    {category.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {category.description || 'No description'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {category.slug}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                {isAdmin ? (
                                                    <>
                                                        <button
                                                            onClick={() => setEditingCategory(category)}
                                                            className="text-indigo-600 hover:text-indigo-900"
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            onClick={() => deleteCategory(category.id)}
                                                            className="text-red-600 hover:text-red-900"
                                                        >
                                                            Delete
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-gray-400 italic">View Only</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {categories.data && categories.links && categories.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {/* Previous and Next buttons for mobile */}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{categories.from}</span> to{' '}
                                                <span className="font-medium">{categories.to}</span> of{' '}
                                                <span className="font-medium">{categories.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {categories.links.map((link, index) => (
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
                    title="Create New Category"
                    maxWidth="lg"
                >
                    <CategoryForm
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>

                {/* Edit Modal */}
                <Modal
                    show={!!editingCategory}
                    onClose={() => !isFormProcessing && setEditingCategory(null)}
                    title={`Edit Category: ${editingCategory?.name}`}
                    maxWidth="lg"
                >
                    {editingCategory && (
                        <CategoryForm
                            category={{
                                id: editingCategory.id,
                                name: editingCategory.name,
                                slug: editingCategory.slug,
                                description: editingCategory.description ?? '',
                            }}
                            onSuccess={handleFormSuccess}
                            onCancel={() => setEditingCategory(null)}
                        />
                    )}
                </Modal>
            </div>
        </AppLayout>
    );
}