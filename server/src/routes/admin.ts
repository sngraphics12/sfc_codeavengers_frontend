import express from 'express';
import db from '../db';
import { protect, admin } from '../middleware/authMiddleware';
import bcrypt from 'bcryptjs';

const router = express.Router();

// All routes in this file are protected and require admin privileges
router.use(protect);
router.use(admin);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
    try {
        const [usersByRole]: any = await db.query("SELECT role, COUNT(*) as count FROM users GROUP BY role");
        const [eventsByStatus]: any = await db.query("SELECT status, COUNT(*) as count FROM events GROUP BY status");

        const stats = {
            usersByRole: usersByRole.reduce((acc: any, row: any) => ({ ...acc, [row.role]: row.count }), {}),
            eventsByStatus: eventsByStatus.reduce((acc: any, row: any) => ({ ...acc, [row.status]: row.count }), {})
        };
        res.json(stats);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, role, department, enrollment_no, phone FROM users');
        res.json(users);
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// PUT /api/admin/users/:id/role
router.put('/users/:id/role', async (req, res) => {
    const { role } = req.body;
    try {
        await db.query('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
        res.json({ message: 'User role updated' });
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST /api/admin/organizers
router.post('/organizers', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);
        const [result]: any = await db.query(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, password_hash, 'organizer']
        );
        res.status(201).json({ id: result.insertId, name, email, role: 'organizer' });
    } catch (error: any) {
        if(error.code === 'ER_DUP_ENTRY') {
             return res.status(400).json({ message: 'User with this email already exists.'});
        }
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// PUT /api/admin/events/:id/status
router.put('/events/:id/status', async (req, res) => {
    const { status } = req.body;
    try {
        await db.query('UPDATE events SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Event status updated' });
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// POST /api/admin/announcements
router.post('/announcements', async (req, res) => {
    const { title, message, targetRole } = req.body;
    try {
        await db.query(
            'INSERT INTO announcements (title, message, target_role) VALUES (?, ?, ?)',
            [title, message, targetRole]
        );
        res.status(201).json({ message: 'Announcement created' });
    } catch (error: any) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

export default router;
