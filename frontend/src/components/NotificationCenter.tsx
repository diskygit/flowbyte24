import { useState, useEffect, Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { Bell, Info, AlertTriangle, Shield, CheckCircle } from 'lucide-react';
import { useApi } from '../services/api';
import { formatDistanceToNow } from 'date-fns';

export function NotificationCenter() {
    const api = useApi();
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const data = await api.getNotifications();
            setNotifications(data);
            setUnreadCount(data.filter((n: any) => !n.read).length);
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    const getTypeIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case 'security': return <Shield className="w-4 h-4 text-red-500" />;
            case 'usage': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
            case 'system': return <Info className="w-4 h-4 text-blue-500" />;
            default: return <Info className="w-4 h-4 text-primary" />;
        }
    };

    const handleMarkAllRead = async () => {
        try {
            await api.markNotificationsRead();
            setNotifications(notifications.map(n => ({ ...n, read: true })));
            setUnreadCount(0);
        } catch (err) {
            console.error('Failed to mark all as read:', err);
        }
    };

    return (
        <Menu as="div" className="relative">
            <Menu.Button className="p-2 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors relative">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border-2 border-background" />
                )}
            </Menu.Button>

            <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
            >
                <Menu.Items className="absolute right-0 mt-2 w-80 origin-top-right divide-y divide-border rounded-md bg-card shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden border border-border">
                    <div className="px-4 py-3 bg-secondary/30">
                        <p className="text-sm font-semibold">Notifications</p>
                    </div>

                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                            notifications.map((n) => (
                                <Menu.Item key={n.id}>
                                    {({ active }) => (
                                        <div className={`px-4 py-3 flex gap-3 ${active ? 'bg-secondary/50' : ''} ${!n.read ? 'border-l-2 border-primary' : ''}`}>
                                            <div className="mt-1">{getTypeIcon(n.type)}</div>
                                            <div className="flex-1">
                                                <p className="text-sm text-foreground leading-tight">{n.message}</p>
                                                <p className="text-[10px] text-muted-foreground mt-1">
                                                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </Menu.Item>
                            ))
                        ) : (
                            <div className="px-4 py-8 text-center text-muted-foreground text-sm">
                                <CheckCircle className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                <p>All caught up!</p>
                            </div>
                        )}
                    </div>

                    <div className="px-4 py-2 bg-secondary/10 text-center">
                        <button
                            onClick={handleMarkAllRead}
                            disabled={unreadCount === 0}
                            className="text-xs text-primary hover:underline font-medium disabled:opacity-50"
                        >
                            Clear all
                        </button>
                    </div>
                </Menu.Items>
            </Transition>
        </Menu>
    );
}
