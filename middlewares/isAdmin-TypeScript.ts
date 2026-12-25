import type { Request, Response, NextFunction } from 'express';

const isAdmin = (req: Request, res: Response, next: NextFunction): void => {
    if (req.session.user?.role !== 'admin') {
        res.status(403).json({
            message: 'Forbidden'
        });
        return;
    }

    next();
};

export default isAdmin;