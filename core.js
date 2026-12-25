(function(){
var K='rosee_pesanan',ADMIN='6285923710030';
var seed=['Budi Contoh|menunggu|0','Sari Demo|proses|21000','Rina Contoh|proses|28000','Dodi Demo|selesai|35000'].map(function(s,i){var a=s.split('|');return{nota:'RL-261225-00'+(i+1),nama:a[0],wa:'628000000000'+(i+1),layanan:'Cuci Komplit Reguler',status:a[1],total:+a[2],bayar:a[1]==='selesai'}});
function load(){try{return JSON.parse(localStorage.getItem(K))||seed}catch(e){return seed}}
function save(d){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){alert('Data tidak bisa disimpan di browser ini.')}}
function el(t){var d=document.createElement('div');d.textContent=t==null?'':t;return d.innerHTML}
function rp(n){return 'Rp'+n.toLocaleString('id-ID')}
var LBL={menunggu:['Menunggu timbangan','b-kuning'],proses:['Diproses','b-biru'],selesai:['Selesai','b-hijau']};
function wa(no,t){window.open('https://wa.me/'+no.replace(/\D/g,'').replace(/^0/,'62')+'?text='+encodeURIComponent(t),'_blank')}
window.RL={load:load,save:save};
/* pesan */
window.addEventListener('submit',function(e){
 var f=e.target;if(f.id!=='form')return;
 if(e.defaultPrevented)return;e.preventDefault();
 var nama=f.nama.value.trim(),no=f.wa.value.trim(),k=[];try{k=JSON.parse(f.keranjang.value)}catch(x){}
 var jenis=f.querySelector('[name=jenis_antar]:checked');
 if(!nama||no.replace(/\D/g,'').length<9||!f.alamat.value.trim()||!k.length){alert('Lengkapi nama, nomor WA, alamat, dan masukkan minimal satu layanan ke keranjang.');return}
 var lay=[].map.call(document.querySelectorAll('.keranjang li'),function(li){var c=li.cloneNode(true);c.querySelectorAll('button').forEach(function(b){b.remove()});return c.textContent.replace(/\s+/g,' ').trim()}).join(', ');
 var d=load(),nota='RL-261225-'+String(d.length+1).padStart(3,'0');
 d.push({nota:nota,nama:nama,wa:no,layanan:lay,status:'menunggu',total:0,bayar:false,antar:jenis?jenis.value:'',alamat:f.alamat.value});save(d);
 alert('Pesanan tersimpan. Nomor resi kamu: '+nota);
 wa(ADMIN,'Halo Rosée Laundry, pesanan baru '+nota+'\nNama: '+nama+'\nWA: '+no+'\nAlamat: '+f.alamat.value+'\nLayanan: '+lay+(jenis?'\nAntar: '+jenis.value:'')+'\nCatatan: '+f.catatan.value);
});
/* antrean */
var tabel=document.querySelector('table.tabel');
if(tabel&&/antrean\.html/.test(location.pathname)){
 var head=tabel.rows[0].outerHTML;
 var draw=function(){tabel.innerHTML=head+load().map(function(p,i){var s=LBL[p.status];
  var aksi=p.status==='menunggu'?'<button type="button" class="btn btn-kecil" data-i="'+i+'" data-a="proses">Proses</button>':p.status==='proses'?'<button type="button" class="btn btn-kecil" data-i="'+i+'" data-a="selesai">Selesai</button>':'<button type="button" class="btn btn-kecil" data-i="'+i+'" data-a="wa">Kirim WA</button>';
  return '<tr><td><strong>'+el(p.nota)+'</strong></td><td>'+el(p.nama)+'</td><td>'+el(p.layanan)+'</td><td class="angka">'+(p.total?rp(p.total):'-')+'</td><td><span class="badge '+s[1]+'">'+s[0]+'</span></td><td><span class="badge '+(p.bayar?'b-hijau">Lunas':'b-kuning">Belum')+'</span></td><td class="aksi">'+aksi+'</td></tr>'}).join('')};
 tabel.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b)return;var d=load(),p=d[b.dataset.i],a=b.dataset.a;
  if(a==='proses'){var t=prompt('Total tagihan (Rp) setelah ditimbang:');if(t===null)return;t=+t.replace(/\D/g,'');if(!t){alert('Isi total tagihan.');return}p.total=t;p.status='proses'}
  else{if(a==='selesai')p.status='selesai';wa(p.wa,'Halo '+p.nama+', cucian '+p.nota+' sudah selesai. Total '+rp(p.total)+'.')}
  save(d);draw()});
 draw();
}
/* lacak */
var r=document.querySelector('input[name=resi]'),main=document.querySelector('main.lacak');
if(main&&r){
 var cari=function(v){var old=main.querySelector('.hasil');if(old)old.remove();if(!v)return;
  var p=load().filter(function(x){return x.nota===v.trim().toUpperCase()})[0],h=document.createElement('div');h.className='hasil';
  h.innerHTML=p?'<section class="kartu-lacak"><div class="lacak-atas"><div><span class="muted small">Nomor Resi</span><br><strong class="resi">'+el(p.nota)+'</strong></div><div class="kanan-teks"><span class="muted small">Status</span><br><span class="badge '+LBL[p.status][1]+'">'+LBL[p.status][0]+'</span></div></div><div class="bar-layanan">Layanan: <strong>'+el(p.layanan)+'</strong></div></section>':'<div class="alert" role="alert">Nomor resi tidak ditemukan.</div>';
  main.appendChild(h)};
 r.form.addEventListener('submit',function(e){e.preventDefault();cari(r.value)});
 var q=new URLSearchParams(location.search).get('resi');if(q){r.value=q;cari(q)}
}
})();
