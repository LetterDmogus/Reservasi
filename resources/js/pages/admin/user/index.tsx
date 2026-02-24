import AppLayout from '@/layouts/app-layout';
import { Button } from '@headlessui/react';
import { Head, Link, router } from '@inertiajs/react';
import { User, PaginatedResponse, BreadcrumbItem, Role } from '@/types';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/modal';
import UserForm from '@/components/form/user-form';
import { RecycleBin } from '@/components/recycle-bin';

interface IndexProps {
    users: PaginatedResponse<User>;
    filters: {
        search: string;
        role_id: number;
    };
    roles: Role[];
}

const number_format = (num: number) => {
    return new Intl.NumberFormat('id-ID').format(num);
};

export default function Index({ users, filters, roles }: IndexProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isFormProcessing, setIsFormProcessing] = useState(false);
    const [search, setSearch] = useState(filters.search);
    const [roleFilter, setRoleFilter] = useState(filters.role_id);
    const [settingBalanceUser, setSettingBalanceUser] = useState<User | null>(null);
    const [newBalance, setNewBalance] = useState<string>('');

    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/users',
                { search: search, role_id: roleFilter },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search, roleFilter]);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'User',
            href: '/users',
        },
    ];

    const handleFormSuccess = () => {
        setShowCreateModal(false);
        setEditingUser(null);
    };

    const handleSetBalance = (e: React.FormEvent) => {
        e.preventDefault();
        if (!settingBalanceUser) return;

        setIsFormProcessing(true);
        router.post(`/users/${settingBalanceUser.id}/balance`, {
            balance: newBalance
        }, {
            onSuccess: () => {
                setSettingBalanceUser(null);
                setNewBalance('');
                setIsFormProcessing(false);
            },
            onFinish: () => setIsFormProcessing(false)
        });
    };


    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User" />
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex justify-end mb-4">
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(Number(e.target.value))}
                            className="mr-5 border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-sidebar-foreground bg-sidebar"
                        >
                            <option value="">All Roles</option>
                            {roles.map((role) => (
                                <option key={role.id} value={role.id}>
                                    {role.name}
                                </option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="mr-5 border border-sidebar-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-sidebar-foreground bg-sidebar"
                        />
                        <Button
                            onClick={() => setShowCreateModal(true)}
                            className="text-white hover:text-white bg-blue-500 px-4 py-2 rounded cursor-pointer"
                        >
                            Create User
                        </Button>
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
                                            Email
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Role
                                        </th>
                                        <th className="px-6 py-3 text-sidebar-foreground bg-sidebar text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-sidebar divide-y divide-sidebar-foreground">
                                    {users.data.map((user) => (
                                        <tr key={user.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-sidebar-foreground">
                                                    {user.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {user.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-sidebar-foreground">
                                                    {user.role.name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-4">
                                                {/* Changed from Link to button */}
                                                <button
                                                    onClick={() => setEditingUser(user)}
                                                    className="text-indigo-600 hover:text-indigo-900"
                                                >
                                                    Edit
                                                </button>
                                                <Link
                                                    href={`/users/${user.id}/reset-password`}
                                                    className="text-yellow-600 hover:text-yellow-900"
                                                >
                                                    Reset Password
                                                </Link>
                                                <button
                                                    onClick={() => {
                                                        setSettingBalanceUser(user);
                                                        setNewBalance(user.balance?.toString() || '0');
                                                    }}
                                                    className="text-green-600 hover:text-green-900"
                                                >
                                                    Set Balance
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {users.data && users.links && users.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-gray-200">
                                <nav className="flex items-center justify-between">
                                    <div className="flex-1 flex justify-between sm:hidden">
                                        {/* Previous and Next buttons for mobile */}
                                    </div>
                                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-sm text-sidebar-foreground">
                                                Showing <span className="font-medium">{users.from}</span> to{' '}
                                                <span className="font-medium">{users.to}</span> of{' '}
                                                <span className="font-medium">{users.total}</span> results
                                            </p>
                                        </div>
                                        <div>
                                            <nav className="relative z-0 inline-flex rounded-full shadow-sm -space-x-px">
                                                {users.links.map((link, index) => (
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
                    title="Create New User"
                    maxWidth="lg"
                >
                    <UserForm
                        roles={roles}
                        onSuccess={handleFormSuccess}
                        onCancel={() => setShowCreateModal(false)}
                    />
                </Modal>

                {/* Edit Modal */}
                <Modal
                    show={!!editingUser}
                    onClose={() => !isFormProcessing && setEditingUser(null)}
                    title={`Edit User: ${editingUser?.name}`}
                    maxWidth="lg"
                >
                    {editingUser && (
                        <UserForm
                            roles={roles}
                            user={{
                                id: editingUser.id,
                                name: editingUser.name,
                                email: editingUser.email,
                                role_id: editingUser.role_id,
                            }}
                            onSuccess={handleFormSuccess}
                            onCancel={() => setEditingUser(null)}
                        />
                    )}
                </Modal>

                {/* Set Balance Modal */}
                <Modal
                    show={!!settingBalanceUser}
                    onClose={() => !isFormProcessing && setSettingBalanceUser(null)}
                    title={`Set Balance: ${settingBalanceUser?.name}`}
                    maxWidth="md"
                >
                    <form onSubmit={handleSetBalance} className="p-6">
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-sidebar-foreground mb-1">
                                Current Balance: Rp {number_format(settingBalanceUser?.balance || 0)}
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-2 text-sidebar-foreground">Rp</span>
                                <input
                                    type="number"
                                    value={newBalance}
                                    onChange={(e) => setNewBalance(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-sidebar-foreground rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-sidebar text-sidebar-foreground"
                                    placeholder="Enter new balance"
                                    required
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <Button
                                type="button"
                                onClick={() => setSettingBalanceUser(null)}
                                className="px-4 py-2 text-sm font-medium text-sidebar-foreground hover:bg-muted rounded-md border border-sidebar-foreground"
                                disabled={isFormProcessing}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md disabled:opacity-50"
                                disabled={isFormProcessing}
                            >
                                {isFormProcessing ? 'Saving...' : 'Update Balance'}
                            </Button>
                        </div>
                    </form>
                </Modal>
            </div>
        </AppLayout>
    );
}