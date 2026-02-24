import { Head, router } from '@inertiajs/react';
import { Database, Download, Trash2, RotateCcw, ShieldAlert, FileCode, User } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

interface Backup {
    filename: string;
    size: string;
    created_at: string;
}

interface Props {
    backups: Backup[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Maintenance',
        href: '/maintenance',
    },
];

export default function MaintenanceIndex({ backups }: Props) {
    const [resetConfirm, setResetConfirm] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);

    const handleBackup = () => {
        setIsProcessing(true);
        router.post('/maintenance/backup', {}, {
            onFinish: () => setIsProcessing(false),
        });
    };

    const handleReset = () => {
        if (resetConfirm !== 'RESET') {
            return;
        }

        setIsProcessing(true);
        router.post('/maintenance/reset', {}, {
            onSuccess: () => {
                setResetConfirm('');
            },
            onFinish: () => setIsProcessing(false),
        });
    };

    const handleDelete = (filename: string) => {
        router.delete(`/maintenance/backup/${filename}`);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="System Maintenance" />

            <div className="flex flex-col gap-6 p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">System Maintenance</h1>
                        <p className="text-muted-foreground">Manage database backups and system state.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button onClick={handleBackup} disabled={isProcessing} className="gap-2">
                            <Database className="h-4 w-4" />
                            Create Backup
                        </Button>

                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="destructive" className="gap-2">
                                    <RotateCcw className="h-4 w-4" />
                                    Reset Website
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2 text-destructive">
                                        <ShieldAlert className="h-5 w-5" />
                                        Critical Action: System Reset
                                    </DialogTitle>
                                    <DialogDescription className="space-y-4 pt-4">
                                        <p>
                                            This will WIPE all current data, clear caches, and re-run database migrations and seeders.
                                            This action is <span className="font-bold underline">IRREVERSIBLE</span>.
                                        </p>
                                        <div className="space-y-2">
                                            <p className="text-sm font-medium">Type <span className="font-mono bg-muted p-1 rounded">RESET</span> to confirm:</p>
                                            <Input
                                                value={resetConfirm}
                                                onChange={(e) => setResetConfirm(e.target.value)}
                                                placeholder="RESET"
                                                className="uppercase"
                                            />
                                        </div>
                                    </DialogDescription>
                                </DialogHeader>
                                <DialogFooter className="mt-4">
                                    <DialogClose asChild>
                                        <Button variant="outline" onClick={() => setResetConfirm('')}>Cancel</Button>
                                    </DialogClose>
                                    <Button
                                        onClick={handleReset}
                                        variant="destructive"
                                        disabled={resetConfirm !== 'RESET' || isProcessing}
                                    >
                                        Execute Reset
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileCode className="h-5 w-5" />
                                Database Backups
                            </CardTitle>
                            <CardDescription>
                                List of manual backups stored on the server.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Filename</TableHead>
                                        <TableHead>Size</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {backups.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={3} className="h-24 text-center">
                                                No backups found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        backups.slice(0, 5).map((backup) => (
                                            <TableRow key={backup.filename}>
                                                <TableCell className="font-medium truncate max-w-[150px]">{backup.filename}</TableCell>
                                                <TableCell>{backup.size}</TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            asChild
                                                            title="Download"
                                                        >
                                                            <a href={`/maintenance/backup/download/${backup.filename}`}>
                                                                <Download className="h-4 w-4" />
                                                            </a>
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-destructive"
                                                            onClick={() => handleDelete(backup.filename)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                User Account Migration
                            </CardTitle>
                            <CardDescription>
                                Import or export users including their trust levels as CSV.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <h4 className="text-sm font-medium">Export Users</h4>
                                <p className="text-xs text-muted-foreground">Download current users, roles, and trust levels.</p>
                                <Button variant="outline" className="w-full gap-2" asChild>
                                    <a href="/maintenance/users/export">
                                        <Download className="h-4 w-4" />
                                        Export Users (CSV)
                                    </a>
                                </Button>
                            </div>

                            <div className="pt-4 border-t space-y-4">
                                <div className="space-y-2">
                                    <h4 className="text-sm font-medium">Import Users</h4>
                                    <p className="text-xs text-muted-foreground underline">Use the exported CSV format as a template.</p>
                                </div>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    const formData = new FormData(e.currentTarget);
                                    setIsProcessing(true);
                                    router.post('/maintenance/users/import', formData, {
                                        onFinish: () => setIsProcessing(false),
                                    });
                                }} className="space-y-3">
                                    <Input
                                        type="file"
                                        name="file"
                                        accept=".csv"
                                        required
                                        className="cursor-pointer"
                                    />
                                    <Button type="submit" disabled={isProcessing} className="w-full">
                                        {isProcessing ? 'Processing...' : 'Upload & Import CSV'}
                                    </Button>
                                </form>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
