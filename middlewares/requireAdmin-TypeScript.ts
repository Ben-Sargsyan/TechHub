import type { Request, Response, NextFunction } from 'express';

export default function requireAdmin(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    if (!req.session?.user?.id) {
        res.status(401).json({
            message: 'You need to log in'
        });
        return;
    }

    if (req.session.user.role !== 'admin') {
        res.status(403).json({
            message: 'Access is permitted only to the administrator'
        });
        return;
    }

    next();
}