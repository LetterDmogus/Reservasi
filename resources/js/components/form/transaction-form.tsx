import { useForm } from '@inertiajs/react';
import { User, Reservation } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface TransactionFormProps {
    users: User[];
    reservations: Reservation[];
    onSuccess?: () => void;
    onCancel?: () => void;
}

export default function TransactionForm({ users, reservations, onSuccess, onCancel }: TransactionFormProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: users.length > 0 ? users[0].id : '',
        reservation_id: '',
        date: new Date().toISOString().split('T')[0],
        desc: '',
        type: 'debit',
        amount: 0,
        status: 'completed',
    });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/transactions', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onSuccess?.();
            },
        });
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="user_id">User</Label>
                <Select
                    onValueChange={(value) => setData('user_id', value)}
                    defaultValue={data.user_id.toString()}
                >
                    <SelectTrigger id="user_id">
                        <SelectValue placeholder="Select a user" />
                    </SelectTrigger>
                    <SelectContent>
                        {users.map((user) => (
                            <SelectItem key={user.id} value={user.id.toString()}>
                                {user.name} ({user.email})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.user_id && <p className="text-sm text-destructive">{errors.user_id}</p>}
            </div>

            <div className="space-y-2">
                <Label htmlFor="reservation_id">Reservation (Optional)</Label>
                <Select
                    onValueChange={(value) => setData('reservation_id', value)}
                    defaultValue={data.reservation_id?.toString()}
                >
                    <SelectTrigger id="reservation_id">
                        <SelectValue placeholder="Select a reservation (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {reservations.map((res) => (
                            <SelectItem key={res.id} value={res.id.toString()}>
                                {res.reservation_code}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.reservation_id && <p className="text-sm text-destructive">{errors.reservation_id}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                        id="date"
                        type="date"
                        value={data.date}
                        onChange={(e) => setData('date', e.target.value)}
                    />
                    {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="type">Transaction Type</Label>
                    <Select
                        onValueChange={(value: 'debit' | 'kredit') => setData('type', value)}
                        defaultValue={data.type}
                    >
                        <SelectTrigger id="type">
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="debit">Debit</SelectItem>
                            <SelectItem value="kredit">Kredit</SelectItem>
                        </SelectContent>
                    </Select>
                    {errors.type && <p className="text-sm text-destructive">{errors.type}</p>}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="amount">Amount</Label>
                    <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        value={data.amount}
                        onChange={(e) => setData('amount', Number(e.target.value))}
                    />
                    {errors.amount && <p className="text-sm text-destructive">{errors.amount}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Input
                        id="status"
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value)}
                    />
                    {errors.status && <p className="text-sm text-destructive">{errors.status}</p>}
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea
                    id="desc"
                    value={data.desc}
                    onChange={(e) => setData('desc', e.target.value)}
                    rows={3}
                />
                {errors.desc && <p className="text-sm text-destructive">{errors.desc}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
                <Button type="submit" disabled={processing}>
                    Create Transaction
                </Button>
            </div>
        </form>
    );
}
