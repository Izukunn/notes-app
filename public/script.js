const API_URL = 'http://localhost:3000/notes';

document.addEventListener('DOMContentLoaded', loadNotes);

const form = document.getElementById('noteForm');
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const judul = document.getElementById('judul').value;
    const isi = document.getElementById('isi').value;
    await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul, isi })
    });
    form.reset();
    loadNotes();
});

async function loadNotes() {
    const res = await fetch(API_URL);
    const notes = await res.json();
    const container = document.getElementById('notesList');
    container.innerHTML = '';
    notes.forEach(note => {
        const div = document.createElement('div');
        div.className = 'note';
        div.innerHTML = `
            <h3>${note.judul}</h3>
            <p>${note.isi}</p>
            <small>${new Date(note.tanggal_dibuat).toLocaleString()}</small>
            <button onclick="editNote(${note.id})">Edit</button>
            <button onclick="deleteNote(${note.id})">Hapus</button>
        `;
        container.appendChild(div);
    });
}

async function deleteNote(id) {
    if (confirm('Yakin ingin menghapus?')) {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        loadNotes();
    }
}

async function editNote(id) {
    const judulBaru = prompt('Judul baru:');
    const isiBaru = prompt('Isi baru:');
    if (judulBaru && isiBaru) {
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ judul: judulBaru, isi: isiBaru })
        });
        loadNotes();
    }
}