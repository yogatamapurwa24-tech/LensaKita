# LensaKita – Visual Photo Gallery

Platform galeri fotografi modern yang responsif, minimalis, dan elegan dengan tata letak **Pinterest Masonry Grid**, **Lightbox HD**, pencarian & penyaringan kategori real-time, serta penyimpanan **Favorites** berbasis `localStorage`.

## Struktur Folder Proyek

```text
LensaKita-Visual-Photo-Gallery/
├── index.html              # Struktur utama halaman HTML5 semantik
├── css/
│   ├── variables.css       # Design system tokens (warna, tipografi, shadow, radius)
│   ├── style.css           # Styling komponen utama (Navbar, Hero, Masonry, Lightbox, Footer)
│   └── responsive.css      # Tata letak adaptif untuk Desktop, Laptop, Tablet, dan Mobile
├── js/
│   ├── data.js             # Kurasi 10 kategori dan 48 foto fotografi asli beresolusi tinggi
│   ├── storage.js          # Manajemen LocalStorage untuk Favorites dan sesi Login/Profile
│   ├── lightbox.js         # Komponen Lightbox (pratinjau besar, navigasi Prev/Next, download)
│   └── app.js              # Controller utama (rendering Masonry, live search, filter, sort)
├── assets/
│   └── favicon.svg         # Ikon vektor brand LensaKita
└── README.md               # Dokumentasi proyek dan panduan menjalankan website
```

## Cara Menjalankan Website

1. **Ekstrak file ZIP** `LensaKita-Visual-Photo-Gallery.zip` ke folder pilihan Anda.
2. **Cara Langsung (Tanpa Instalasi):**
   - Buka folder hasil ekstrak, lalu klik dua kali pada file `index.html` untuk membukanya langsung di browser (Chrome, Edge, Safari, atau Firefox).
3. **Cara Menggunakan Local Web Server (Direkomendasikan untuk Pengembangan):**
   - **Menggunakan VS Code Live Server:** Buka folder proyek di VS Code, klik kanan `index.html`, lalu pilih **Open with Live Server**.
   - **Menggunakan Python:** Jalankan perintah `python -m http.server 8080` di dalam folder proyek, lalu buka `http://localhost:8080`.
