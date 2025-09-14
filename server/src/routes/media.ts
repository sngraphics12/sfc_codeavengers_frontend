import express, { Request, Response } from 'express';
import db from '../db';
import { protect, organizer } from '../middleware/authMiddleware';
import { AuthenticatedRequest } from '../types';

const router = express.Router();

// GET /api/media
router.get('/', async (req, res) => {
    try {
        const [media] = await db.query('SELECT * FROM media ORDER BY created_at DESC');
        res.json(media);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST /api/media (Add media)
router.post('/', protect, organizer, async (req: Request, res: Response) => {
    const authReq = req as AuthenticatedRequest;
    const { eventId, caption, fileData } = authReq.body;
    const uploadedBy = authReq.user!.id;
    
    // The 'fileData' is expected to be a Base64 data URL.
    // The column type in the DB should be TEXT or LONGTEXT.
    const url = fileData; 
    const type = 'image';

    try {
        const [result]: any = await db.query(
            'INSERT INTO media (event_id, type, url, caption, uploaded_by) VALUES (?, ?, ?, ?, ?)',
            [eventId, type, url, caption, uploadedBy]
        );
        res.status(201).json({ id: result.insertId, eventId, type, url, caption, uploadedBy });
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});


export default router;