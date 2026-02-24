import React from 'react';
import { useForm, router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';


const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Notes',
        href: dashboard().url,
    },
];

interface Note {
    id: number;
    content: string;
}

export default function Index({ notes }: { notes: Note[] }) {

    const { data, setData, post, processing, errors, reset } = useForm({
        content: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/notes', {
            onSuccess: () => reset(),
        });
    };

    const deleteNote = (id: number) => {
        if (confirm('Are you sure?')) {
            router.delete(`/notes/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Hello" />
            <div className="p-8 max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold mb-4">My Notes</h1>

                {/* CREATE FORM */}
                <form onSubmit={submit} className="mb-8">
                    <Input
                        value={data.content}
                        onChange={e => setData('content', e.target.value)}
                        className="w-full border rounded p-2"
                        placeholder="Write a note..."
                    />
                    {errors.content && <div className="text-red-500">{errors.content}</div>}
                    <Button
                        disabled={processing}
                        className="mt-2 bg-blue-500 text-white px-4 py-2 rounded"
                        variant={"outline"}
                    >
                        Save Note
                    </Button>
                </form>

                {/* TABLE / LIST */}
                <table className="w-full border-collapse border">
                    <thead>
                        <tr className="bg-black-100">
                            <th className="border p-2 text-left">Note</th>
                            <th className="border p-2 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {notes.map(note => (
                            <tr key={note.id}>
                                <td className="border p-2">{note.content}</td>
                                <td className="border p-2 text-center">
                                    <button
                                        onClick={() => deleteNote(note.id)}
                                        className="text-red-500 hover:underline"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AppLayout>
    );
}