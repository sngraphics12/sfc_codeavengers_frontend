import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest } from '../types';
import { JWT_SECRET } from '../config';

export const protect = (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthenticatedRequest;

    if (authReq.headers.authorization && authReq.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            const token = authReq.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, JWT_SECRET) as { id: number; role: string };

            // Attach user to the request object
            authReq.user = decoded;

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

export const admin = (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthenticatedRequest;
    if (authReq.user && authReq.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as an admin' });
    }
};

export const organizer = (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthenticatedRequest;
    if (authReq.user && (authReq.user.role === 'organizer' || authReq.user.role === 'admin')) {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as an organizer' });
    }
};