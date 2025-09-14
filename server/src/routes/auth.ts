import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db';
import { protect } from '../middleware/authMiddleware';
import { AuthenticatedRequest } from '../types';
import { JWT_SECRET } from '../config';

const router = express.Router();

const generateToken = (id: number, role: string) => {
    return jwt.sign({ id, role }, JWT_SECRET, {
        expiresIn: '30d',
    });
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, password, enrollmentNo, phone, department } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please add all fields' });
    }

    try {
        const [userExists]: any = await db.query('SELECT email FROM users WHERE email = ?', [email]);
        if (userExists.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);
        
        const role = 'participant'; // Default role
        
        const [result]: any = await db.query(
            'INSERT INTO users (name, email, password_hash, role, enrollment_no, phone, department) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, password_hash, role, enrollmentNo, phone, department]
        );

        const newUser = { id: result.insertId, name, email, role, enrollmentNo, phone, department };

        res.status(201).json({
            user: newUser,
            token: generateToken(newUser.id, newUser.role),
        });

    } catch (error: any) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const [users]: any = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        if (await bcrypt.compare(password, user.password_hash)) {
            const userForClient = { ...user };
            delete userForClient.password_hash;
            
            // Fetch favorite IDs
            const [favEvents]: any = await db.query('SELECT event_id FROM favorite_events WHERE user_id = ?', [user.id]);
            const [favMedia]: any = await db.query('SELECT media_id FROM favorite_media WHERE user_id = ?', [user.id]);

            userForClient.favoriteEventIds = favEvents.map((row: any) => row.event_id);
            userForClient.favoriteMediaIds = favMedia.map((row: any) => row.media_id);
            
            res.json({
                user: userForClient,
                token: generateToken(user.id, user.role),
            });
        } else {
            res.status(400).json({ message: 'Invalid credentials' });
        }
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/auth/me
router.get('/me', protect, async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
        const userId = authReq.user?.id;
        const [rows]: any = await db.query('SELECT id, name, email, role, department, enrollment_no, phone FROM users WHERE id = ?', [userId]);

        if (rows.length > 0) {
            const user = rows[0];

            // Fetch favorite IDs
            const [favEvents]: any = await db.query('SELECT event_id FROM favorite_events WHERE user_id = ?', [userId]);
            const [favMedia]: any = await db.query('SELECT media_id FROM favorite_media WHERE user_id = ?', [userId]);

            user.favoriteEventIds = favEvents.map((row: any) => row.event_id);
            user.favoriteMediaIds = favMedia.map((row: any) => row.media_id);
            
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error: any) {
         console.error(error);
         res.status(500).json({ message: 'Server error', error: error.message });
    }
});


export default router;