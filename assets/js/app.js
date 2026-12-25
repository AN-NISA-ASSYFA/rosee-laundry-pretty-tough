/* Menu samping di layar kecil + kotak konfirmasi sendiri (bukan "localhost says") */
(function () {
    document.querySelectorAll('[data-menu]').forEach(function (el) {
        el.addEventListener('click', function () {
            document.body.classList.toggle('menu-buka');
        });
    });

    var gaya = document.createElement('style');
    gaya.textContent =
        '.kf-latar{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,27,72,.45)}' +
        '.kf-kartu{width:100%;max-width:400px;padding:26px;border-radius:20px;background:#fff;box-shadow:0 24px 60px rgba(0,27,72,.3);text-align:center;animation:kf-naik .18s ease}' +
        '.kf-ikon{display:grid;place-items:center;width:52px;height:52px;margin:0 auto 14px;border-radius:50%;background:#fff1ef;color:#b42318;font-size:1.6rem;font-weight:700}' +
        '.kf-kartu h3{margin:0 0 6px;font-size:1.1rem;color:#001B48}' +
        '.kf-kartu p{margin:0 0 20px;color:#5b6b7f;line-height:1.5}' +
        '.kf-aksi{display:flex;gap:10px}' +
        '.kf-aksi button{flex:1;padding:11px 14px;border:1px solid #dce7ee;border-radius:12px;background:#fff;color:#02457A;font:inherit;font-weight:600;cursor:pointer}' +
        '.kf-aksi button.ya{border-color:#02457A;background:#02457A;color:#fff}' +
        '.kf-aksi button.ya.bahaya{border-color:#c9362d;background:#c9362d}' +
        '@keyframes kf-naik{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}';
    document.head.appendChild(gaya);

    function konfirmasi(pesan, teksYa, bahaya, lanjut) {
        var latar = document.createElement('div');
        latar.className = 'kf-latar';
        latar.setAttribute('role', 'dialog');
        latar.setAttribute('aria-modal', 'true');

        var kartu = document.createElement('div');
        kartu.className = 'kf-kartu';

        var ikon = document.createElement('div');
        ikon.className = 'kf-ikon';
        ikon.textContent = '?';
        var judul = document.createElement('h3');
        judul.textContent = 'Anda yakin?';
        var isi = document.createElement('p');
        isi.textContent = pesan;

        var aksi = document.createElement('div');
        aksi.className = 'kf-aksi';
        var batal = document.createElement('button');
        batal.type = 'button';
        batal.textContent = 'Batal';
        var ya = document.createElement('button');
        ya.type = 'button';
        ya.className = 'ya' + (bahaya ? ' bahaya' : '');
        ya.textContent = teksYa || 'Ya, lanjutkan';

        aksi.appendChild(batal);
        aksi.appendChild(ya);
        [ikon, judul, isi, aksi].forEach(function (el) { kartu.appendChild(el); });
        latar.appendChild(kartu);
        document.body.appendChild(latar);
        batal.focus();

        function tutup() {
            document.removeEventListener('keydown', tombol);
            latar.remove();
        }
        function tombol(e) {
            if (e.key === 'Escape') { tutup(); }
        }
        document.addEventListener('keydown', tombol);
        batal.addEventListener('click', tutup);
        latar.addEventListener('click', function (e) { if (e.target === latar) { tutup(); } });
        ya.addEventListener('click', function () { tutup(); lanjut(); });
    }

    document.addEventListener('submit', function (e) {
        var f = e.target;
        if (!f.matches || !f.matches('form[data-konfirmasi]') || f.dataset.sudah === '1') { return; }
        e.preventDefault();
        var pengirim = e.submitter || null;
        var teksYa = f.dataset.konfirmasiTombol || 'Ya, lanjutkan';
        var bahaya = /hapus|batal/i.test(teksYa + ' ' + f.dataset.konfirmasi);
        konfirmasi(f.dataset.konfirmasi, teksYa, bahaya, function () {
            f.dataset.sudah = '1';
            if (f.requestSubmit) { f.requestSubmit(pengirim); } else { f.submit(); }
        });
    }, true);
})();
