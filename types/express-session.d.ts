import 'express-session';
import 'http';

declare module 'express-session' {
    interface SessionData {
        user?: {
            id: number;
            role: 'admin' | 'user';
        };
    }
}

declare module 'http' {
    interface IncomingMessage {
        session: import('express-session').Session &
            Partial<import('express-session').SessionData>;
    }
}
