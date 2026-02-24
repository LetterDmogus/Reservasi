import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle, XCircle, Info, AlertTriangle, Package, Calendar, User as UserIcon, Undo2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Reservation } from '@/types';
import AppLayout from '@/layouts/app-layout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Modal from '@/components/modal';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import InputError from '@/components/input-error';

interface StaffReservationsProps {
    reservations: {
        pending: Reservation[];
        approved: Reservation[];
        completed: Reservation[];
    };
}

export default function Index({ reservations }: StaffReservationsProps) {
    const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'completed'>('pending');

    // Modals State
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

    const approveForm = useForm({
        conditions: {} as Record<number, string>,
    });

    const returnForm = useForm({
        items: {} as Record<number, { return_condition: string; fine_amount: number }>,
    });

    const openApproveModal = (res: Reservation) => {
        setSelectedReservation(res);
        const initialConditions: Record<number, string> = {};
        res.reservation_details?.forEach(detail => {
            initialConditions[detail.id] = '';
        });
        approveForm.setData('conditions', initialConditions);
        setShowApproveModal(true);
    };

    const handleApprove = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedReservation) return;

        approveForm.post(`/staff/reservations/${selectedReservation.id}/approve`, {
            onSuccess: () => {
                setShowApproveModal(false);
                setSelectedReservation(null);
            },
        });
    };

    const handleReject = (res: Reservation) => {
        if (confirm(`Are you sure you want to REJECT reservation ${res.reservation_code}? This will refund the user's funds for all ${res.reservation_details?.length} items.`)) {
            router.post(`/staff/reservations/${res.id}/reject`);
        }
    };

    const openReturnModal = (res: Reservation) => {
        setSelectedReservation(res);
        const initialReturnData: Record<number, { return_condition: string; fine_amount: number }> = {};
        res.reservation_details?.forEach(detail => {
            initialReturnData[detail.id] = { return_condition: '', fine_amount: 0 };
        });
        returnForm.setData('items', initialReturnData);
        setShowReturnModal(true);
    };

    const openDetailModal = (res: Reservation) => {
        setSelectedReservation(res);
        setShowDetailModal(true);
    };

    const handleReturn = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedReservation) return;

        returnForm.post(`/staff/reservations/${selectedReservation.id}/return`, {
            onSuccess: () => {
                setShowReturnModal(false);
                setSelectedReservation(null);
            },
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending': return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-none uppercase">Pending</Badge>;
            case 'approved': return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none uppercase">In Loan</Badge>;
            case 'completed': return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-none uppercase">Completed</Badge>;
            case 'rejected': return <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-none uppercase">Rejected</Badge>;
            case 'cancelled': return <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-none uppercase">Cancelled</Badge>;
            default: return <Badge variant="outline">{status.toUpperCase()}</Badge>;
        }
    };

    const renderTable = (data: Reservation[]) => {
        if (data.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center p-12 bg-sidebar rounded-lg border border-dashed border-border text-muted-foreground">
                    <Package className="h-12 w-12 mb-4 opacity-20" />
                    <p>No reservations found in this category.</p>
                </div>
            );
        }

        return (
            <div className="bg-sidebar rounded-lg border border-border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Code</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Assets ({activeTab === 'approved' ? 'Active' : 'Items'})</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((res) => {
                            const details = res.reservation_details || [];
                            const firstDetail = details[0];

                            return (
                                <TableRow key={res.id}>
                                    <TableCell className="font-mono text-xs font-bold whitespace-nowrap">{res.reservation_code}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <UserIcon className="h-3 w-3 text-muted-foreground" />
                                            <span className="text-sm">{res.user.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-2 max-w-[250px]">
                                            {details.map((detail, idx) => (
                                                <div key={detail.id} className={`${idx > 0 ? 'pt-2 border-t border-border/50' : ''}`}>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium">{detail.asset_unit?.asset_type.name || 'Unknown'}</span>
                                                        <span className="text-xs text-muted-foreground font-mono">{detail.asset_unit?.serial_number}</span>
                                                    </div>
                                                </div>
                                            ))}
                                            {details.length === 0 && <span className="text-xs italic text-muted-foreground">No items</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3 text-muted-foreground" />
                                                <span>From: {new Date(firstDetail?.start_date || '').toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3 text-muted-foreground" />
                                                <span className={new Date(firstDetail?.end_date || '') < new Date() && res.status === 'approved' ? 'text-red-500 font-bold' : ''}>
                                                    Until: {new Date(firstDetail?.end_date || '').toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{getStatusBadge(res.status)}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            {res.status === 'pending' && (
                                                <>
                                                    <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => openApproveModal(res)}>
                                                        <CheckCircle className="h-4 w-4 mr-1" /> Approve
                                                    </Button>
                                                    <Button variant="destructive" size="sm" onClick={() => handleReject(res)}>
                                                        <XCircle className="h-4 w-4 mr-1" /> Reject
                                                    </Button>
                                                </>
                                            )}
                                            {res.status === 'approved' && (
                                                <Button variant="default" size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => openReturnModal(res)}>
                                                    <Undo2 className="h-4 w-4 mr-1 rotate-180" /> Mark as Returned
                                                </Button>
                                            )}
                                            {res.status !== 'pending' && res.status !== 'approved' && (
                                                <Button variant="ghost" size="sm" onClick={() => openDetailModal(res)}>
                                                    <Info className="h-4 w-4 mr-1" /> Details
                                                </Button>
                                            )}
                                        </div>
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
        <AppLayout breadcrumbs={[{ title: 'Reservation Management', href: '/staff/reservations' }]}>
            <Head title="Reservation Management" />

            <div className="p-6 max-w-7xl mx-auto space-y-6">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">Reservation Management</h1>
                    <p className="text-muted-foreground">Verify and process asset loans and returns.</p>
                </div>

                <div className="flex gap-4 border-b border-border">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'pending' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Pending Requests
                        {reservations.pending.length > 0 && (
                            <span className="ml-2 px-1.5 py-0.5 text-[10px] bg-yellow-500 text-white rounded-full">
                                {reservations.pending.length}
                            </span>
                        )}
                        {activeTab === 'pending' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('approved')}
                        className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'approved' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Active Loans
                        {activeTab === 'approved' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                    </button>
                    <button
                        onClick={() => setActiveTab('completed')}
                        className={`pb-4 px-2 text-sm font-medium transition-colors relative ${activeTab === 'completed' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        History
                        {activeTab === 'completed' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
                    </button>
                </div>

                <div className="mt-4">
                    {activeTab === 'pending' && renderTable(reservations.pending)}
                    {activeTab === 'approved' && renderTable(reservations.approved)}
                    {activeTab === 'completed' && renderTable(reservations.completed)}
                </div>
            </div>

            {/* Approve Modal */}
            <Modal show={showApproveModal} onClose={() => setShowApproveModal(false)} title="Approve Reservation">
                <form onSubmit={handleApprove} className="space-y-6">
                    <div className="bg-muted/50 p-4 rounded-lg flex gap-4 items-start">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-1" />
                        <div className="text-sm">
                            <p className="font-semibold">Confirm Item Conditions</p>
                            <p className="text-muted-foreground">Please document the current condition for each item before handover.</p>
                        </div>
                    </div>

                    <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                        {selectedReservation?.reservation_details?.map((detail) => (
                            <div key={detail.id} className="space-y-2 p-4 border border-border rounded-lg bg-sidebar">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-medium text-sm">{detail.asset_unit?.asset_type.name}</p>
                                        <p className="text-xs text-muted-foreground font-mono">SN: {detail.asset_unit?.serial_number}</p>
                                    </div>
                                    <Badge variant="outline" className="text-[10px]">Item #{detail.id}</Badge>
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor={`condition-${detail.id}`}>Initial Condition</Label>
                                    <Textarea
                                        id={`condition-${detail.id}`}
                                        placeholder="e.g. Good condition, no scratches."
                                        value={approveForm.data.conditions[detail.id] || ''}
                                        onChange={e => {
                                            const newConditions = { ...approveForm.data.conditions, [detail.id]: e.target.value };
                                            approveForm.setData('conditions', newConditions);
                                        }}
                                        className="min-h-[80px] text-sm"
                                    />
                                    <InputError message={(approveForm.errors as any)[`conditions.${detail.id}`]} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="outline" onClick={() => setShowApproveModal(false)}>Cancel</Button>
                        <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={approveForm.processing}>
                            {approveForm.processing ? 'Approving...' : `Confirm & Approve ${selectedReservation?.reservation_details?.length} Items`}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Return Modal */}
            <Modal show={showReturnModal} onClose={() => setShowReturnModal(false)} title="Mark Items as Returned">
                <form onSubmit={handleReturn} className="space-y-6">
                    <div className="bg-blue-50 p-4 rounded-lg flex gap-4 items-start border border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/20">
                        <Info className="h-5 w-5 text-blue-600 shrink-0 mt-1" />
                        <div className="text-sm text-blue-900 dark:text-blue-100">
                            <p className="font-semibold">Return Checklist</p>
                            <p className="opacity-80">Document the return condition and apply fines for each item if necessary.</p>
                        </div>
                    </div>

                    <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                        {selectedReservation?.reservation_details?.map((detail) => (
                            <div key={detail.id} className="space-y-4 p-4 border border-border rounded-lg bg-sidebar">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-medium text-sm">{detail.asset_unit?.asset_type.name}</p>
                                        <p className="text-xs text-muted-foreground font-mono">SN: {detail.asset_unit?.serial_number}</p>
                                    </div>
                                    <Badge className="bg-blue-100 text-blue-700 border-none">Item {detail.id}</Badge>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor={`return-condition-${detail.id}`}>Return Condition</Label>
                                    <Textarea
                                        id={`return-condition-${detail.id}`}
                                        placeholder="e.g. Returned in same condition."
                                        value={returnForm.data.items[detail.id]?.return_condition || ''}
                                        onChange={e => {
                                            const newItems = { ...returnForm.data.items };
                                            newItems[detail.id] = { ...newItems[detail.id], return_condition: e.target.value };
                                            returnForm.setData('items', newItems);
                                        }}
                                        className="min-h-[80px] text-sm"
                                    />
                                    <InputError message={(returnForm.errors as any)[`items.${detail.id}.return_condition`]} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor={`fine-${detail.id}`}>Fine Amount (Optional)</Label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">Rp</span>
                                        <Input
                                            id={`fine-${detail.id}`}
                                            type="number"
                                            className="pl-10 h-9"
                                            value={returnForm.data.items[detail.id]?.fine_amount || 0}
                                            onChange={e => {
                                                const newItems = { ...returnForm.data.items };
                                                newItems[detail.id] = { ...newItems[detail.id], fine_amount: parseFloat(e.target.value) || 0 };
                                                returnForm.setData('items', newItems);
                                            }}
                                        />
                                    </div>
                                    <InputError message={(returnForm.errors as any)[`items.${detail.id}.fine_amount`]} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="outline" onClick={() => setShowReturnModal(false)}>Cancel</Button>
                        <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={returnForm.processing}>
                            {returnForm.processing ? 'Processing...' : `Confirm Return of ${selectedReservation?.reservation_details?.length} Items`}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Detail Modal */}
            <Modal show={showDetailModal} onClose={() => setShowDetailModal(false)} title="Reservation Details">
                <div className="space-y-6">
                    <div className="flex justify-between items-center bg-muted/30 p-4 rounded-lg border border-border">
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground font-mono">CODE: {selectedReservation?.reservation_code}</p>
                            <p className="font-bold">{selectedReservation?.user.name}</p>
                            <p className="text-xs text-muted-foreground">{selectedReservation?.user.email}</p>
                        </div>
                        <div className="text-right">
                            {selectedReservation && getStatusBadge(selectedReservation.status)}
                            <p className="text-[10px] text-muted-foreground mt-1">
                                {selectedReservation?.reservation_details?.[0] ?
                                    `${new Date(selectedReservation.reservation_details[0].start_date).toLocaleDateString()} - ${new Date(selectedReservation.reservation_details[0].end_date).toLocaleDateString()}`
                                    : ''}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                        {selectedReservation?.reservation_details?.map((detail) => (
                            <div key={detail.id} className="p-4 border border-border rounded-lg space-y-3 bg-muted/10">
                                <div className="flex justify-between border-b pb-2 border-border/50">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-semibold">{detail.asset_unit?.asset_type.name}</span>
                                        <span className="text-xs text-muted-foreground font-mono">SN: {detail.asset_unit?.serial_number}</span>
                                    </div>
                                    {detail.fine_amount && detail.fine_amount > 0 ? (
                                        <Badge variant="destructive" className="h-fit">Rp {new Intl.NumberFormat('id-ID').format(detail.fine_amount)} Fine</Badge>
                                    ) : null}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Initial Condition</p>
                                        <p className="text-sm italic">{detail.initial_condition || 'N/A'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-[10px] uppercase font-bold text-muted-foreground">Return Condition</p>
                                        <p className="text-sm italic">{detail.return_condition || 'N/A'}</p>
                                    </div>
                                </div>

                                {detail.actual_return_date && (
                                    <p className="text-[10px] text-muted-foreground">Returned at: {new Date(detail.actual_return_date).toLocaleString()}</p>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-3 mt-4">
                        <Button variant="outline" onClick={() => setShowDetailModal(false)}>Close</Button>
                    </div>
                </div>
            </Modal>
        </AppLayout>
    );
}
