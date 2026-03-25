const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Koneksi ke database lokal
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',          // sesuaikan
    password: '',          // sesuaikan
    database: 'notes_db'
});

// GET semua catatan
app.get('/notes', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM notes ORDER BY tanggal_dibuat DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST tambah catatan
app.post('/notes', async (req, res) => {
    const { judul, isi } = req.body;
    if (!judul || !isi) {
        return res.status(400).json({ error: 'Judul dan isi wajib diisi' });
    }
    try {
        const [result] = await db.query(
            'INSERT INTO notes (judul, isi) VALUES (?, ?)',
            [judul, isi]
        );
        const [newNote] = await db.query('SELECT * FROM notes WHERE id = ?', [result.insertId]);
        res.status(201).json(newNote[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT edit catatan
app.put('/notes/:id', async (req, res) => {
    const { judul, isi } = req.body;
    const { id } = req.params;
    if (!judul || !isi) {
        return res.status(400).json({ error: 'Judul dan isi wajib diisi' });
    }
    try {
        await db.query('UPDATE notes SET judul = ?, isi = ? WHERE id = ?', [judul, isi, id]);
        const [updated] = await db.query('SELECT * FROM notes WHERE id = ?', [id]);
        if (updated.length === 0) {
            return res.status(404).json({ error: 'Catatan tidak ditemukan' });
        }
        res.json(updated[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE hapus catatan
app.delete('/notes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM notes WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Catatan tidak ditemukan' });
        }
        res.json({ message: 'Catatan berhasil dihapus' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});

app.use(express.static('public'));