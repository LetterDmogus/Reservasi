import { Head, Link, router } from '@inertiajs/react';
import { Search, Clock, User as UserIcon, Activity as ActivityIcon, Info, Eye } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Activity, PaginatedResponse } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Modal from '@/components/modal';
import { Button } from '@/components/ui/button';

interface IndexProps {
    activities: PaginatedResponse<Activity>;
    filters: {
        search?: string;
    };
}

export default function Index({ activities, filters }: IndexProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedLog, setSelectedLog] = useState<Activity | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get(
                '/activity-logs',
                { search: search },
                { preserveState: true, preserveScroll: true, replace: true }
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value);
    };

    const openDetailModal = (activity: Activity) => {
        setSelectedLog(activity);
        setShowDetailModal(true);
    };

    const breadcrumbs = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Activity Logs', href: '/activity-logs' },
    ];

    const getEventBadge = (event: string | null) => {
        switch (event) {
            case 'created':
                return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none text-[10px]">CREATED</Badge>;
            case 'updated':
                return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none text-[10px]">UPDATED</Badge>;
            case 'deleted':
                return <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-none text-[10px]">DELETED</Badge>;
            case 'restored':
                return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 border-none text-[10px]">RESTORED</Badge>;
            default:
                return <Badge variant="outline" className="text-[10px]">{event?.toUpperCase() || 'LOG'}</Badge>;
        }
    };

    const renderProperties = (properties: any) => {
        if (!properties) return <p className="text-muted-foreground italic text-sm">No properties recorded.</p>;

        const attributes = properties.attributes || {};
        const old = properties.old || {};

        // If it's not a standard Spatie log (no old/attributes), just show raw
        if (Object.keys(attributes).length === 0 && Object.keys(old).length === 0) {
            return (
                <pre className="text-xs bg-muted p-4 rounded-lg overflow-auto max-h-[300px]">
                    {JSON.stringify(properties, null, 2)}
                </pre>
            );
        }

        const allKeys = Array.from(new Set([...Object.keys(attributes), ...Object.keys(old)]));

        return (
            <div className="border rounded-lg overflow-hidden border-border">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead className="w-1/3">Field</TableHead>
                            <TableHead>Old Value</TableHead>
                            <TableHead>New Value</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {allKeys.map(key => {
                            const isChanged = old[key] !== attributes[key];
                            return (
                                <TableRow key={key} className={isChanged ? "bg-primary/5" : ""}>
                                    <TableCell className="font-medium text-xs py-2">{key}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground py-2 font-mono break-all italic">
                                        {old[key] === null ? 'null' : String(old[key] ?? '-')}
                                    </TableCell>
                                    <TableCell className="text-xs py-2 font-mono break-all">
                                        {attributes[key] === null ? 'null' : (
                                            <span className={isChanged ? "text-primary font-semibold" : ""}>
                                                {String(attributes[key] ?? '-')}
                                            </span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Activity Logs" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                        <h2 className="text-xl font-semibold flex items-center gap-2">
                            <ActivityIcon className="h-5 w-5" />
                            System Activity Logs
                        </h2>
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search logs (desc, user, event)..."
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
                                    <TableHead className="w-[180px]">Time</TableHead>
                                    <TableHead>User</TableHead>
                                    <TableHead>Event</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead>Model</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {activities.data.length > 0 ? (
                                    activities.data.map((activity) => (
                                        <TableRow key={activity.id}>
                                            <TableCell className="text-xs text-muted-foreground">
                                                <div className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" />
                                                    {new Date(activity.created_at).toLocaleString()}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                {activity.causer ? (
                                                    <div className="flex items-center gap-2">
                                                        <UserIcon className="h-4 w-4 text-muted-foreground" />
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-medium">{activity.causer.name}</span>
                                                            <span className="text-xs text-muted-foreground">{activity.causer.email}</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs italic text-muted-foreground">System</span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {getEventBadge(activity.event)}
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm">{activity.description}</span>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-xs font-mono bg-muted px-1 rounded">
                                                    {activity.subject_type?.split('\\').pop()}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => openDetailModal(activity)}
                                                    className="h-8 gap-1"
                                                >
                                                    <Eye className="h-3.5 w-3.5" /> Details
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            No activity logs found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                            Showing {activities.from || 0} to {activities.to || 0} of {activities.total} logs
                        </div>
                        <div className="flex gap-2 text-primary">
                            {activities.links.map((link, i) => (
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

            {/* Detail Modal */}
            <Modal show={showDetailModal} onClose={() => setShowDetailModal(false)} title="Log Entry Details">
                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg border border-border">
                        <div className="space-y-1">
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">Description</p>
                            <p className="text-sm font-semibold">{selectedLog?.description}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">Time</p>
                            <p className="text-sm">{selectedLog && new Date(selectedLog.created_at).toLocaleString()}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">User</p>
                            <p className="text-sm">{selectedLog?.causer?.name || 'System'}</p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-[10px] uppercase font-bold text-muted-foreground">Target Model</p>
                            <p className="text-sm font-mono">{selectedLog?.subject_type?.split('\\').pop()} (#{selectedLog?.subject_id})</p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase text-muted-foreground">Changes Recorded</label>
                        <div className="max-h-[400px] overflow-y-auto pr-2">
                            {selectedLog && renderProperties(selectedLog.properties)}
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button variant="outline" onClick={() => setShowDetailModal(false)}>Close</Button>
                    </div>
                </div>
            </Modal>
        </AppLayout>
    );
}
