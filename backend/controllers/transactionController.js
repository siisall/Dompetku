import pool from '../db.js';
import { analyzeTransactionList } from '../utils/gemini.js';

export const getTransactions = async (req, res) => {
    const { startDate, endDate, categoryId, type, search, limit = 50, offset = 0 } = req.query || {};

    const conditions = ['t.user_id = $1'];
    const values = [req.userId];
    let idx = 2;

    if (startDate) {
        conditions.push(`t.transaction_date >= $${idx++}`);
        values.push(startDate);
    }
    if (endDate) {
        conditions.push(`t.transaction_date <= $${idx++}`);
        values.push(endDate);
    }
    if (categoryId) {
        conditions.push(`t.category_id = $${idx++}`);
        values.push(categoryId);
    }
    if (type) {
        conditions.push(`t.type = $${idx++}`);
        values.push(type);
    }
    if (search) {
        conditions.push(`t.description ILIKE $${idx++}`);
        values.push(`%${search}%`);
    }

    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 2000);
    const parsedOffset = Math.max(parseInt(offset, 10) || 0, 0);
    values.push(parsedLimit, parsedOffset);

    try {
        const result = await pool.query(
            `SELECT t.*,
                    c.name AS category_name,
                    c.icon AS category_icon,
                    c.color AS category_color
            FROM transactions t
            LEFT JOIN categories c ON t.category_id = c.id
            WHERE ${conditions.join(' AND ')}
            ORDER BY t.transaction_date DESC, t.id DESC
            LIMIT $${idx++} OFFSET $${idx}`,
            values
        );
        res.json(result.rows);
    } catch (error) {
        console.error('GetTransactions error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const createTransaction = async (req, res) => {
    const { categoryId, amount, type, description, transactionDate } = req.body || {};

    if (!amount || !type || !transactionDate) {
        return res.status(400).json({ message: 'Jumlah, tipe, dan tanggal transaksi diperlukan' });
    }
    if (Number(amount) <= 0 || Number.isNaN(Number(amount))) {
        return res.status(400).json({ message: 'Jumlah harus lebih dari 0' });
    }
    if (!['pemasukan', 'pengeluaran'].includes(type)) {
        return res.status(400).json({ message: 'Tipe harus pemasukan atau pengeluaran' });
    }

    try {
        const result = await pool.query(
            `INSERT INTO transactions (user_id, category_id, amount, type, description, transaction_date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [req.userId, categoryId || null, amount, type, description || null, transactionDate]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('CreateTransaction error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const getTransactionById = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            `SELECT t.*,
                    c.name AS category_name,
                    c.icon AS category_icon,
                    c.color AS category_color
            FROM transactions t
            LEFT JOIN categories c ON t.category_id = c.id
            WHERE t.id = $1 AND t.user_id = $2`,
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('GetTransactionById error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const updateTransaction = async (req, res) => {
    const { id } = req.params;
    const { categoryId, amount, type, description, transactionDate } = req.body || {};

    if (amount !== undefined && (Number(amount) <= 0 || Number.isNaN(Number(amount)))) {
        return res.status(400).json({ message: 'Jumlah harus lebih dari 0' });
    }
    if (type !== undefined && !['pemasukan', 'pengeluaran'].includes(type)) {
        return res.status(400).json({ message: 'Tipe harus pemasukan atau pengeluaran' });
    }

    try {
        const result = await pool.query(
            `UPDATE transactions
            SET category_id = COALESCE($1, category_id),
                amount = COALESCE($2, amount),
                type = COALESCE($3, type),
                description = COALESCE($4, description),
                transaction_date = COALESCE($5, transaction_date)
            WHERE id = $6 AND user_id = $7
            RETURNING *`,
            [categoryId, amount, type, description, transactionDate, id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('UpdateTransaction error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const deleteTransaction = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
        }
        res.json({ message: 'Transaksi berhasil dihapus' });
    } catch (error) {
        console.error('DeleteTransaction error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server' });
    }
};

export const analyzeTransactions = async (req, res) => {
    const { transactionIds } = req.body || {};

    if (!Array.isArray(transactionIds) || transactionIds.length === 0) {
        return res.status(400).json({ message: 'Array transactionIds diperlukan' });
    }

    const ids = transactionIds.slice(0, 50);

    try {
        const result = await pool.query(
            `SELECT t.id, t.amount, t.type, t.description, t.transaction_date,
                c.name AS category_name
            FROM transactions t
            LEFT JOIN categories c ON c.id = t.category_id
            WHERE t.user_id = $1 AND t.id = ANY($2::int[])
            ORDER BY t.transaction_date DESC`,
            [req.userId, ids]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Transaksi tidak ditemukan untuk dianalisis' });
        }

        const userRes = await pool.query('SELECT currency FROM users WHERE id = $1', [req.userId]);
        const currency = userRes.rows[0]?.currency || 'IDR';

        const analysis = await analyzeTransactionList({
            transactions: result.rows,
            currency,
        });

        res.json(analysis);
    } catch (error) {
        console.error('AnalyzeTransactions error:', error);
        res.status(500).json({ message: error.message || 'Terjadi kesalahan pada server' });
    }
};