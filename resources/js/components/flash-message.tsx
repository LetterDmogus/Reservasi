import { Transition } from '@headlessui/react';
import { CheckCircle, XCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { SharedData } from '@/types';

export default function FlashMessage() {
    const { flash } = usePage<SharedData>().props;
    const [show, setShow] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [type, setType] = useState<'success' | 'error'>('success');

    useEffect(() => {
        if (flash.success) {
            setMessage(flash.success);
            setType('success');
            setShow(true);
        } else if (flash.error) {
            setMessage(flash.error);
            setType('error');
            setShow(true);
        } else {
            // If flash is cleared but component still mounted, we might want to hide it.
            // But usually Inertia preserves state.
            // Better to not auto-hide here if user manually closed it, but auto-hide on timeout is enough.
            // If navigating to a new page without flash, we want it to disappear?
            // If flash is null, we can hide it.
            setShow(false);
        }
    }, [flash]);

    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                setShow(false);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [show]);

    return (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4 pointer-events-none">
            <Transition
                show={show}
                enter="transform ease-out duration-300 transition"
                enterFrom="-translate-y-2 opacity-0 sm:translate-y-0 sm:translate-x-2"
                enterTo="translate-y-0 opacity-100 sm:translate-x-0"
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
            >
                <div className="pointer-events-auto bg-white dark:bg-zinc-800 rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 overflow-hidden border border-gray-200 dark:border-zinc-700">
                    <div className="p-4">
                        <div className="flex items-start">
                            <div className="flex-shrink-0">
                                {type === 'success' ? (
                                    <CheckCircle className="h-6 w-6 text-green-400" aria-hidden="true" />
                                ) : (
                                    <XCircle className="h-6 w-6 text-red-400" aria-hidden="true" />
                                )}
                            </div>
                            <div className="ml-3 w-0 flex-1 pt-0.5">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {type === 'success' ? 'Success!' : 'Error!'}
                                </p>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    {message}
                                </p>
                            </div>
                            <div className="ml-4 flex-shrink-0 flex">
                                <button
                                    className="bg-transparent rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    onClick={() => setShow(false)}
                                >
                                    <span className="sr-only">Close</span>
                                    <X className="h-5 w-5" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </Transition>
        </div>
    );
}
