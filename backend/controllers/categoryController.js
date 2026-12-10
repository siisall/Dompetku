import pool from '../db.js';

export const getCategories = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM categories WHERE user_id = $1 ORDER BY type, name', [req.userId]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('GetCategories error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const createCategory = async (req, res) => {
    const { name, type, icon, color } = req.body || {};

    if (!name || !String(name).trim() || !type) {
        return res.status(400).json({ message: 'Nama dan tipe kategori diperlukan' });
    }

    if (!['pemasukan', 'pengeluaran'].includes(type)) {
        return res.status(400).json({ message: 'Tipe harus pemasukan atau pengeluaran' });
    }

    try {
        const result = await pool.query(
            `INSERT INTO categories (user_id, name, type, icon, color, is_default) VALUES ($1, $2, $3, $4, $5, false)
            RETURNING *`,
            [req.userId, String(name).trim(), type, icon || null, color || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ message: 'Kategori dengan nama tersebut sudah ada' });
        }
        console.error('CreateCategory error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const updateCategory = async (req, res) => {
    const { id } = req.params;
    const { name, icon, color } = req.body || {};

    if (name !== undefined && !String(name).trim()) {
        return res.status(400).json({ message: 'Nama kategori tidak boleh kosong' });
    }

    const trimmedName = name !== undefined ? String(name).trim() : null;

    try {
        const result = await pool.query(
            `UPDATE categories
            SET name = COALESCE($1, name),
                icon = COALESCE($2, icon),
                color = COALESCE($3, color)
            WHERE id = $4 AND user_id = $5
            RETURNING *`,
            [trimmedName, icon, color, id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Kategori tidak ditemukan' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(400).json({ message: 'Kategori dengan nama tersebut sudah ada' });
        }
        console.error('UpdateCategory error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const deleteCategory = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            'DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Kategori tidak ditemukan' });
        }
        res.json({ message: 'Kategori berhasil dihapus' });
    } catch (error) {
        console.error('DeleteCategory error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};


