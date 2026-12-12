import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { defaultCategories } from '../utils/defaultCategories.js'

const signToken = (userId) =>
    jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const register = async (req, res) => {
    const { name, email, password, currency = 'IDR' } = req.body || {};

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Nama, email, dan password diperlukan' });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: 'Password harus minimal 6 karakter' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();

    const client = await pool.connect();
    let inTransaction = false;
    try {
        const existing = await client.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
        if (existing.rows.length > 0) {
            return res.status(400).json({ message: 'Email sudah terdaftar' });
        }

        await client.query('BEGIN');
        inTransaction = true;

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const userResult = await client.query(
            `INSERT INTO users (name, email, password_hash, currency)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, email, currency, created_at`,
            [trimmedName, normalizedEmail, passwordHash, currency]
        );
        const user = userResult.rows[0];

        for (const cat of defaultCategories) {
            await client.query(
                `INSERT INTO categories (user_id, name, type, icon, color, is_default)
                VALUES ($1, $2, $3, $4, $5, true)`,
                [user.id, cat.name, cat.type, cat.icon, cat.color]
            );
        }
        await client.query('COMMIT');
        inTransaction = false;

        const token = signToken(user.id);
        res.status(201).json({ user, token });
    } catch (error) {
        if (inTransaction) {
            await client.query('ROLLBACK').catch(() => {});
        }
        console.error('Register error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    } finally {
        client.release();
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({ message: 'Email dan password diperlukan' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    try {
        const result = await pool.query(
            `SELECT id, name, email, password_hash, currency FROM users WHERE email = $1`,
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Email atau password salah' });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ message: 'Email atau password salah' });
        }

        const token = signToken(user.id);
        res.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                currency: user.currency,
            },
            token,
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const getMe = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, email, currency, created_at FROM users WHERE id = $1',
            [req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('GetMe error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const deleteAccount = async (req, res) => {
    const { password } = req.body || {};

    if (!password) {
        return res.status(400).json({ message: 'Kata sandi diperlukan untuk menghapus akun' });
    }

    try {
        const result = await pool.query(
            'SELECT id, password_hash FROM users WHERE id = $1',
            [req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ message: 'Kata sandi tidak sesuai' });
        }

        await pool.query('DELETE FROM users WHERE id = $1', [req.userId]);

        res.json({ message: 'Akun dan seluruh data pencatatan berhasil dihapus secara permanen' });
    } catch (error) {
        console.error('DeleteAccount error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};
