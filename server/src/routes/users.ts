import express, { Request, Response } from 'express';
import db from '../db';
import { protect } from '../middleware/authMiddleware';
import { AuthenticatedRequest } from '../types';
import bcrypt from 'bcryptjs';

const router = express.Router();

// PUT /api/users/:id/profile
router.put('/:id/profile', protect, async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const userId = parseInt(req.params.id);
    if (authReq.user!.id !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const { name, department, enrollmentNo, currentPassword, newPassword } = req.body;

    try {
        let query = 'UPDATE users SET name = ?, department = ?, enrollment_no = ?';
        const params: (string | number)[] = [name, department, enrollmentNo];
        
        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ message: 'Current password is required to set a new one.' });
            }
            const [users]: any = await db.query('SELECT password_hash FROM users WHERE id = ?', [userId]);
            const user = users[0];
            if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
                return res.status(400).json({ message: 'Invalid current password' });
            }
            
            const salt = await bcrypt.genSalt(10);
            const new_password_hash = await bcrypt.hash(newPassword, salt);
            query += ', password_hash = ?';
            params.push(new_password_hash);
        }

        query += ' WHERE id = ?';
        params.push(userId);

        await db.query(query, params);
        
        const [updatedUsers]: any = await db.query('SELECT id, name, email, role, department, enrollment_no, phone FROM users WHERE id = ?', [userId]);
        res.json(updatedUsers[0]);

    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// --- FAVORITES ---

// GET /api/users/favorites/media
router.get('/favorites/media', protect, async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
        const [media]: any = await db.query(
            'SELECT m.* FROM media m JOIN favorite_media fm ON m.id = fm.media_id WHERE fm.user_id = ?',
            [authReq.user!.id]
        );
        res.json(media);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST /api/users/favorites/media (Toggle)
router.post('/favorites/media', protect, async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { mediaId } = authReq.body;
    const userId = authReq.user!.id;
    try {
        const [exists]: any = await db.query('SELECT * FROM favorite_media WHERE user_id = ? AND media_id = ?', [userId, mediaId]);
        
        if (exists.length > 0) {
            await db.query('DELETE FROM favorite_media WHERE user_id = ? AND media_id = ?', [userId, mediaId]);
        } else {
            await db.query('INSERT INTO favorite_media (user_id, media_id) VALUES (?, ?)', [userId, mediaId]);
        }

        const [users]: any = await db.query('SELECT id, name, email, role, department, enrollment_no, phone FROM users WHERE id = ?', [userId]);
        const user = users[0];
        const [favEvents]: any = await db.query('SELECT event_id FROM favorite_events WHERE user_id = ?', [userId]);
        const [favMedia]: any = await db.query('SELECT media_id FROM favorite_media WHERE user_id = ?', [userId]);

        user.favoriteEventIds = favEvents.map((row: any) => row.event_id);
        user.favoriteMediaIds = favMedia.map((row: any) => row.media_id);
        
        res.json(user);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});


// GET /api/users/favorites/events
router.get('/favorites/events', protect, async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    try {
        const [events]: any = await db.query(
            `SELECT e.*, u.name as organizerName FROM events e 
            JOIN favorite_events fe ON e.id = fe.event_id 
            JOIN users u ON e.organizer_id = u.id
            WHERE fe.user_id = ?`,
            [authReq.user!.id]
        );
        res.json(events);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST /api/users/favorites/events (Toggle)
router.post('/favorites/events', protect, async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { eventId } = authReq.body;
    const userId = authReq.user!.id;
    try {
        const [exists]: any = await db.query('SELECT * FROM favorite_events WHERE user_id = ? AND event_id = ?', [userId, eventId]);
        
        if (exists.length > 0) {
            await db.query('DELETE FROM favorite_events WHERE user_id = ? AND event_id = ?', [userId, eventId]);
        } else {
            await db.query('INSERT INTO favorite_events (user_id, event_id) VALUES (?, ?)', [userId, eventId]);
        }

        const [users]: any = await db.query('SELECT id, name, email, role, department, enrollment_no, phone FROM users WHERE id = ?', [userId]);
        const user = users[0];
        const [favEvents]: any = await db.query('SELECT event_id FROM favorite_events WHERE user_id = ?', [userId]);
        const [favMedia]: any = await db.query('SELECT media_id FROM favorite_media WHERE user_id = ?', [userId]);

        user.favoriteEventIds = favEvents.map((row: any) => row.event_id);
        user.favoriteMediaIds = favMedia.map((row: any) => row.media_id);
        
        res.json(user);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});


export default router;