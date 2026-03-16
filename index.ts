// index.ts
import type { BunFile } from "bun";

// Konfigurasi file penyimpanan
const FILE_NAME = "notes.txt";

// --- FUNGSI CREATE (Tambah Catatan) ---
async function addNote(content: string) {
    const file = Bun.file(FILE_NAME);
    // Cek jika file ada, ambil isinya. Jika tidak, string kosong.
    const existing = (await file.exists()) ? await file.text() : "";
    
    const timestamp = new Date().toLocaleString("id-ID"); // Format waktu Indonesia
    // Format: [Waktu] Isi Catatan
    const note = `[${timestamp}] ${content}\n`;
    
    await Bun.write(FILE_NAME, existing + note);
    console.log("✔ Catatan berhasil ditambahkan");
}

// --- FUNGSI READ (Lihat Catatan) ---
async function readNotes() {
    const file = Bun.file(FILE_NAME);
    
    if (!await file.exists()) {
        console.log("ℹ Belum ada catatan.");
        return;
    }

    const content = await file.text();
    // Memecah konten menjadi array per baris dan menghapus baris kosong
    const lines = content.trim().split("\n").filter(Boolean);

    if (lines.length === 0) {
        console.log("ℹ Catatan kosong.");
        return;
    }

    console.log("\n--- DAFTAR CATATAN ---");
    lines.forEach((line, index) => {
        // Menampilkan nomor urut (index + 1)
        console.log(`${index + 1}. ${line}`);
    });
}

// --- FUNGSI DELETE (Hapus Catatan) ---
async function deleteNote(number: number) {
    const file = Bun.file(FILE_NAME);
    
    if (!await file.exists()) {
        console.log("❌ Tidak ada file catatan.");
        return;
    }

    const content = await file.text();
    const lines = content.trim().split("\n").filter(Boolean);

    // Validasi nomor catatan
    if (number < 1 || number > lines.length) {
        console.log("❌ Nomor catatan tidak valid.");
        return;
    }

    // Menghapus elemen array (splice mengubah array asli)
    // number - 1 karena array dimulai dari 0
    const removed = lines.splice(number - 1, 1);

    // Menulis ulang file dengan data yang tersisa
    // Tambahkan \n di akhir agar format tetap rapi
    await Bun.write(FILE_NAME, lines.join("\n") + "\n");
    
    console.log(`🗑 Catatan dihapus: ${removed}`);
}

// --- FUNGSI UPDATE (Edit Catatan) ---
async function updateNote(number: number, newContent: string) {
    const file = Bun.file(FILE_NAME);

    if (!await file.exists()) {
        console.log("❌ Tidak ada file catatan.");
        return;
    }

    const content = await file.text();
    const lines = content.trim().split("\n").filter(Boolean);

    if (number < 1 || number > lines.length) {
        console.log("❌ Nomor catatan tidak valid.");
        return;
    }

    const timestamp = new Date().toLocaleString("id-ID");
    // Update baris tertentu dengan timestamp baru dan konten baru
    lines[number - 1] = `[${timestamp}] ${newContent}`;

    await Bun.write(FILE_NAME, lines.join("\n") + "\n");
    console.log("✎ Catatan berhasil diperbarui");
}

// --- LOGIKA CLI (Routing Perintah) ---
async function main() {
    // Bun.argv[2] = perintah (list, delete, update, atau isi catatan langsung)
    const command = Bun.argv[2];
    const value = Bun.argv[3];
    const extra = Bun.argv[4];

    if (!command) {
        // Tampilan Bantuan (Help)
        console.log("\n=== DAILY NOTES CLI ===");
        console.log("Perintah:");
        console.log('  Tambah : bun run index.ts "Isi catatan anda"');
        console.log('  Lihat  : bun run index.ts list');
        console.log('  Hapus  : bun run index.ts delete [nomor]');
        console.log('  Edit   : bun run index.ts update [nomor] "Isi baru"');
        return;
    }

    if (command === "list" || command === "view") {
        await readNotes();
    } 
    else if (command === "delete") {
        if (!value) {
            console.log("⚠ Contoh: bun run index.ts delete 1");
        } else {
            const num = parseInt(value);
            if (isNaN(num)) {
                console.log("❌ Nomor harus berupa angka.");
            } else {
                await deleteNote(num);
                await readNotes(); // Tampilkan list setelah hapus
            }
        }
    } 
    else if (command === "update") {
        if (!value || !extra) {
            console.log('⚠ Contoh: bun run index.ts update 2 "Isi catatan baru"');
        } else {
            const num = parseInt(value);
            if (isNaN(num)) {
                console.log("❌ Nomor harus berupa angka.");
            } else {
                await updateNote(num, extra);
                await readNotes(); // Tampilkan list setelah update
            }
        }
    } 
    else {
        // Jika argumen pertama bukan keyword di atas, anggap sebagai "Tambah Catatan"
        await addNote(command);
        await readNotes();
    }
}

main();