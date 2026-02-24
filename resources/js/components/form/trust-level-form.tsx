import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { User, TrustLevel } from '@/types';

interface TrustLevelFormProps {
    users: User[];
    trustLevel?: {
        id?: number;
        user_id: number;
        trust_point: number;
        trust_level: string;
        max_borrow_limit: number;
    };
    onSuccess?: () => void;
    onCancel?: () => void;
}

export default function TrustLevelForm({ users, trustLevel, onSuccess, onCancel }: TrustLevelFormProps) {

    const { data, setData, post, put, processing, errors } = useForm({
        user_id: trustLevel?.user_id || (users.length > 0 ? users[0].id : 0),
        trust_point: trustLevel?.trust_point || 0,
        trust_level: trustLevel?.trust_level || 'Bronze',
        max_borrow_limit: trustLevel?.max_borrow_limit || 1,
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (trustLevel?.id) {
            put(`/trust-levels/${trustLevel.id}`, {
                preserveScroll: true,
                onSuccess: () => onSuccess?.(),
            });
        } else {
            post('/trust-levels', {
                preserveScroll: true,
                onSuccess: () => onSuccess?.(),
            });
        }
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            {/* User Selection */}
            <div>
                <label htmlFor="user_id" className="block text-sm font-medium text-sidebar-foreground">
                    User *
                </label>
                <select
                    id="user_id"
                    value={data.user_id}
                    onChange={(e) => setData('user_id', parseInt(e.target.value))}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-sidebar text-sidebar-foreground"
                    required
                >
                    <option value="" disabled>Select a user</option>
                    {users.map((user) => (
                        <option key={user.id} value={user.id}>
                            {user.name} ({user.email})
                        </option>
                    ))}
                </select>
                {errors.user_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.user_id}</p>
                )}
            </div>

            {/* Trust Point */}
            <div>
                <label htmlFor="trust_point" className="block text-sm font-medium text-sidebar-foreground">
                    Trust Points *
                </label>
                <input
                    id="trust_point"
                    type="number"
                    value={data.trust_point}
                    onChange={(e) => setData('trust_point', parseInt(e.target.value))}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-sidebar text-sidebar-foreground"
                    required
                />
                {errors.trust_point && (
                    <p className="mt-1 text-sm text-red-600">{errors.trust_point}</p>
                )}
            </div>

            {/* Trust Level */}
            <div>
                <label htmlFor="trust_level" className="block text-sm font-medium text-sidebar-foreground">
                    Trust Level *
                </label>
                <select
                    id="trust_level"
                    value={data.trust_level}
                    onChange={(e) => setData('trust_level', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-sidebar text-sidebar-foreground"
                    required
                >
                    <option value="Bronze">Bronze</option>
                    <option value="Silver">Silver</option>
                    <option value="Gold">Gold</option>
                    <option value="Platinum">Platinum</option>
                </select>
                {errors.trust_level && (
                    <p className="mt-1 text-sm text-red-600">{errors.trust_level}</p>
                )}
            </div>

            {/* Max Borrow Limit */}
            <div>
                <label htmlFor="max_borrow_limit" className="block text-sm font-medium text-sidebar-foreground">
                    Max Borrow Limit *
                </label>
                <input
                    id="max_borrow_limit"
                    type="number"
                    value={data.max_borrow_limit}
                    onChange={(e) => setData('max_borrow_limit', parseInt(e.target.value))}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm bg-sidebar text-sidebar-foreground"
                    required
                />
                {errors.max_borrow_limit && (
                    <p className="mt-1 text-sm text-red-600">{errors.max_borrow_limit}</p>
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
                    {processing ? 'Saving...' : (trustLevel?.id ? 'Update' : 'Create')}
                </button>
            </div>
        </form>
    );
}
