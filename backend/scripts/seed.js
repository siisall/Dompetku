import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { defaultCategories } from '../utils/defaultCategories.js';

const DEMO_USER = {
    name: 'Siisall',
    email: 'siisall@testdev.com',
    password: 'test123',
    currency: 'IDR',
};

const BUDGETS = [
    { name: 'Makanan & Minuman', amount: 2500000 },
    { name: 'Belanja Harian', amount: 1800000 },
    { name: 'Hiburan', amount: 500000 },
    { name: 'Transportasi', amount: 1200000 },
    { name: 'Belanja', amount: 1000000 },
];

const generateTransactions = (catMap) => {
    const txns = [];
    const today = new Date();

    let seed = 1;
    const rng = () => {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        return seed / 0x7fffffff;
    };
    const rangeFloat = (min, max) => min + rng() * (max - min);
    const rangeInt = (min, max) => Math.floor(rangeFloat(min, max + 1));
    const rangeRupiah = (min, max, step = 1000) =>
        Math.round(rangeFloat(min, max) / step) * step;
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];

    for (let monthsAgo = 11; monthsAgo >= 0; monthsAgo--) {
        const monthStart = new Date(today.getFullYear(), today.getMonth() - monthsAgo, 1);
        const daysInMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
        const monthLastDay = monthsAgo === 0 ? today.getDate() : daysInMonth;

        const dateOn = (day) => {
            const year = monthStart.getFullYear();
            const month = monthStart.getMonth() + 1;
            return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        };

        const add = (day, categoryName, amount, type, description) => {
            if (day < 1 || day > monthLastDay) return;
            const catId = catMap[categoryName];
            if (!catId) return;
            txns.push({
                categoryId: catId,
                amount: parseFloat(amount.toFixed(2)),
                type,
                description,
                date: dateOn(day),
            });
        };

        // Gaji dua mingguan
        add(1, 'Gaji', 5500000, 'pemasukan', 'Transfer gaji');
        add(15, 'Gaji', 5500000, 'pemasukan', 'Transfer gaji');

        if (monthsAgo % 3 === 1) {
            add(rangeInt(10, 22), 'Freelance', rangeRupiah(1500000, 4500000, 50000), 'pemasukan', 'Proyek klien');
        }
        if (rng() < 0.5) {
            add(
                rangeInt(8, 25),
                'Pemasukan Lainnya',
                rangeRupiah(50000, 400000, 5000),
                'pemasukan',
                pick(['Cashback', 'Pengembalian dana', 'Bunga tabungan'])
            );
        }

        // Pengeluaran rutin bulanan
        add(2, 'Sewa & Tempat Tinggal', 2500000, 'pengeluaran', 'Sewa bulanan');
        add(rangeInt(5, 9), 'Tagihan & Utilitas', rangeRupiah(300000, 550000, 5000), 'pengeluaran', 'Tagihan listrik');
        add(rangeInt(10, 14), 'Tagihan & Utilitas', rangeRupiah(250000, 400000, 5000), 'pengeluaran', 'Tagihan internet');

        // Langganan
        add(3, 'Hiburan', 120000, 'pengeluaran', 'Netflix');
        add(5, 'Hiburan', 55000, 'pengeluaran', 'Spotify');
        add(7, 'Hiburan', 69000, 'pengeluaran', 'YouTube Premium');

        // Transaksi harian
        for (let day = 1; day <= monthLastDay; day++) {
            const d = new Date(monthStart.getFullYear(), monthStart.getMonth(), day);
            const dow = d.getDay();
            const isWeekend = dow === 0 || dow === 6;

            if (!isWeekend && rng() < 0.8) {
                add(day, 'Makanan & Minuman', rangeRupiah(18000, 42000, 1000), 'pengeluaran', pick(['Kopi pagi', 'Es kopi susu', 'Kopi latte']));
            }
            if (!isWeekend && rng() < 0.55) {
                add(day, 'Makanan & Minuman', rangeRupiah(25000, 65000, 1000), 'pengeluaran', pick(['Makan siang', 'Nasi padang', 'Ayam geprek']));
            }
            if (isWeekend && rng() < 0.5) {
                add(day, 'Makanan & Minuman', rangeRupiah(90000, 260000, 5000), 'pengeluaran', pick(['Makan malam di luar', 'Restoran', 'Brunch akhir pekan']));
            }
            if (!isWeekend && rng() < 0.4) {
                add(day, 'Transportasi', rangeRupiah(10000, 35000, 1000), 'pengeluaran', pick(['Ojek online', 'Parkir', 'TransJakarta / KRL']));
            }
            if (rng() < 0.15) {
                add(day, 'Belanja', rangeRupiah(45000, 220000, 5000), 'pengeluaran', pick(['Belanja Tokopedia', 'Belanja Shopee']));
            }
        }

        // Belanja harian mingguan (setiap Minggu)
        for (let day = 1; day <= monthLastDay; day++) {
            const d = new Date(monthStart.getFullYear(), monthStart.getMonth(), day);
            if (d.getDay() === 0) {
                add(day, 'Belanja Harian', rangeRupiah(200000, 480000, 5000), 'pengeluaran', pick(['Supermarket', 'Indomaret / Alfamart', 'Belanja mingguan']));
            }
        }

        // Bensin mingguan
        for (let day = 4; day <= monthLastDay; day += 7) {
            add(day, 'Transportasi', rangeRupiah(100000, 200000, 5000), 'pengeluaran', 'Isi bensin');
        }

        // Pengeluaran besar berkala
        if (monthsAgo % 2 === 0) {
            add(rangeInt(8, 25), 'Belanja', rangeRupiah(250000, 750000, 10000), 'pengeluaran', pick(['Pakaian', 'Sepatu baru']));
        }
        if ([10, 6, 2].includes(monthsAgo)) {
            add(rangeInt(10, 20), 'Kesehatan', rangeRupiah(150000, 550000, 10000), 'pengeluaran', 'Periksa dokter & obat');
        }
        if (monthsAgo % 2 === 0) {
            add(rangeInt(8, 14), 'Perawatan Diri', rangeRupiah(80000, 200000, 5000), 'pengeluaran', 'Potong rambut');
        }
        if ([11, 7, 3].includes(monthsAgo)) {
            add(rangeInt(15, 22), 'Perjalanan', rangeRupiah(700000, 1800000, 50000), 'pengeluaran', 'Liburan akhir pekan');
        }
    }

    return txns;
};

const seed = async () => {
    const client = await pool.connect();

    try {
        const existing = await client.query('SELECT id FROM users WHERE email = $1', [DEMO_USER.email]);
        if (existing.rows.length > 0) {
            console.log(`Menghapus user demo lama (${DEMO_USER.email})...`);
            await client.query('DELETE FROM users WHERE email = $1', [DEMO_USER.email]);
        }

        await client.query('BEGIN');

        console.log(`Membuat user ${DEMO_USER.email}...`);
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(DEMO_USER.password, salt);
        const userResult = await client.query(
            `INSERT INTO users (name, email, password_hash, currency)
            VALUES ($1, $2, $3, $4)
            RETURNING id`,
            [DEMO_USER.name, DEMO_USER.email, passwordHash, DEMO_USER.currency]
        );
        const userId = userResult.rows[0].id;

        console.log(`Mengisi ${defaultCategories.length} kategori bawaan...`);
        for (const cat of defaultCategories) {
            await client.query(
                `INSERT INTO categories (user_id, name, type, icon, color, is_default)
                VALUES ($1, $2, $3, $4, $5, true)`,
                [userId, cat.name, cat.type, cat.icon, cat.color]
            );
        }

        const catRes = await client.query(
            'SELECT id, name FROM categories WHERE user_id = $1',
            [userId]
        );
        const catMap = {};
        catRes.rows.forEach((c) => {
            catMap[c.name] = c.id;
        });

        const transactions = generateTransactions(catMap);
        console.log(`Memasukkan ${transactions.length} transaksi selama 12 bulan...`);

        const placeholders = [];
        const params = [];
        transactions.forEach((t, i) => {
            const base = i * 6;
            placeholders.push(
                `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6})`
            );
            params.push(userId, t.categoryId, t.amount, t.type, t.description, t.date);
        });
        if (placeholders.length > 0) {
            await client.query(
                `INSERT INTO transactions (user_id, category_id, amount, type, description, transaction_date)
                VALUES ${placeholders.join(', ')}`,
                params
            );
        }

        const today = new Date();
        const monthStartStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;

        console.log(`Memasukkan ${BUDGETS.length} anggaran...`);
        for (const b of BUDGETS) {
            await client.query(
                `INSERT INTO budgets (user_id, category_id, amount, period, start_date)
                VALUES ($1, $2, $3, 'bulanan', $4)`,
                [userId, catMap[b.name], b.amount, monthStartStr]
            );
        }

        await client.query('COMMIT');

        console.log('');
        console.log('Data demo berhasil diisi!');
        console.log('');
        console.log(`  Email:    ${DEMO_USER.email}`);
        console.log(`  Password: ${DEMO_USER.password}`);
        console.log('');
    } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        console.error('Seed gagal:', error);
        process.exitCode = 1;
    } finally {
        client.release();
        await pool.end();
    }
};

seed();
