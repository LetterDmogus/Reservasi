import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import type { Role } from '@/types';

interface UserFormProps {
    user?: {
        id?: number;
        name: string;
        email: string;
        role_id?: number;
    };
    roles: Role[];
    onSuccess?: () => void;
    onCancel?: () => void;
    onProcessingChange?: (isProcessing: boolean) => void;
}

export default function UserForm({ user, roles, onSuccess, onCancel, onProcessingChange }: UserFormProps) {

    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: user?.name || '',
        email: user?.email || '',
        role_id: user?.role_id || '',
    });

    useEffect(() => {
        if (!user?.email && data.name) {
            const generatedSlug = data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '.')
                .replace(/(^-|-$)/g, '');
            setData('email', generatedSlug + '@gmail.com');
        }
    }, [data.name]);

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (user?.id) {
            put(`/users/${user.id}`, {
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
            post('/users', {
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
                    User Name *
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

            {/* Email */}
            <div>
                <label htmlFor="email" className="block text-sm font-medium text-sidebar-foreground">
                    Email *
                </label>
                <input
                    id="email"
                    type="text"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                />
                {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                )}
                <p className="mt-1 text-xs text-sidebar-foreground">
                    Auto-generated from name. You can customize it.
                </p>
            </div>

            {/* Role */}
            <div>
                <label htmlFor="role_id" className="block text-sm font-medium text-sidebar-foreground">
                    Role *
                </label>
                <select
                    id="role_id"
                    value={data.role_id}
                    onChange={(e) => setData('role_id', e.target.value)}
                    className="mt-1 block w-full border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                    <option value="" className='text-sidebar-foreground bg-sidebar'>Select Role</option>
                    {roles.map((role) => (
                        <option key={role.id} value={role.id} className='text-sidebar-foreground bg-sidebar'>
                            {role.name}
                        </option>
                    ))}
                </select>
                {errors.role_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.role_id}</p>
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
                    {processing ? 'Saving...' : (user?.id ? 'Update' : 'Create')}
                </button>
            </div>
        </form>
    );
}