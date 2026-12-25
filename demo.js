document.addEventListener('submit',function(e){var f=e.target,m=f.querySelector('[name=email]');if(f.id==='form'||f.querySelector('[name=resi]'))return;e.preventDefault();e.stopImmediatePropagation();
if(m&&f.querySelector('[type=password]')){var r=m.value.split('@')[0],p=f.querySelector('[type=password]').value;
if(p!==r+'123'||!/^(admin|pemilik|kurir)$/.test(r)){alert('Email atau password salah');return}
location.href=r==='kurir'?'kurir/tugas.html':r+'/dashboard.html';return}
alert('Versi demo: penyimpanan untuk formulir ini belum aktif.')},true);