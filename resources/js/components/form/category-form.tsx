import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';

interface CategoryFormProps {
    category?: {
        id?: number;
        name: string;
        slug: string;
        description?: string;
    };
    onSuccess?: () => void;
    onCancel?: () => void;
    onProcessingChange?: (isProcessing: boolean) => void;
}

export default function CategoryForm({ category, onSuccess, onCancel, onProcessingChange }: CategoryFormProps) {

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: category?.name || '',
        slug: category?.slug || '',
        description: category?.description ?? '',
    });

    useEffect(() => {
        if (!category?.slug && data.name) {
            const generatedSlug = data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            setData('slug', generatedSlug);
        }
    }, [data.name]);

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (category?.id) {
            put(`/categories/${category.id}`, {
                preserveScroll: true,
                preserveState: true, // ← Important: keep form state
                onSuccess: () => {
                    onSuccess?.();
                },
                onError: (errors) => {
                    alert('Error: ' + JSON.stringify(errors));
                },
            });
        } else {
            post('/categories', {
                preserveScroll: true,
                preserveState: true, // ← Important: keep form state
                onSuccess: () => {
                    onSuccess?.();
                },
                onError: (errors) => {
                    alert('Error: ' + JSON.stringify(errors));
                },
            });
        }
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            {/* Name */}
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-sidebar-foreground">
                    Category Name *
                </label>
                <input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(e) => setData('name', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                    autoFocus
                />
                {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                )}
            </div>

            {/* Slug */}
            <div>
                <label htmlFor="slug" className="block text-sm font-medium text-sidebar-foreground">
                    Slug *
                </label>
                <input
                    id="slug"
                    type="text"
                    value={data.slug}
                    onChange={(e) => setData('slug', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.slug && (
                    <p className="mt-1 text-sm text-red-600">{errors.slug}</p>
                )}
                <p className="mt-1 text-xs text-sidebar-foreground">
                    Auto-generated from name. You can customize it.
                </p>
            </div>

            {/* Description */}
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-sidebar-foreground">
                    Description
                </label>
                <textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    rows={3}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                )}
            </div>

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4">
                <button
                    type="button"
                    onClick={onCancel || onSuccess}
                    className="inline-flex justify-center rounded-md border border-sidebar bg-gray-500 px-4 py-2 text-sm font-medium text-white hover:text-gray-500 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={processing}
                    className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                >
                    {processing ? 'Saving...' : (category?.id ? 'Update' : 'Create')}
                </button>
            </div>
        </form>
    );
}