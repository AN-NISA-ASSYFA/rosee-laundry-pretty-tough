(function(){
if(!window.RL)return;
var load=RL.load,save=RL.save,path=location.pathname;
var rp=function(n){return 'Rp'+Math.round(n||0).toLocaleString('id-ID')};
var el=function(t){var d=document.createElement('div');d.textContent=t==null?'':t;return d.innerHTML};
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var num=function(t){return parseFloat(String(t).replace(/[^\d,-]/g,'').replace(',','.'))||0};
var ST={menunggu:['Menunggu timbangan','b-kuning'],proses:['Diproses','b-biru'],selesai:['Selesai','b-hijau']};
var badge=function(c,t){return '<span class="badge '+c+'">'+t+'</span>'};
var lunas=function(p){return p.bayar?badge('b-hijau','Lunas'):badge('b-kuning','Belum')};
var sum=function(a){return a.reduce(function(s,p){return s+(p.total||0)},0)};

/* antrean: status & kurir, tersimpan saat tombol Simpan ditekan */
if(/admin\/antrean/.test(path)){
 var t=$('table.tabel');
 var gaya='width:auto;min-width:130px;padding:5px 8px;font-size:.78rem;border-radius:8px;margin:6px 6px 0 0';
 var pilih=function(jenis,i,nilai,opsi){return '<select data-pilih="'+jenis+'" style="'+gaya+'" aria-label="Pilih '+jenis+'">'+opsi.map(function(o){return '<option value="'+o[0]+'"'+(o[0]===nilai?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select><button type="button" class="btn-mini" data-simpan="'+jenis+'" data-n="'+i+'">Simpan</button>'};
 var pasang=function(){var d=load();$$('tr',t).slice(1).forEach(function(tr,i){var p=d[i];if(!p||$('select',tr))return;
  tr.cells[4].insertAdjacentHTML('beforeend','<br>'+pilih('status',i,p.status,[['menunggu','Pesanan diterima'],['proses','Diproses'],['selesai','Selesai']]));
  tr.cells[5].insertAdjacentHTML('beforeend','<br>'+pilih('bayar',i,p.bayar?'ya':'tidak',[['tidak','Belum lunas'],['ya','Lunas']]));
  if(p.antar&&p.antar!=='ambil_sendiri')tr.cells[1].insertAdjacentHTML('beforeend','<br><span class="muted small">Antar-jemput</span><br>'+pilih('kurir',i,p.kurir||'',[['','Pilih kurir'],['Kurir Rosée','Kurir Rosée']]))})};
 t.addEventListener('click',function(e){var x=e.target.closest('[data-simpan]');if(!x)return;var d=load(),p=d[x.getAttribute('data-n')],j=x.getAttribute('data-simpan'),v=x.previousElementSibling.value;
  if(j==='kurir'){if(!v){alert('Pilih kurir dulu.');return}p.kurir=v}
  else if(j==='bayar'){if(v==='ya'&&!p.total){alert('Tagihan belum diisi.');return}p.bayar=v==='ya'}
  else{if(v!=='menunggu'&&!p.total){var n=num((prompt('Total tagihan (Rp) setelah ditimbang:')||'').replace(/\./g,''));if(!n)return;p.total=n}p.status=v}
  save(d);alert('Tersimpan.');location.reload()});
 new MutationObserver(pasang).observe(t,{childList:true,subtree:true});pasang();
}

/* kasir */
var k=$('#formKasir');
if(k)window.addEventListener('submit',function(e){
 if(e.target!==k)return;e.preventDefault();e.stopImmediatePropagation();
 var lay=$$('#daftarBaris>*').map(function(b){var s=$('[data-f=layanan]',b);return s.value?s.options[s.selectedIndex].text.split(' - ')[0]+' x '+$('[data-f=qty]',b).value:''}).filter(Boolean).join(', ');
 var nama=k.nama.value.trim(),total=num($('#total').textContent),antar=k.jenis_antar.value;
 if(!nama||!k.wa.value.trim()||!lay||!total){alert('Lengkapi nama, WA, layanan, dan jumlahnya.');return}
 var d=load(),nota='RL-261225-'+String(d.length+1).padStart(3,'0');
 d.push({nota:nota,nama:nama,wa:k.wa.value,layanan:lay,status:'proses',total:total,bayar:k.bayar.value!=='nanti',metode:k.bayar.value,antar:antar,alamat:k.alamat.value});
 save(d);alert('Nota '+nota+' tersimpan. Total '+rp(total));location.href='antrean.html';
},true);

/* dashboard */
if(/dashboard/.test(path)){
 var d=load(),s=$$('.stat strong'),isi=[rp(sum(d)),d.length,d.filter(function(p){return p.status!=='selesai'}).length,d.filter(function(p){return p.antar&&p.antar!=='ambil_sendiri'&&!p.diantar}).length];
 s.forEach(function(x,i){if(i<isi.length)x.textContent=isi[i]});
 var h=$('.kolom.hari-ini .nilai');if(h)h.textContent=Math.round(sum(d)/1000)+'rb';
 var tb=$('table.tabel');if(tb)tb.innerHTML=tb.rows[0].outerHTML+d.slice(-6).reverse().map(function(p){return '<tr><td>'+el(p.nota)+'</td><td>'+el(p.nama)+'</td><td>'+el(p.layanan)+'</td><td>'+(p.total?rp(p.total):'-')+'</td><td>'+badge(ST[p.status][1],ST[p.status][0])+'</td><td>'+lunas(p)+'</td></tr>'}).join('');
}

/* laporan */
if(/laporan/.test(path)&&!/kurir/.test(path)&&$('.lp-kartu')){
 var o=load().filter(function(p){return p.total}),c=$$('.lp-kartu strong'),paid=o.filter(function(p){return p.bayar});
 [sum(o),null,sum(paid),sum(o)-sum(paid)].forEach(function(v,i){if(v!==null&&c[i])c[i].textContent=rp(v)});
 var n=$('.lp-kartu small');if(n)n.textContent=o.length+' pesanan';
 var g={};o.forEach(function(p){var x=g[p.layanan]=g[p.layanan]||[0,0];x[0]++;x[1]+=p.total});
 var lt=$('table.lp-t');if(lt)lt.innerHTML='<tr><th>Layanan</th><th>Nota</th><th>Omzet</th></tr>'+Object.keys(g).map(function(x){return '<tr><td>'+el(x)+'</td><td>'+g[x][0]+'</td><td>'+rp(g[x][1])+'</td></tr>'}).join('');
}

/* kurir: hanya pesanan yang sudah ditugaskan admin */
if(/kurir\/tugas/.test(path)){
 var m=$('main'),head=$('.page-head',m).outerHTML;
 var kartu=function(x,aksi,label){var p=x.p;return '<article class="aj-kartu '+(aksi==='antar'?'merah':'kuning')+'"><div class="aj-kepala"><div><h3>'+el(p.nama)+'</h3><small>'+el(p.nota)+'</small></div></div><dl class="aj-info"><dt>Alamat</dt><dd>'+el(p.alamat)+'</dd><dt>Cucian</dt><dd>'+el(p.layanan)+'</dd><dt>Tagihan</dt><dd>'+(p.total?rp(p.total):'Belum ditimbang')+' '+lunas(p)+'</dd></dl><button type="button" class="btn btn-besar" data-aksi="'+aksi+'" data-n="'+x.i+'">'+label+'</button></article>'};
 var gambar=function(){var a=load().map(function(p,i){return{p:p,i:i}}).filter(function(x){return x.p.kurir&&!x.p.diantar});
  var j=a.filter(function(x){return x.p.status==='menunggu'&&!x.p.dijemput}),k=a.filter(function(x){return x.p.status==='selesai'});
  m.innerHTML=head+'<h2 class="aj-judul">Perlu dijemput ('+j.length+')</h2><div class="aj-grid">'+j.map(function(x){return kartu(x,'jemput','Sudah dijemput')}).join('')+'</div><h2 class="aj-judul">Siap diantar ('+k.length+')</h2><div class="aj-grid">'+k.map(function(x){return kartu(x,'antar','Selesai diantar')}).join('')+'</div>'};
 m.addEventListener('click',function(e){var b=e.target.closest('[data-aksi]');if(!b)return;var d=load(),p=d[b.getAttribute('data-n')];
  if(b.getAttribute('data-aksi')==='jemput'){if(!confirm('Cucian sudah dijemput?'))return;p.dijemput=true}
  else{if(!confirm(p.bayar?'Cucian sudah sampai?':'Cucian sudah sampai dan uang '+rp(p.total)+' sudah diterima?'))return;if(!p.bayar)p.tunaiKurir=p.total;p.diantar=true;p.bayar=true}
  save(d);gambar()});
 gambar();
}

/* stok */
var fm=$('#formMasuk');
if(fm){
 var K='rosee_stok',S={};try{S=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
 var rows={};$$('form.sk-pakai').forEach(function(f){var tr=f.closest('tr');rows[f.bahan_id.value]={tr:tr,masuk:num(tr.cells[4].textContent),sisa:num(tr.cells[6].textContent),unit:tr.cells[6].textContent.replace(/[\d.,\s-]/g,'')}});
 var tulis=function(id){var r=rows[id],x=S[id];if(!r||!x)return;var f=function(v){return v.toLocaleString('id-ID')+' '+r.unit};r.tr.cells[4].textContent=f(r.masuk+x.m);r.tr.cells[6].textContent=f(r.sisa+x.m-x.p)};
 Object.keys(S).forEach(tulis);
 window.addEventListener('submit',function(e){var f=e.target,pakai=f.classList.contains('sk-pakai');if(f!==fm&&!pakai)return;e.preventDefault();e.stopImmediatePropagation();
  var id=f.bahan_id.value,r=rows[id],inp=pakai?$('input:not([type=hidden])',f):f.jumlah,v=parseFloat(String(inp.value).replace(',','.'));
  if(!r||!(v>0)){alert('Pilih bahan dan isi jumlah yang benar.');return}
  if(!pakai&&f.satuan.value!=='dasar'){var z=$('.sk-sub',r.tr),q=z&&z.textContent.match(/=\s*([\d.,]+)/);if(q)v*=num(q[1])}
  var x=S[id]=S[id]||{m:0,p:0};x[pakai?'p':'m']+=v;try{localStorage.setItem(K,JSON.stringify(S))}catch(err){}tulis(id);inp.value=''},true);
}

/* pemilik: akun & layanan */
if(/pemilik\/(akun|layanan)/.test(path)){
 var tab=$('table'),KT='rosee_tabel_'+(/akun/.test(path)?'akun':'layanan');
 try{var lama=localStorage.getItem(KT);if(lama)tab.innerHTML=lama}catch(e){}
 var simpan=function(){$$('input',tab).forEach(function(i){if(i.name!=='password')i.setAttribute('value',i.value)});try{localStorage.setItem(KT,tab.innerHTML)}catch(e){alert('Tidak bisa disimpan di browser ini.')}};
 window.addEventListener('submit',function(e){var f=e.target,a=f.querySelector('[name=aksi]');if(!a)return;e.preventDefault();e.stopImmediatePropagation();
  var tr=f.closest('tr'),v=function(n){var x=f.querySelector('[name='+n+']');return x?x.value.trim():''};
  if(a.value==='toggle'){var b=$$('.badge',tr).pop(),on=b.textContent.trim()==='Aktif';b.textContent=on?'Nonaktif':'Aktif';b.className='badge '+(on?'b-kuning':'b-hijau');$('button',f).textContent=on?'Aktifkan':'Nonaktifkan'}
  else if(a.value==='reset'){alert('Ganti password belum aktif di versi HTML.');return}
  else if(a.value==='tambah'){var akun=/akun/.test(path);if(!v('nama')||!(akun?v('email'):v('harga'))){alert('Lengkapi datanya.');return}
   (tab.tBodies[0]||tab).insertAdjacentHTML('beforeend','<tr><td><strong>'+el(v('nama'))+'</strong></td><td>'+el(akun?v('email'):rp(num(v('harga'))))+'</td><td>'+el(akun?v('role'):v('jam'))+'</td><td>'+badge('b-hijau','Aktif')+'</td><td></td></tr>');f.reset()}
  simpan();if(a.value==='simpan')alert('Perubahan disimpan.')},true);
}

/* pemilik: uang laundry di kurir */
if(/pemilik\/pengaturan/.test(path)){
 var u=$('.aj-besar'),pegang=load().reduce(function(s,p){return s+(p.tunaiKurir||0)},0);
 if(u){u.textContent=rp(pegang);var l=$('.aj-lencana');if(l&&pegang)l.textContent='Belum disetor'}
}

/* unduh laporan (CSV, bisa dibuka di Excel) */
document.addEventListener('click',function(e){var a=e.target.closest('a[href*="export"]');if(!a)return;e.preventDefault();
 var q=function(v){v=String(v==null?'':v);if(/^[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 var csv=['Nota;Nama;Layanan;Total;Status;Lunas'].concat(load().map(function(p){return[p.nota,p.nama,p.layanan,p.total,p.status,p.bayar?'Ya':'Belum'].map(q).join(';')})).join('\r\n');
 var l=document.createElement('a');l.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));l.download='laporan-rosee.csv';l.click()});
})();
