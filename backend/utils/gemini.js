import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

if (!process.env.GEMINI_API_KEY) {
    console.error('⚠️ PERINGATAN: GEMINI_API_KEY belum diatur. Fitur AI tidak akan berjalan.');
}

const stripMarkdown = (text) => {
    let cleaned = text.trim();
    if (cleaned.startsWith('```json')) {
        cleaned = cleaned.replace(/```json\n?/g, '').replace(/```\n?$/g, '');
    } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/```\n?/g, '');
    }
    return cleaned.trim();
};

const generateJson = async (prompt) => {
    try {
        const response = await ai.models.generateContent({
            model: PRIMARY_MODEL,
            contents: prompt,
        });
        return JSON.parse(stripMarkdown(response.text));
    } catch (error) {
        const msg = String(error?.message || '');
        const isBusy = error?.status === 503 || error?.status === 429 || msg.includes('503') || msg.includes('UNAVAILABLE');
        if (!isBusy) throw error;

        console.warn(`⚠️ ${PRIMARY_MODEL} sedang sibuk (${error?.status || 503}), beralih ke ${FALLBACK_MODEL}...`);
        const fallbackResponse = await ai.models.generateContent({
            model: FALLBACK_MODEL,
            contents: prompt,
        });
        return JSON.parse(stripMarkdown(fallbackResponse.text));
    }
};

export const generateMonthlyInsight = async ({
    totalIncome,
    totalExpense,
    savingsRate,
    expenseBreakdown,
    previousMonths,
    currency = 'IDR',
}) => {
    const breakdownText = expenseBreakdown.length > 0
        ? expenseBreakdown.map((c) => `- ${c.category}: ${currency} ${parseFloat(c.amount).toFixed(2)}`).join('\n')
        : '- Belum ada pengeluaran yang tercatat';

    const trendText = previousMonths.length > 0
        ? previousMonths.map((m) => `- ${m.month}: Pemasukan ${currency} ${parseFloat(m.income).toFixed(2)}, Pengeluaran ${currency} ${parseFloat(m.expenses).toFixed(2)}`).join('\n')
        : '- Belum ada data bulan sebelumnya';

    const prompt = `Analisis data keuangan bulanan pengguna berikut dan berikan insight yang praktis dalam Bahasa Indonesia.

Mata Uang: ${currency}
Total Pemasukan (Bulan Ini): ${currency} ${parseFloat(totalIncome).toFixed(2)}
Total Pengeluaran (Bulan Ini): ${currency} ${parseFloat(totalExpense).toFixed(2)}
Rasio Tabungan (Savings Rate): ${parseFloat(savingsRate).toFixed(1)}%

Rincian pengeluaran per kategori (bulan ini):
${breakdownText}

Tren bulan-bulan sebelumnya:
${trendText}

Kembalikan HANYA JSON yang valid (tanpa markdown, tanpa komentar tambahan) dengan struktur persis seperti ini:
{
    "summary": "Ringkasan 2-3 kalimat kondisi kesehatan keuangan pengguna bulan ini dalam Bahasa Indonesia",
    "highlights": ["Hal positif 1", "Hal positif 2"],
    "concerns": ["Hal yang perlu diwaspadai 1", "Hal yang perlu diwaspadai 2"],
    "recommendations": [
        { "title": "Judul singkat", "detail": "Saran praktis (1-2 kalimat) dalam Bahasa Indonesia" }
    ],
    "topSpendingCategory": "Nama kategori atau null",
    "estimatedMonthlySavings": number,
    "healthScore": number
}

Ketentuan:
- Semua teks isi JSON harus menggunakan Bahasa Indonesia yang ramah namun jujur.
- "healthScore" harus berupa bilangan bulat antara 0 sampai 100.
- Berikan tepat 3 rekomendasi.
- Referensikan angka nyata dari data di atas.`;

    try {
        return await generateJson(prompt);
    } catch (error) {
        console.error('Gemini API error (Monthly insight):', error);
        throw new Error('Gagal membuat insight bulanan. Silakan coba lagi.');
    }
};

export const generateBudgetAlert = async ({
    categoryName,
    budgetAmount,
    spentAmount,
    daysIntoPeriod,
    totalPeriodDays,
    currency = 'IDR',
}) => {
    const budget = parseFloat(budgetAmount);
    const spent = parseFloat(spentAmount);
    const percentUsed = budget > 0 ? ((spent / budget) * 100).toFixed(1) : '0.0';
    const daysLeft = totalPeriodDays - daysIntoPeriod;

    const prompt = `Seorang pengguna sedang memantau anggarannya. Buatlah peringatan anggaran yang membantu dalam Bahasa Indonesia.

Kategori: ${categoryName}
Batas Anggaran: ${currency} ${budget.toFixed(2)}
Sudah Terpakai: ${currency} ${spent.toFixed(2)} (${percentUsed}% terpakai)
Hari Berjalan: ${daysIntoPeriod} dari ${totalPeriodDays} hari (sisa ${daysLeft} hari)

Kembalikan HANYA JSON yang valid (tanpa markdown):
{
    "severity": "info|warning|critical",
    "title": "Judul peringatan singkat dalam Bahasa Indonesia",
    "message": "Pesan empatik 1-2 kalimat dalam Bahasa Indonesia yang menyebut angka nyata",
    "suggestions": ["Langkah spesifik 1", "Langkah spesifik 2", "Langkah spesifik 3"]
}

Panduan severity (gunakan nilai persis seperti di bawah):
- info: terpakai di bawah 70%
- warning: terpakai 70-100%
- critical: terpakai lebih dari 100%`;

    try {
        return await generateJson(prompt);
    } catch (error) {
        console.error('Gemini API error (budget alert):', error);
        throw new Error('Gagal membuat peringatan anggaran.');
    }
};

export const generateSavingsTips = async ({ topCategories, monthlyIncome, currency = 'IDR' }) => {
    const categoryText = topCategories.length > 0
        ? topCategories.map((c) => `- ${c.category}: ${currency} ${parseFloat(c.amount).toFixed(2)} dari ${c.transactionCount} transaksi`).join('\n')
        : '- Belum ada data pengeluaran';

    const prompt = `Buatlah tips berhemat yang personal untuk pengguna dalam Bahasa Indonesia.

Pemasukan Bulanan (30 hari terakhir): ${currency} ${parseFloat(monthlyIncome).toFixed(2)}
Kategori pengeluaran terbesar (30 hari terakhir):
${categoryText}

Kembalikan HANYA JSON yang valid (tanpa markdown):
{
  "overallTip": "Saran utama 1 kalimat dalam Bahasa Indonesia",
  "tips": [
    {
      "category": "Nama kategori yang ditargetkan",
      "title": "Judul tips singkat dalam Bahasa Indonesia",
      "detail": "Saran praktis 2-3 kalimat dalam Bahasa Indonesia",
      "estimatedSavings": number
    }
  ]
}

Berikan tepat 4 tips. Setiap tips harus merujuk pada kategori nyata dari data di atas dan menyertakan estimasi penghematan bulanan yang realistis.`;

    try {
        return await generateJson(prompt);
    } catch (error) {
        console.error('Gemini API error (savings tips):', error);
        throw new Error('Gagal membuat tips berhemat.');
    }
};

export const analyzeTransactionList = async ({ transactions, currency = 'IDR' }) => {
    const formatDate = (d) => {
        if (!d) return '';
        if (d instanceof Date) {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        }
        return String(d).split('T')[0];
    };

    const lines = transactions
        .slice(0, 50)
        .map((t) => {
            const date = formatDate(t.transaction_date);
            const amt = parseFloat(t.amount).toFixed(2);
            const cat = t.category_name || 'Tanpa Kategori';
            const desc = t.description ? ` | ${t.description}` : '';
            return `- ${date}: ${t.type} ${currency} ${amt} | ${cat}${desc}`;
        })
        .join('\n');

    const prompt = `Analisis ${transactions.length} transaksi berikut dan berikan insight pengeluaran yang ringkas dan membantu dalam Bahasa Indonesia.

Daftar Transaksi:
${lines}

Kembalikan HANYA JSON yang valid (tanpa markdown):
{
  "insight": "Analisis 2-4 kalimat dalam Bahasa Indonesia dengan angka spesifik dari data. Nada ramah dan membantu.",
  "highlight": "Satu frasa singkat dalam Bahasa Indonesia yang merangkum poin utama (contoh: 'Boros di makanan', 'Pemasukan stabil')"
}`;

    try {
        return await generateJson(prompt);
    } catch (error) {
        console.error('Gemini API error (analyze transactions):', error);
        throw new Error('Gagal menganalisis transaksi.');
    }
};

export const analyzeBudgetList = async ({ budgets, currency = 'IDR' }) => {
    const lines = budgets.map((b) => {
        const spent = parseFloat(b.spent);
        const total = parseFloat(b.amount);
        const pct = total > 0 ? ((spent / total) * 100).toFixed(1) : '0';
        return `Budget ID ${b.id} | Kategori: ${b.category_name} | Batas: ${currency} ${total.toFixed(2)} | Terpakai: ${currency} ${spent.toFixed(2)} (${pct}%)`;
    }).join('\n');

    const prompt = `Anda adalah asisten keuangan pribadi. Analisis setiap anggaran di bawah ini dan berikan kesimpulan satu kalimat dalam Bahasa Indonesia.

Tanggal Hari Ini: ${new Date().toISOString().split('T')[0]}

Daftar Anggaran:
${lines}

Untuk setiap anggaran, kembalikan:
- status: 'good' (aman, masih di bawah target), 'caution' (mendekati batas atau di atas 70%), atau 'concerning' (melebihi batas)
- message: Penilaian spesifik 1 kalimat yang ramah dalam Bahasa Indonesia beserta saran atau apresiasi

Kembalikan HANYA JSON yang valid (tanpa markdown):
{
  "analyses": [
    { "budgetId": number, "status": "good"|"caution"|"concerning", "message": "string" }
  ]
}`;

    try {
        return await generateJson(prompt);
    } catch (error) {
        console.error('Gemini API error (analyze budgets):', error);
        throw new Error('Gagal menganalisis anggaran.');
    }
};

export default {
    generateMonthlyInsight,
    generateBudgetAlert,
    generateSavingsTips,
    analyzeTransactionList,
    analyzeBudgetList,
};
