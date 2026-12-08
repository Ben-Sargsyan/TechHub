export default function requireAdmin(req, res, next) {
    if (!req.session?.user?.id) {
        return res.status(401).json({
            message: 'You need to log in',
        });

        if (req.session.user.role !== 'admin') {
            return res.status(403).json({
                message: '\n' +
                    'Access is permitted only to the administrator',
            });
        }
    }

    next();
}