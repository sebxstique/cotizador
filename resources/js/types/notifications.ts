export type AppNotification = {
    id: string;
    kind: 'viewed' | 'accepted' | 'rejected' | 'expiring' | 'stale' | null;
    message: string;
    quote_id: number | null;
    read: boolean;
    ago: string;
};

export type Notifications = {
    unread: number;
    items: AppNotification[];
};
