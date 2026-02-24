import React from 'react';
import { useForm, usePage } from '@inertiajs/react';

export default function ChatTest() {
    const { messages = [] } = usePage().props;
    const { data, setData, post, processing, reset } = useForm({
        message: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/messages', {
            onSuccess: () => reset('message'),
        });
    };

    // Helper function to check if message is an action
    const isAgentAction = (content: string) => {
        return content.startsWith('AGENT ACTION');
    };

    // Get appropriate styles based on message type
    const getMessageStyles = (message: any) => {
        const isUser = message.role === 'user';
        const isAction = !isUser && isAgentAction(message.content);

        if (isUser) {
            return {
                background: '#000000',
                color: '#ffffff',
                border: 'none'
            };
        }

        if (isAction) {
            return {
                background: '#000000', // Gold color for actions
                color: '#ffffff',
                border: '2px solid #ff8c00',
                fontWeight: 'bold'
            };
        }

        // Regular assistant message
        return {
            background: '#000000',
            color: '#ffffff',
            border: 'none'
        };
    };

    // Format the content to highlight the action part (optional)
    const formatContent = (content: string) => {
        if (content.startsWith('AGENT ACTION')) {
            const parts = content.split('AGENT ACTION');
            return (
                <>
                    <span style={{ fontWeight: 'bold', color: '#8b4513' }}>🔧 AGENT ACTION</span>
                    <span>{parts[1]}</span>
                </>
            );
        }
        return content;
    };

    return (
        <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
            <h2>AI Agent Test Lab</h2>
            <hr />

            {/* Message Display */}
            <div style={{ height: '400px', overflowY: 'scroll', border: '1px solid #ccc', marginBottom: '10px', padding: '10px' }}>
                {messages.map((m: any) => {
                    const messageStyles = getMessageStyles(m);

                    return (
                        <div key={m.id} style={{ marginBottom: '10px', textAlign: m.role === 'user' ? 'right' : 'left' }}>
                            <small>
                                <b>{m.role.toUpperCase()}:</b>
                                {!m.role.includes('user') && isAgentAction(m.content) && (
                                    <span style={{ marginLeft: '8px', fontSize: '0.8em', color: '#ff8c00' }}>
                                        (ACTION)
                                    </span>
                                )}
                            </small>
                            <div style={{
                                background: messageStyles.background,
                                color: messageStyles.color,
                                padding: '8px',
                                borderRadius: '5px',
                                border: messageStyles.border,
                                fontFamily: isAgentAction(m.content) ? 'monospace' : 'inherit'
                            }}>
                                {formatContent(m.content)}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Input Form */}
            <form onSubmit={submit}>
                <input
                    type="text"
                    value={data.message}
                    onChange={e => setData('message', e.target.value)}
                    placeholder="Ask the agent..."
                    style={{ width: '80%', padding: '10px' }}
                    disabled={processing}
                />
                <button type="submit" disabled={processing} style={{ width: '20%', padding: '10px' }}>
                    {processing ? '...' : 'Send'}
                </button>
            </form>
        </div>
    );
}