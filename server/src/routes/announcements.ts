import express from 'express';
import db from '../db';

const router = express.Router();

// GET /api/announcements
router.get('/', async (req, res) => {
    try {
        const [announcements] = await db.query(`
            SELECT id, title, message, target_role as target, created_at as date 
            FROM announcements ORDER BY created_at DESC
        `);
        res.json(announcements);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

export default router;
