(function () {
  'use strict';

  var DATA = null;
  var app = document.getElementById('app');

  var TYPE_LABEL = {
    pg: 'PG',
    pg_kompleks: 'PG Kompleks',
    pg_kompleks_pernyataan: 'Benar/Salah',
    isian: 'Isian',
    uraian: 'Uraian'
  };
  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderText(html) {
    var s = String(html || '');
    s = s.replace(/\[IMG:([^\]]+)\]/g, function (m, name) {
      return '<span class="imgref">🖼 ' + esc(name.trim()) + '</span>';
    });
    return s;
  }

  function plain(s) {
    return String(s || '').replace(/\[IMG:[^\]]+\]/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function getMapel(slug) {
    if (!DATA) return null;
    for (var i = 0; i < DATA.mapel.length; i++) {
      if (DATA.mapel[i].slug === slug) return DATA.mapel[i];
    }
    return null;
  }

  function totalSoal() {
    return DATA.mapel.reduce(function (a, m) { return a + m.jumlah; }, 0);
  }
  function totalTopik() {
    var set = {};
    DATA.mapel.forEach(function (m) { m.topik.forEach(function (t) { set[t] = true; }); });
    return Object.keys(set).length;
  }

  /* ---------- Halaman: Beranda (front matter) ---------- */
  function viewHome() {
    var mapelAktif = DATA.mapel.filter(function (m) { return m.aktif; });
    var html = '';
    html += '<section class="cover">' +
      '<div class="kicker">Bank Soal · Edisi Digital</div>' +
      '<h1>' + esc(DATA.judul) + '</h1>' +
      '<p class="sub">Kumpulan soal, kunci jawaban, dan pembahasan per topik</p>' +
      '<div class="rule"></div>' +
      '<div class="meta">Versi ' + esc(DATA.versi) + ' · ' + esc(new Date().getFullYear()) + '</div>' +
      '</section>';

    html += '<div class="stats">' +
      stat(mapelAktif.length, 'Mapel aktif') +
      stat(DATA.mapel.length, 'Total mapel & latihan') +
      stat(totalSoal(), 'Butir soal') +
      stat(totalTopik(), 'Topik') +
      '</div>';

    html += '<section class="front">' +
      '<h2 class="section">Kata Pengantar</h2>' +
      '<p>Aplikasi ini memuat bank soal CBT Karetu. Setiap butir soal disusun dengan topik, kunci jawaban, dan ruang pembahasan.</p>' +
      '<p>Soal dapat dibaca per mapel, atau digabung dari beberapa mapel menjadi satu kumpulan soal utuh melalui menu <a href="#/gabung">Gabung Mapel</a>.</p>' +
      '<h2 class="section">Cara Membaca</h2>' +
      '<p><span class="badge">PG</span> pilihan ganda satu jawaban. <span class="badge">PG Kompleks</span> pilih semua jawaban benar. ' +
      '<span class="badge">Benar/Salah</span> tentukan benar atau salah tiap pernyataan. <span class="badge">Isian</span> dan <span class="badge">Uraian</span> memakai kunci jawaban.</p>' +
      '<p>Opsi bertanda <b>✓ Kunci</b> dengan latar hijau adalah jawaban yang benar. Kotak kuning berisi pembahasan.</p>' +
      '</section>';

    html += '<h2 class="section">Daftar Isi</h2><div class="toc">';
    DATA.mapel.forEach(function (m) {
      html += '<a class="toc-item" href="#/mapel/' + esc(m.slug) + '">' +
        '<b>' + esc(m.nama) + '</b>' +
        '<small>' + m.jumlah + ' soal · ' + m.topik.length + ' topik</small>' +
        '<div style="margin-top:6px">' +
        (m.aktif ? '<span class="badge">Aktif</span>' : '') +
        '<span class="badge gray">' + esc(m.kategori) + '</span>' +
        '</div></a>';
    });
    html += '</div>';
    app.innerHTML = html;
  }

  function stat(n, label) {
    return '<div class="stat"><b>' + n + '</b><span>' + esc(label) + '</span></div>';
  }

  /* ---------- Halaman: Daftar isi lengkap ---------- */
  function viewDaftar() {
    var html = '<div class="pagehead"><a class="back" href="#/">← Beranda</a><h1>Daftar Isi</h1>' +
      '<div class="empty-note">' + DATA.mapel.length + ' mapel/latihan · ' + totalSoal() + ' butir soal</div></div>';
    html += '<div class="toc">';
    DATA.mapel.forEach(function (m) {
      var topikPreview = m.topik.slice(0, 3).map(function (t) { return esc(t); }).join(', ');
      if (m.topik.length > 3) topikPreview += ', …';
      html += '<a class="toc-item" href="#/mapel/' + esc(m.slug) + '">' +
        '<b>' + esc(m.nama) + '</b>' +
        '<small>' + m.jumlah + ' soal · ' + m.topik.length + ' topik</small>' +
        '<div style="margin-top:6px">' +
        '<span class="badge gray">' + esc(m.kategori) + '</span>' +
        (m.aktif ? '<span class="badge">Aktif</span>' : '<span class="badge gray">Nonaktif</span>') +
        '</div>' +
        '<small style="display:block;margin-top:5px">' + topikPreview + '</small>' +
        '</a>';
    });
    html += '</div>';
    app.innerHTML = html;
  }

  /* ---------- Kartu soal ---------- */
  function renderSoal(q, nomor) {
    var html = '<article class="soal" data-topik="' + esc(q.topik || 'Tanpa Topik') + '" data-text="' + esc(plain(q.q).toLowerCase()) + '">';
    html += '<div class="soal-head"><span class="soal-no">No. ' + esc(nomor) + '</span>' +
      '<span class="badge gold">' + esc(TYPE_LABEL[q.tipe] || q.tipe) + '</span>' +
      '<span class="badge">' + esc(q.topik || 'Tanpa Topik') + '</span></div>';
    html += '<div class="qtext">' + renderText(q.q) + '</div>';

    if (q.opsi && q.opsi.length) {
      html += '<ul class="opts">';
      q.opsi.forEach(function (o, i) {
        html += '<li class="' + (o.benar ? 'benar' : '') + '">' +
          '<span class="letter">' + LETTERS[i] + '.</span>' +
          '<span>' + renderText(o.teks) + (o.benar ? '<span class="tandai">✓ Kunci</span>' : '') + '</span></li>';
      });
      html += '</ul>';
    }

    if (q.pernyataan && q.pernyataan.length) {
      html += '<ul class="opts">';
      q.pernyataan.forEach(function (p, i) {
        html += '<li class="' + (p.benar ? 'benar' : '') + '">' +
          '<span class="letter">' + (i + 1) + '.</span>' +
          '<span>' + renderText(p.teks) +
          '<span class="tandai' + (p.benar ? '' : ' salah') + '">' + (p.benar ? '✓ Benar' : 'Salah') + '</span></span></li>';
      });
      html += '</ul>';
    }

    if (q.kunci) {
      html += '<div class="kunci-box"><b>Kunci Jawaban</b>' + renderText(q.kunci) + '</div>';
    }

    if (q.pembahasan) {
      html += '<div class="pembahasan"><b>Pembahasan</b>' + renderText(q.pembahasan) + '</div>';
    } else {
      html += '<div class="pembahasan empty">Pembahasan belum tersedia.</div>';
    }
    html += '</article>';
    return html;
  }

  function renderSoalList(soalList, startNo) {
    return soalList.map(function (q, i) { return renderSoal(q, startNo + i); }).join('');
  }

  /* ---------- Halaman: satu mapel ---------- */
  function viewMapel(slug) {
    var m = getMapel(slug);
    if (!m) { app.innerHTML = '<p>Mapel tidak ditemukan. <a href="#/">Kembali ke beranda</a></p>'; return; }

    var html = '<div class="pagehead">' +
      '<div class="crumbs"><a href="#/">Beranda</a> › <a href="#/mapel">Daftar Isi</a> › ' + esc(m.nama) + '</div>' +
      '<h1>' + esc(m.nama) + '</h1>' +
      '<div class="empty-note">' + m.jumlah + ' soal · ' + m.topik.length + ' topik · ' + esc(m.kategori) +
      (m.aktif ? ' · Mapel aktif' : ' · Nonaktif') + '</div></div>';

    html += '<div class="toolbar no-print">' +
      '<input type="text" id="cari-soal" placeholder="Cari teks soal…">' +
      '<select id="filter-topik"><option value="">Semua topik</option>' +
      m.topik.map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('') +
      '</select>' +
      '<button class="btn ghost" type="button" onclick="window.print()">🖨 Cetak / PDF</button>' +
      '<span id="jumlah-tampil" class="empty-note"></span>' +
      '</div>';

    html += '<div id="daftar-soal">' + renderSoalList(m.soal, 1) + '</div>';
    app.innerHTML = html;

    var cari = document.getElementById('cari-soal');
    var sel = document.getElementById('filter-topik');
    var info = document.getElementById('jumlah-tampil');

    function filter() {
      var kata = (cari.value || '').toLowerCase().trim();
      var topik = sel.value;
      var shown = 0;
      var cards = document.querySelectorAll('#daftar-soal .soal');
      cards.forEach(function (c) {
        var okTopik = !topik || c.getAttribute('data-topik') === topik;
        var okKata = !kata || c.getAttribute('data-text').indexOf(kata) !== -1;
        var ok = okTopik && okKata;
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      info.textContent = shown + ' dari ' + m.soal.length + ' soal tampil';
    }
    cari.addEventListener('input', filter);
    sel.addEventListener('change', filter);
    filter();
  }

  /* ---------- Halaman: gabung mapel ---------- */
  function viewGabung() {
    var html = '<div class="pagehead">' +
      '<div class="crumbs"><a href="#/">Beranda</a> › Gabung Mapel</div>' +
      '<h1>Gabung Mapel</h1>' +
      '<div class="empty-note">Centang beberapa mapel. Hasil gabungan akan menyusun semua soal terpilih menjadi satu buku.</div></div>';

    html += '<div class="toolbar no-print">' +
      '<input type="text" id="judul-gabung" value="CBT Gabungan Karetu" style="min-width:260px">' +
      '<button class="btn" type="button" id="btn-buat">Buat CBT Gabungan</button>' +
      '<button class="btn ghost" type="button" onclick="window.print()">🖨 Cetak / PDF</button>' +
      '</div>';

    html += '<div class="gabung-grid" id="pilih-mapel">';
    DATA.mapel.forEach(function (m) {
      html += '<label><input type="checkbox" value="' + esc(m.slug) + '"' + (m.aktif ? ' checked' : '') + '>' +
        '<span><b>' + esc(m.nama) + '</b><small>' + m.jumlah + ' soal · ' + m.topik.length + ' topik · ' + esc(m.kategori) + '</small></span></label>';
    });
    html += '</div>';
    html += '<div id="hasil-gabung"></div>';
    app.innerHTML = html;

    document.getElementById('btn-buat').addEventListener('click', function () {
      var checks = document.querySelectorAll('#pilih-mapel input:checked');
      var terpilih = [];
      checks.forEach(function (c) { terpilih.push(c.value); });
      var judul = (document.getElementById('judul-gabung').value || 'CBT Gabungan').trim();
      var out = document.getElementById('hasil-gabung');
      if (terpilih.length === 0) {
        out.innerHTML = '<p class="empty-note">Pilih minimal satu mapel.</p>';
        return;
      }
      var total = 0;
      var sections = '';
      var toc = '';
      terpilih.forEach(function (slug) {
        var m = getMapel(slug);
        if (!m) return;
        total += m.jumlah;
        toc += '<li><a href="#bagian-' + esc(m.slug) + '">' + esc(m.nama) + '</a> (' + m.jumlah + ' soal)</li>';
        sections += '<section id="bagian-' + esc(m.slug) + '" style="margin-top:28px">' +
          '<h2 class="section">' + esc(m.nama) + '</h2>' +
          '<div class="empty-note">' + m.jumlah + ' soal · ' + m.topik.length + ' topik</div>' +
          renderSoalList(m.soal, 1) + '</section>';
      });
      out.innerHTML = '<div class="cover" style="margin-top:22px">' +
        '<div class="kicker">CBT Gabungan</div>' +
        '<h1>' + esc(judul) + '</h1>' +
        '<p class="sub">' + terpilih.length + ' mapel · ' + total + ' butir soal</p>' +
        '<div class="rule"></div>' +
        '<div class="meta">Disusun dari CBT Karetu v' + esc(DATA.versi) + '</div>' +
        '</div>' +
        '<h2 class="section">Daftar Isi</h2><ul>' + toc + '</ul>' +
        sections;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- Router ---------- */
  function route() {
    var hash = location.hash || '#/';
    if (!DATA) { app.innerHTML = '<p>Memuat soal…</p>'; return; }
    if (hash.indexOf('#/mapel/') === 0) {
      viewMapel(decodeURIComponent(hash.slice('#/mapel/'.length)));
    } else if (hash === '#/mapel') {
      viewDaftar();
    } else if (hash === '#/gabung') {
      viewGabung();
    } else {
      viewHome();
    }
    window.scrollTo(0, 0);
  }

  var DATA_URLS = [
    'data/soal.json',
    'https://bapranawa.github.io/cbt/data/soal.json'
  ];
  function loadData(i) {
    if (i >= DATA_URLS.length) {
      app.innerHTML = '<p>Gagal memuat data soal.</p>';
      return;
    }
    fetch(DATA_URLS[i]).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      DATA = data;
      document.title = data.judul + ' v' + data.versi;
      window.addEventListener('hashchange', route);
      route();
    }).catch(function () {
      loadData(i + 1);
    });
  }
  loadData(0);
})();
