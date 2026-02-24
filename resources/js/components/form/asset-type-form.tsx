import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';

interface Category {
    id: number;
    name: string;
}

interface AssetTypeFormProps {
    assetType?: {
        id: number;
        category_id: number;
        name: string;
        description?: string;
        stock_total: number;
        stock_available: number;
        is_need_deposit: boolean;
        insurance_fee: number;
        price_per_day: number;
    };
    categories: Category[];
    onSuccess?: () => void;
    onCancel?: () => void;
    onProcessingChange?: (isProcessing: boolean) => void;
}

export default function AssetTypeForm({ assetType, categories, onSuccess, onCancel, onProcessingChange }: AssetTypeFormProps) {

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: assetType?.name || '',
        category_id: assetType?.category_id || '',
        description: assetType?.description ?? '',
        stock_total: assetType?.stock_total ?? '',
        stock_available: assetType?.stock_available ?? '',
        is_need_deposit: assetType?.is_need_deposit ?? false,
        insurance_fee: assetType?.insurance_fee ?? '',
        price_per_day: assetType?.price_per_day ?? '',
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (assetType?.id) {
            put(`/asset-types/${assetType.id}`, {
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
            post('/asset-types', {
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
                    Asset Type Name *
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

            {/* Category */}
            <div>
                <label htmlFor="category_id" className="block text-sm font-medium text-sidebar-foreground">
                    Category *
                </label>
                <select
                    id="category_id"
                    value={data.category_id}
                    onChange={(e) => setData('category_id', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                >
                    <option className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white" value="">Select a category</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id} className="text-sidebar-foreground bg-sidebar outline-white focus:outline-white">
                            {category.name}
                        </option>
                    ))}
                </select>
                {errors.category_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.category_id}</p>
                )}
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

            {/* Stock Total */}
            <div>
                <label htmlFor="stock_total" className="block text-sm font-medium text-sidebar-foreground">
                    Stock Total *
                </label>
                <input
                    id="stock_total"
                    type="number"
                    value={data.stock_total}
                    onChange={(e) => setData('stock_total', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.stock_total && (
                    <p className="mt-1 text-sm text-red-600">{errors.stock_total}</p>
                )}
            </div>

            {/* Stock Available */}
            <div>
                <label htmlFor="stock_available" className="block text-sm font-medium text-sidebar-foreground">
                    Stock Available *
                </label>
                <input
                    id="stock_available"
                    type="number"
                    value={data.stock_available}
                    onChange={(e) => setData('stock_available', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.stock_available && (
                    <p className="mt-1 text-sm text-red-600">{errors.stock_available}</p>
                )}
            </div>

            {/* Is Need Deposit */}
            <div>
                <label htmlFor="is_need_deposit" className="inline-block text-sm font-medium text-sidebar-foreground">
                    Is Need Deposit *
                </label>
                <input
                    id="is_need_deposit"
                    type="checkbox"
                    checked={data.is_need_deposit}
                    onChange={(e) => setData('is_need_deposit', e.target.checked)}
                    className="mt-4 ml-2 inline w-4 h-4 border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                {errors.is_need_deposit && (
                    <p className="mt-1 text-sm text-red-600">{errors.is_need_deposit}</p>
                )}
            </div>

            {/* Insurance Fee */}
            <div>
                <label htmlFor="insurance_fee" className="block text-sm font-medium text-sidebar-foreground">
                    Insurance Fee *
                </label>
                <input
                    id="insurance_fee"
                    type="number"
                    value={data.insurance_fee}
                    onChange={(e) => setData('insurance_fee', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.insurance_fee && (
                    <p className="mt-1 text-sm text-red-600">{errors.insurance_fee}</p>
                )}
            </div>

            {/* Price Per Day */}
            <div>
                <label htmlFor="price_per_day" className="block text-sm font-medium text-sidebar-foreground">
                    Price Per Day *
                </label>
                <input
                    id="price_per_day"
                    type="number"
                    value={data.price_per_day}
                    onChange={(e) => setData('price_per_day', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.price_per_day && (
                    <p className="mt-1 text-sm text-red-600">{errors.price_per_day}</p>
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
                    {processing ? 'Saving...' : (assetType?.id ? 'Update' : 'Create')}
                </button>
            </div>
        </form>
    );
}