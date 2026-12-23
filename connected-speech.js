(function () {
  var V = '(?:[aeiouæɑɒɔəɚɛɜɝɪʊʌɐ])', C = '(?:tʃ|dʒ|[pbtdkɡgfvθðszʃʒmnŋlrɹɾh])';
  var CS = '(?:tʃ|dʒ|[pbtdkɡgfvθðszʃʒmnŋlrɹɾhwj])';              // awal kata: w dan j juga konsonan
  var startV = new RegExp('^' + V), startC = new RegExp('^' + CS), endC = new RegExp(C + '$');
  /* aksen: am = Amerika (bawaan), br = Inggris, au = Australia, neu = Netral (hanya aturan yang sama di semua aksen).
     acc boleh berisi beberapa aksen, mis. 'am au'.
     Aturan bertanda acc hanya jalan di aksen itu; aturan bertanda lv memakai tingkat itu, bukan tebakan dari teks catatan. */
  var ACC = 'am', ACCNAMA = { am: 'Amerika', br: 'Inggris', au: 'Australia', neu: 'Netral' };
  try { var sa = localStorage.getItem('uk-cs-acc'); if (ACCNAMA.hasOwnProperty(sa)) ACC = sa; } catch (e) {}
  /* tampilan: sep = IPA dasar tetap di bawah kata, hasil connected speech di baris terpisah (bawaan); inl = IPA di bawah kata ditulis ulang (cara lama) */
  var VIEW = 'sep', VIEWNAMA = { sep: 'Terpisah', inl: 'Di IPA' };
  try { var sv = localStorage.getItem('uk-cs-view'); if (VIEWNAMA.hasOwnProperty(sv)) VIEW = sv; } catch (e) {}
  var PAUSE_RE = /[.,!?;:…—]["'”’)]*$/;
  var PAUSE = { test: function (w) { return !/^(Dr|Mr|Mrs|Ms|Prof)\.$/i.test(w) && PAUSE_RE.test(w); } };
  function ipa(s) { return String(s || '').replace(/[\u032a\u032f\u0306\u035c]/g, '').replace(/([^\s(])\.(?=[^\s)])/g, '$1').replace(/ɹ/g, 'r').replace(/ʧ/g, 'tʃ').replace(/ʤ/g, 'dʒ').replace(/^\s*[\/\[]+/, '').split(/[,~\/\[]/)[0].replace(/[\/\[\]ˈˌ.ː‿͡\s()]/g, ''); }   // untuk mendeteksi aturan
  function clean(s) { return String(s || '').replace(/[\u032a\u032f\u0306\u035c]/g, '').replace(/([^\s(])\.(?=[^\s)])/g, '$1').replace(/ɹ/g, 'r').replace(/ʧ/g, 'tʃ').replace(/ʤ/g, 'dʒ').replace(/^\s*[\/\[]+/, '').split(/[,~\/\[]/)[0].replace(/[\/\[\]]/g, '').trim(); }      // untuk ditulis ulang
  function repLast(s, ch, to) { return s.slice(-ch.length) === ch ? s.slice(0, -ch.length) + to : s; }

  /* kata gabungan: [bentuk tulisan, IPA hasil ringkasan] (aksen Amerika) */
  var REDUCE = {
    'going to': ['gonna', 'ˈɡʌnə'], 'want to': ['wanna', 'ˈwɑnə'], 'got to': ['gotta', 'ˈɡɑɾə'], 'kind of': ['kinda', 'ˈkaɪnə'],
    'out of': ['outta', 'ˈaʊɾə'], 'give me': ['gimme', 'ˈɡɪmi'], 'let me': ['lemme', 'ˈlɛmi'], 'have to': ['hafta', 'ˈhæftə'],
    'has to': ['hasta', 'ˈhæstə'], 'lot of': ['lotta', 'ˈlɑɾə'], 'dont know': ['dunno', 'dəˈnoʊ'], 'trying to': ['tryna', 'ˈtɹaɪnə'],
    'used to': ['yusta', 'ˈjustə'], 'supposed to': ['suposta', 'səˈpoʊstə'], 'should have': ['shoulda', 'ˈʃʊdə'],
    'could have': ['coulda', 'ˈkʊdə'], 'would have': ['woulda', 'ˈwʊdə'], 'might have': ['mighta', 'ˈmaɪɾə'], 'must have': ['musta', 'ˈmʌstə']
  };
  var REDUCE_BR = { wanna: 'ˈwɒnə', gotta: 'ˈɡɒtə', outta: 'ˈaʊtə', lotta: 'ˈlɒtə', mighta: 'ˈmaɪtə', dunno: 'dəˈnəʊ', suposta: 'səˈpəʊstə' };   // tanpa flap
  // Australia: tanpa r, t di antara vokal jadi flap (simbol vokal tetap IPA umum)
  var REDUCE_AU = { wanna: 'ˈwɒnə', gotta: 'ˈɡɒɾə', outta: 'ˈaʊɾə', lotta: 'ˈlɒɾə', mighta: 'ˈmaɪɾə', dunno: 'dəˈnəʊ', suposta: 'səˈpəʊstə' };
  // ringkasan tambahan (Australia); 'what do' / 'what are' hanya sebelum "you"
  var BELUM_TERVERIFIKASI = false;   // str→ʃtr, -ing→ən, suku awal hilang: dimatikan sampai ada sumber yang mendukung
  var REDUCE_X = { 'sort of': ['sorta', 'ˈsɔːɾə'], 'ought to': ['oughta', 'ˈɔːɾə'], 'got a': ['gotta', 'ˈɡɒɾə'], 'dont you': ['doncha', 'ˈdəʊntʃə'], 'what do': ['whadda', 'ˈwɒɾə'], 'what are': ['whadda', 'ˈwɒɾə'], 'got you': ['gotcha', 'ˈɡɒtʃə'] };
  // suku lemah di awal kata yang hilang saat bicara sangat santai
  var APH = { australia: 'ˈstɹeɪljə', australian: 'ˈstɹeɪljən', because: 'kəz', about: 'ˈbaʊt', around: 'ˈɹaʊnd', suppose: 'ˈspəʊz' };
  /* "going to the store" / "used to the noise" bukan bentuk ringkas */
  var NOTTO = /^(the|a|an|my|your|his|her|our|their|this|that|these|those|him|them|me|us|you|it|school|work|bed|church|town|class|college|university|jail|prison)$/;

  /* metadata aturan: cat = kategori, lv = tingkat (1 Dasar, 2 Menengah, 3 Lanjut),
     conf = h (kuat dari konteks) / m (tergantung kecepatan, tekanan, gaya bicara) / a (tidak bisa dipastikan dari teks, perlu audio),
     varian = kemungkinan lain yang ditampilkan sebagai alternatif. Aturan boleh menimpa lv / conf sendiri (mis. weak form per kata). */
  var META = {
    'link.cv':    { cat: 'linking', lv: 1, conf: 'h' },
    'glide.y':    { cat: 'linking', lv: 1, conf: 'h' },
    'glide.w':    { cat: 'linking', lv: 1, conf: 'h' },
    'same':       { cat: 'linking', lv: 1, conf: 'h', varian: 'dua kali jika bicara pelan' },
    'link.r':     { cat: 'linking', lv: 3, conf: 'm', varian: 'tanpa r' },
    'link.ir':    { cat: 'linking', lv: 3, conf: 'm', varian: 'tanpa r (sebagian penutur menghindarinya)' },
    'nonrhotic':  { cat: 'accent', lv: 1, conf: 'h' },
    'ing.n':      { cat: 'reduction', lv: 3, conf: 'm', varian: '/ɪŋ/ jika bicara hati-hati atau formal' },
    'vowel.schwa':{ cat: 'accent', lv: 1, conf: 'h' },
    'tr.dr':      { cat: 'assimilation', lv: 2, conf: 'm', varian: '/t/ atau /d/ biasa jika bicara hati-hati' },
    'str':        { cat: 'assimilation', lv: 3, conf: 'm', varian: '/str/ biasa' },
    'l.vocal':    { cat: 'accent', lv: 3, conf: 'm', varian: '/l/ tetap terdengar' },
    'aphesis':    { cat: 'elision', lv: 3, conf: 'm', varian: 'suku awal tetap diucapkan' },
    'glot.n':     { cat: 'glottalization', lv: 2, conf: 'm', varian: '/t/ biasa jika bicara hati-hati' },
    'unrel':      { cat: 'glottalization', lv: 3, conf: 'm', varian: '/t/ dilepas jika bicara pelan' },
    'yod.word':   { cat: 'assimilation', lv: 2, conf: 'm', varian: '/tj/ atau /dj/ jika bicara hati-hati' },
    'of.schwa':   { cat: 'weak', lv: 1, conf: 'h', varian: '/əv/ jika ditekankan' },
    'weak':       { cat: 'weak', lv: 1, conf: 'h', varian: 'bentuk kuat jika ditekankan atau kontras' },
    'weak.n':     { cat: 'weak', lv: 3, conf: 'm', varian: '/ən/' },
    'red.casual': { cat: 'reduction', lv: 2, conf: 'm', varian: 'bentuk penuh jika bicara pelan' },
    'assim.yod':  { cat: 'assimilation', lv: 2, conf: 'm', varian: 'dipisah (/d/ + /j/) jika bicara pelan' },
    'assim.nth':  { cat: 'assimilation', lv: 3, conf: 'm', varian: '/ðə/ utuh' },
    'assim.nm':   { cat: 'assimilation', lv: 3, conf: 'm', varian: 'tetap /n/' },
    'assim.ng':   { cat: 'assimilation', lv: 3, conf: 'm', varian: 'tetap /n/' },
    'assim.sib':  { cat: 'assimilation', lv: 3, conf: 'm', varian: 'tetap /s/ atau /z/' },
    'assim.stop': { cat: 'assimilation', lv: 3, conf: 'a', varian: 'tetap /t/ atau /d/, atau tidak dilepas' },
    'elis.h':     { cat: 'elision', lv: 3, conf: 'm', varian: '/h/ tetap terdengar jika ditekankan' },
    'elis.them':  { cat: 'elision', lv: 3, conf: 'm', varian: '/ðəm/' },
    'elis.td':    { cat: 'elision', lv: 3, conf: 'm', varian: 'bunyi akhir tetap terdengar jika bicara pelan' },
    'elis.nt':    { cat: 'elision', lv: 3, conf: 'm', varian: '/nt/ utuh' },
    'elis.ndz':   { cat: 'elision', lv: 3, conf: 'm', varian: '/d/ tetap terdengar jika bicara pelan' },
    'elis.schwa': { cat: 'elision', lv: 3, conf: 'm', varian: 'tiga suku jika bicara pelan' },
    'flap.x':     { cat: 'flapping', lv: 2, conf: 'h', varian: '/t/ jelas jika bicara pelan' },
    'flap.w':     { cat: 'flapping', lv: 2, conf: 'h', varian: '/t/ jelas jika bicara pelan' },
    'glottal':    { cat: 'glottalization', lv: 3, conf: 'm', varian: '/t/ jelas atau tidak dilepas' },
    'pause.punct':{ cat: 'prosody', lv: 1, conf: 'h', varian: 'jeda bisa lebih pendek' },
    'pause.conj': { cat: 'prosody', lv: 1, conf: 'm', varian: 'bisa tanpa jeda' }
  };
  function meta(r) {
    if (!r) return r;
    var m = META[r.id]; if (!m) return r;
    for (var k in m) if (r[k] === undefined) r[k] = m[k];
    return r;
  }
  /* keterangan: "jika X bertemu Y, maka jadi Z, karena ..." */
  function jelas(r, aw, ai, bw, bi) {
    if (!r) return r;
    var bersih = function (w) { return String(w || '').replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9’']+$/g, ''); };
    var A = '“' + bersih(aw) + '”', B = '“' + bersih(bw) + '”', a = ipa(ai), b = ipa(bi);
    var x = /(?:tʃ|dʒ)$/.test(a) ? a.slice(-2) : a.slice(-1), y = /^(?:tʃ|dʒ|aɪ|aʊ|eɪ|oʊ|ɔɪ)/.test(b) ? b.slice(0, 2) : b.charAt(0);
    var bk = bersih(bw).toLowerCase(), dw = /(?:aɪ|aʊ|eɪ|oʊ|ɔɪ)$/.exec(a); if (dw) x = dw[0];
    if (ACC === 'am' && bk === 'a') y = 'ə'; else if (ACC === 'am' && bk === 'are') y = 'ɚ'; else if (ACC === 'am' && bk === 'and') y = 'ə';   /* bunyi lemahnya */
    var S = function (z) { return '/' + z + '/'; }, yod = { t: 'tʃ', d: 'dʒ', s: 'ʃ', z: 'ʒ' }, sh = { s: 'ʃ', z: 'ʒ' };
    var t = {
      'link.cv': function () { return 'Jika kata berakhir ' + (/[ɚɝ]/.test(x) ? 'bunyi r ' : 'konsonan ') + S(x) + ' bertemu kata berawalan vokal ' + S(y) + ', maka disambung. Bunyi akhirnya terbawa ke awal kata berikutnya.'; },
      'glide.y': function () { return 'Jika vokal ' + S(x) + ' bertemu vokal ' + S(y) + ', maka disisipi bunyi y tipis /ʲ/ supaya tidak terputus.'; },
      'glide.w': function () { return 'Jika vokal ' + S(x) + ' bertemu vokal ' + S(y) + ', maka disisipi bunyi w tipis /ʷ/ supaya tidak terputus.'; },
      'same': function () { return 'Jika bunyi ' + S(x) + ' bertemu ' + S(y) + ' (sama), maka dibaca satu kali saja, ditahan sedikit lebih lama.'; },
      'flap.x': function () { return 'Jika ' + S(x) + ' di akhir kata, setelah vokal atau r, bertemu vokal ' + S(y) + ', maka jadi /ɾ/ (mirip r Indonesia) dan disambung.'; },
      'flap.w': function () { return 'Jika ' + (/^d /.test(r.note) ? '/d/' : '/t/') + ' di tengah kata berada di antara vokal (atau setelah r) dan vokal lemah, maka jadi /ɾ/ (mirip r Indonesia).'; },
      'assim.yod': function () { return 'Jika ' + S(x) + ' bertemu /j/ (bunyi y), maka keduanya melebur jadi ' + S(yod[x]) + '.'; },
      'assim.nth': function () { return 'Jika /n/ bertemu /ð/ (th), maka th ikut berbunyi /n/.'; },
      'assim.nm': function () { return 'Jika /n/ bertemu ' + S(y) + ' (bunyi bibir), maka /n/ jadi /m/.'; },
      'assim.ng': function () { return 'Jika /n/ bertemu ' + S(y) + ', maka /n/ jadi /ŋ/ (ng).'; },
      'assim.sib': function () { return 'Jika ' + S(x) + ' bertemu ' + S(y) + ', maka ' + S(x) + ' jadi ' + S(sh[x]) + '.'; },
      'assim.stop': function () { return 'Jika ' + S(x) + ' bertemu ' + S(y) + ', maka ' + S(x) + ' berubah mengikuti letak mulut bunyi berikutnya.'; },
      'elis.td': function () { return 'Jika ' + S(x) + ' di ujung gugus konsonan bertemu konsonan ' + S(y) + ', maka ' + S(x) + ' dibuang supaya lebih mudah diucapkan.'; },
      'elis.h': function () { return 'Jika kata berakhir konsonan bertemu ' + B + ', maka /h/ dibuang lalu disambung.'; },
      'elis.them': function () { return 'Jika kata berakhir konsonan bertemu “them”, maka /ð/ (th) dibuang lalu disambung: /əm/.'; },
      'elis.nt': function () { return 'Jika /t/ berada setelah /n/ dan sebelum vokal lemah, maka /t/ sering hilang.'; },
      'elis.schwa': function () { return 'Vokal lemah di tengah kata ' + A + ' dibuang, jadi suku katanya berkurang satu.'; },
      'of.schwa': function () { return 'Jika “of” bertemu konsonan ' + S(y) + ', maka /v/ hilang dan “of” jadi /ə/.'; },
      'weak': function () { return /kuat/.test(r.note) ? A + ' ada di ujung frasa, jadi tetap dibaca kuat ' + S(r.tag) + '.' : A + ' adalah kata fungsi (bukan kata inti), jadi direduksi menjadi ' + S(r.tag) + '.'; },
      'weak.n': function () { return 'Jika “and” bertemu konsonan, maka direduksi tinggal /n/.'; },
      'glottal': function () { return 'Jika /t/ setelah vokal bertemu konsonan ' + S(y) + ', maka /t/ ditahan di tenggorokan /ʔ/.'; },
      'glot.n': function () { return 'Jika /t/ bertemu /ən/ di akhir kata, maka /t/ ditahan di tenggorokan /ʔ/.'; },
      'tr.dr': function () { return 'Jika /t/ atau /d/ bertemu /ɹ/, maka terdengar seperti /tʃ/ (c) atau /dʒ/ (j).'; },
      'red.casual': function () { return 'Jika ' + A + ' bertemu ' + B + ', maka diringkas jadi “' + r.tag + '”.'; }
    };
    if (t[r.id]) r.note = t[r.id]();
    if (r.altId === 'link.cv') r.altNote = t['link.cv']();
    if (r.altId === 'weak') r.altNote = '“' + bersih(aw) + '” adalah kata fungsi, jadi dibaca lemah.';
    return r;
  }
  function pair(aw, ai, bw, bi, cw) { return jelas(meta(pair0(aw, ai, bw, bi, cw)), aw, ai, bw, bi); }
  function solo(aw, ai, bw, lanjut) { return solo0(aw, ai, bw, lanjut).map(function (r) { return jelas(meta(r), aw, ai, bw, ''); }); }

  function pair0(aw, ai, bw, bi, cw) {
    if (PAUSE.test(aw)) return null;                                  // ada jeda, tidak disambung
    var key = (aw + ' ' + bw).toLowerCase().replace(/[^a-z ]/g, ''), rd = REDUCE[key];
    if (ACC === 'au' && REDUCE_X.hasOwnProperty(key) && (!/^what /.test(key) || String(cw || '').toLowerCase().replace(/[^a-z]/g, '') === 'you')) rd = REDUCE_X[key];
    if (rd && !(/^(going to|used to)$/.test(key) && cw && NOTTO.test(cw.toLowerCase().replace(/[^a-z]/g, '')))) {
      var alt = ACC === 'au' ? REDUCE_AU : ACC !== 'am' ? REDUCE_BR : null, ip = (alt && alt[rd[0]]) || rd[1];
      return { id: 'red.casual', tag: rd[0], merge: true, note: 'sering diringkas jadi “' + rd[0] + '”', edit: function (P, i) { var next = String(cw || '').toLowerCase().replace(/[^a-z]/g, ''); P[i] = ip + (ACC === 'au' && / have$/.test(key) && !/^[^aeiou]/.test(next) ? 'v' : ''); P[i + 1] = ''; } };
    }
    var a = ipa(ai), b = ipa(bi); if (!a || !b) return null;
    var y = { t: 'tʃ', d: 'dʒ', s: 'ʃ', z: 'ʒ' }, last = a.slice(-1), first = b[0];
    var link = function (P, i) { P[i] += '‿'; };
    if (/^(he|him|his|her)\b/i.test(bw) && b[0] === 'h' && endC.test(a))
      return { id: 'elis.h', tag: '‿(h)', note: 'h di “' + bw + '” luluh, lalu menyambung', edit: function (P, i) { P[i] += '‿'; P[i + 1] = ACC !== 'am' && /^her[^a-z]*$/i.test(bw) ? 'ə' : ACC === 'am' && /^her[^a-z]*$/i.test(bw) ? 'ɚ' : P[i + 1].replace(/^([ˈˌ]?)h/, '$1'); } };
    var low = bw.toLowerCase().replace(/[^a-z]/g, '');
    if (low === 'them' && endC.test(a))
      return { id: 'elis.them', tag: '‿əm', note: 'th di “them” luluh, lalu menyambung', edit: function (P, i) { if ((ACC === 'am' || ACC === 'au') && new RegExp(V + 't$').test(P[i])) P[i] = P[i].slice(0, -1) + 'ɾ'; P[i] += '‿'; P[i + 1] = 'əm'; } };
    if (aw.toLowerCase() === 'of' && startC.test(b))
      return { id: 'of.schwa', tag: 'ə', note: '“of” sering diringkas jadi /ə/ sebelum konsonan', edit: function (P, i) { P[i] = 'ə'; } };
    if (last === 'n' && first === 'ð')
      return { id: 'assim.nth', tag: 'n+n', note: 'th terdengar seperti n setelah n', edit: function (P, i) { P[i] += '‿'; P[i + 1] = P[i + 1].replace(/^([ˈˌ]?)ð/, '$1n'); } };
    if (first === 'j' && y[last] && /^(you|your|yours|yourself|youre|youve|youll|youd|year|yet)$/.test(bw.toLowerCase().replace(/[^a-z]/g, '')))
      return { id: 'assim.yod', conf: /^(you|your|yours|yourself)$/.test(low) ? 'h' : 'm', tag: '‿' + y[last], note: last + ' + y melebur jadi ' + y[last], edit: function (P, i) { if (/[tdsz]$/.test(P[i])) { P[i] = P[i].slice(0, -1) + y[last] + '‿'; P[i + 1] = P[i + 1].replace(/^([ˈˌ]?)j/, '$1'); } } };
    if (startV.test(b)) {
      if (last === 't' && new RegExp('(?:' + V + '|[rɹ])t$').test(a))
        return { id: 'flap.x', altId: 'link.cv', tag: '‿ɾ', acc: 'am au', conf: ACC === 'au' ? 'm' : 'h', note: 't jadi flap ɾ, mirip “r” Indonesia (aksen ' + ACCNAMA[ACC] + ')', edit: function (P, i) { P[i] = /t$/.test(P[i]) ? P[i].slice(0, -1) + 'ɾ‿' : P[i] + '‿'; },
                 alt: link, altNote: 'konsonan akhir menyambung ke vokal' };
      if (ACC === 'am' && last === 'd' && new RegExp('(?:' + V + '|[rɹɚɝ])d$').test(a))
        return { id: 'flap.x', altId: 'link.cv', tag: '‿ɾ', acc: 'am', note: 'd jadi flap ɾ, mirip “r” Indonesia', varian: '/d/ jelas jika bicara pelan',
                 edit: function (P, i) { P[i] = /d$/.test(P[i]) ? P[i].slice(0, -1) + 'ɾ‿' : P[i] + '‿'; }, alt: link, altNote: 'konsonan akhir menyambung ke vokal' };
      if (endC.test(a) || (ACC === 'am' && /[ɚɝ]$/.test(a))) return { id: 'link.cv', tag: '‿', note: 'konsonan akhir menyambung ke vokal', edit: link };
      if (/(?:i|eɪ|aɪ|ɔɪ)$/.test(a)) return { id: 'glide.y', tag: '‿ʲ', note: 'disisipi bunyi y tipis', edit: function (P, i) { P[i] += 'ʲ‿'; } };
      if (/(?:u|oʊ|əʊ|aʊ)$/.test(a)) return { id: 'glide.w', tag: '‿ʷ', note: 'disisipi bunyi w tipis', edit: function (P, i) { P[i] += 'ʷ‿'; } };
      if (/re?$/i.test(aw) && !/[rɹɚɝ]$/.test(a)) return { id: 'link.r', tag: '‿r', acc: 'br au', note: 'r muncul lagi sebelum vokal (aksen ' + ACCNAMA[ACC] + ')', edit: function (P, i) { P[i] += /[rɹ]$/.test(P[i]) ? '‿' : 'ɹ‿'; } };
      return null;
    }
    if (!startC.test(b)) return null;
    if (/[td]$/.test(a) && endC.test(a.slice(0, -1)) && first !== 'h' && !(ACC === 'am' && /(?:[rɹɚɝ][td]|[lmn]t)$/.test(a)) && !(ACC !== 'am' && /[rɹ][td]$/.test(a)))
      return { tag: last + '̸', id: 'elis.td', note: last + ' di ujung gugus konsonan sering hilang', edit: function (P, i) { P[i] = repLast(P[i], last, ''); } };
    if ((last === 's' || last === 'z') && /^(?:ʃ|tʃ|dʒ|ʒ)/.test(b) && new RegExp('(?:' + V + '|[rɹ])[sz]$').test(a)) {
      var sh = last === 's' ? 'ʃ' : 'ʒ';
      return { id: 'assim.sib', tag: last + '→' + sh, lv: 3, note: last + ' terdengar seperti ' + sh + ' sebelum bunyi sh/ch/j', edit: function (P, i) { P[i] = repLast(P[i], last, sh); } };
    }
    if ((last === 'd' || (last === 't' && ACC !== 'am')) && (/^(that|good|would|could|should)$/i.test(aw) || (ACC === 'au' && last === 'd')) && /^[pbmkɡg]/.test(b) && new RegExp('(?:' + V + '|[rɹ])[td]$').test(a)) {
      var pl = /^[pbm]/.test(b) ? (last === 't' ? 'p' : 'b') : (last === 't' ? 'k' : 'ɡ');
      return { id: 'assim.stop', tag: last + '→' + pl, lv: 3, note: last + ' terdengar seperti ' + pl + ' sebelum ' + first, edit: function (P, i) { P[i] = repLast(P[i], last, pl); } };
    }
    if (last === 'n' && /[pbm]/.test(first)) return { id: 'assim.nm', tag: 'n→m', note: 'n terdengar seperti m sebelum ' + first, edit: function (P, i) { P[i] = repLast(P[i], 'n', 'm'); } };
    if (last === 'n' && /[kɡg]/.test(first)) return { id: 'assim.ng', tag: 'n→ŋ', note: 'n terdengar seperti ng sebelum ' + first, edit: function (P, i) { P[i] = repLast(P[i], 'n', 'ŋ'); } };
    if (last === 't' && first !== 't' && first !== 'j' && startV.test(a.slice(-2, -1)))
      if (ACC === 'au' && !/^[mnlɹrw]/.test(b))
        return { id: 'unrel', tag: 't̚', note: 't sebelum hambatan biasanya tidak dilepas', edit: function (P, i) { P[i] = repLast(P[i], 't', 't̚'); } };
    if (last === 't' && first !== 't' && first !== 'j' && startV.test(a.slice(-2, -1)))
      return { id: 'glottal', tag: 'ʔ', note: 't ditahan di tenggorokan (glottal stop)', edit: function (P, i) { P[i] = repLast(P[i], 't', 'ʔ'); } };
    if (last === first && !/(?:tʃ|dʒ)$/.test(a) && !(ACC !== 'am' && /[rɹ]/.test(last)))
      return { id: 'same', tag: '‿‿', note: 'dua bunyi ' + last + ' dibaca sekali, sedikit ditahan',
               edit: function (P, i) { if (last === 't' && /^[ˈˌ]?tʃ/.test(P[i + 1])) { P[i] = P[i].slice(0, -1); return; } if (P[i].slice(-1) === last) { P[i] = P[i].slice(0, -1) + '‿'; P[i + 1] = P[i + 1].replace(/^([ˈˌ]?(?:tʃ|dʒ|.))/, '$1ː'); } } };
    return null;
  }

  /* bentuk lemah: am = Amerika, o = Inggris/Netral, lv = tingkat, ctx = hanya jika kata berikutnya cocok (supaya tidak dilemahkan membabi buta) */
  function W(am, o, lv, ctx) { return { am: am, o: o || am, lv: lv || 1, ctx: ctx || null }; }
  var PART = /^(been|had|gone|done|seen|got|never|just|already|ever|always|also|become|made|taken|given|known|said|told|come|heard|found|met|tried|lost|better)$/;
  var WEAK = { to: W('tə'), us: W('əs'), of: W('əv'), 'for': W('fɚ', 'fə'), and: W('ən'), can: W('kən'), at: W('ət'), from: W('frəm'), a: W('ə'), an: W('ən'),
               the: W('ðə'), or: W('ɚ', 'ə'), as: W('əz'), than: W('ðən'),
               but: W('bət'),
      some: W('səm', 'səm', 1, /^(?!of$)./),
      was: W('wəz'), were: W('wɚ', 'wə'), would: W('wəd'), should: W('ʃəd'), could: W('kəd'), must: W('məst'), your: W('jɚ', 'jə'),
               you: W('jə', 'jə', 2), them: W('əm', 'əm', 2),
               does: W('dəz', 'dəz', 1, /^(he|she|it|that|this|the|your|my|any|anyone|anybody|everyone|everybody|someone)$/),
               'do': W('də', 'də', 1, /^(you|we|they|i|he|she)$/),
               have: W('əv', 'əv', 1, PART), has: W('əz', 'əz', 1, PART), had: W('əd', 'əd', 1, PART),
               there: W('ðɚ', 'ðə', 2, /^(is|are|was|were|will|would|has|have|had|must|might|may|can|could|should|seems?|exists?|isnt|arent|wasnt|werent)$/) };
  ['but', 'some', 'can', 'was', 'were', 'would', 'should', 'could', 'must', 'your', 'you', 'them', 'does', 'do', 'have', 'has', 'had', 'there'].forEach(function (k) { WEAK[k].conf = 'm'; });
  var DROP = { family: /ə(?=li)/, camera: /ə(?=[ɹr])/, chocolate: /ə(?=l[əɪ]t)/, every: /ə(?=[ɹr])/, everything: /ə(?=[ɹr])/, different: /ə(?=[ɹr])/,
               interesting: /ə(?=[ɹr])/, favorite: /ə(?=[ɹr])/, comfortable: /[əɚ](?=tə)/, vegetable: /ə(?=təb)/, vegetables: /ə(?=təb)/, evening: /ə(?=n)/,
               several: /ə(?=[ɹr])/, probably: /əb(?=li)/, average: /ə(?=[ɹr])/, memory: /ə(?=[ɹr])/, history: /ə(?=[ɹr])/ };
  var FLAP = new RegExp('((?:' + V + 'ː?)|[rɹ])(\\.?)t(?=\\.?(?:ə|ɚ|ɪ|i(?!ː)|l̩))', 'g');

  /* di ujung frasa (sebelum jeda) kata fungsi dibaca kuat: [Amerika, lainnya] */
  var STRONG = { there: ['ðɛɹ', 'ðɛə'], to: ['tu', 'tuː'], 'for': ['fɔɹ', 'fɔː'], from: ['frʌm', 'frɒm'], at: ['æt', 'æt'], of: ['ʌv', 'ɒv'], can: ['kæn', 'kæn'] };
  function perfek(kata) {                              // "have recently started": have = kata bantu
    var ADV = /^(not|never|just|already|ever|always|also|really|still|even|all|both|only|[a-z]{3,}ly)$/, adv = /^(early|family|reply|supply|apply)$/;
    for (var j = 0; j < (kata || []).length; j++) {
      var w = String(kata[j]).toLowerCase().replace(/[^a-z]/g, '');
      if (PART.test(w) || (/^[a-z]{3,}ed$/.test(w) && !/^(red|bed|need|seed|speed|feed|shed|hundred|sacred|naked|wicked)$/.test(w))) return true;
      if (!ADV.test(w) || (adv.test(w)) || PAUSE.test(kata[j])) return false;
    }
    return false;
  }
  function solo0(aw, ai, bw, lanjut) {                                       // aturan untuk satu kata
    var out = [], k = aw.toLowerCase().replace(/[^a-z]/g, ''), x = ai.replace(/[\/.]/g, '');
    var nx = (bw || '').toLowerCase().replace(/[^a-z]/g, '');
    if (STRONG.hasOwnProperty(k) && (!bw || PAUSE.test(aw)) && /ə/.test(ai) && !/[æɑɒɔɛʌu]/.test(ai)) {
      var st = STRONG[k][ACC === 'am' ? 0 : 1];
      out.push({ id: 'weak', conf: 'h', lv: 1, tag: st, varian: 'tidak ada', note: '“' + k + '” di ujung frasa dibaca kuat /' + st + '/', edit: function (P, i) { P[i] = st; } });
    }
    if ((bw || k === 'a' || k === 'an' || k === 'the') && WEAK.hasOwnProperty(k) && !/^\W*U\.?S\.?\W*$/.test(aw) && !(ACC === 'am' && k === 'there' && nx === 'are') && !/^we['’]re\b/i.test(aw) && !PAUSE.test(aw) && (!WEAK[k].ctx || WEAK[k].ctx.test(nx) || (/^(have|has|had)$/.test(k) && perfek(lanjut)))) {
      var wk = WEAK[k], w = k === 'the' && /^[aeiou]/i.test(bw || '') && !/^(one|once|uni|use|usu|eu)/i.test(bw || '') ? 'ði' : (ACC === 'am' ? wk.am : wk.o);
      if (ACC !== 'am' && (k === 'for' || k === 'or') && /^([aeiou]|them$)/i.test(nx)) w += 'ɹ';
      if (ACC === 'neu' && /^(there|your|are|were)$/.test(k) && /^[aeiou]/i.test(nx) && !/[rɹɚ]$/.test(w)) w += 'ɹ';
      if (ACC !== 'au' && (k === 'to' || k === 'you') && /^[aeiou]/i.test(bw || '')) w = k === 'to' ? 'tu' : 'ju';
      if (ACC === 'au' && (k === 'to' || k === 'you') && /^[aeiou]/i.test(bw || '')) w = k === 'to' ? 'tʉ' : 'jʉ';
      var rule = { id: 'weak', conf: wk.conf || 'h', tag: w, lv: wk.lv, note: '“' + k + '” biasanya dibaca lemah /' + w + '/', edit: function (P, i) { P[i] = w; } };
      if (k === 'and' && !/^[aeiou]/.test(nx)) rule = { id: 'weak.n', tag: 'n', lv: 3, note: '“and” sering tinggal /n/ saja', edit: function (P, i) { P[i] = 'n'; },
                                alt: function (P, i) { P[i] = w; }, altId: 'weak', altNote: '“and” biasanya dibaca lemah /' + w + '/' };
      out.push(rule);
    }
    var AUW = { am: ['əm', 2], will: ['wəl', 2], shall: ['ʃəl', 2], been: ['bɪn', 3], be: ['bi', 3], we: ['wi', 3], me: ['mi', 3], he: ['hi', 3], she: ['ʃi', 3], that: ['ðət', 2] };
    if (ACC === 'au' && bw && !PAUSE.test(aw) && aw.indexOf('.') < 0 && AUW.hasOwnProperty(k) && (k !== 'that' || /^(i|he|she|we|they|there)$/.test(nx)))
      out.push({ id: 'weak', conf: 'm', lv: AUW[k][1], tag: AUW[k][0], note: '“' + k + '” biasanya dibaca lemah /' + AUW[k][0] + '/', edit: function (P, i) { P[i] = AUW[k][0]; } });
    if (/(?:[aeiouæɑɒɔəɚɛɜɝɪʊʌɐɹrn]ː?)[ˈˌ]?tə?n̩?[sz]?$/.test(clean(ai).replace(/[.()]/g, '')))
      out.push({ id: 'glot.n', tag: 'ʔn̩', acc: 'am au', note: 't sebelum n silabis jadi glottal stop', edit: function (P, i) { P[i] = P[i].replace(/t[ə.]*n̩?([sz]?)(?=$| \|$|‿$)/, 'ʔn̩$1'); } });
    if (new RegExp('(?:' + V + 'ː?|[rɹ])t(?:ə|ɚ|ɪ|i(?!ː)|l̩)').test(x))
      out.push({ id: 'flap.w', tag: 'ɾ', acc: 'am au', conf: ACC === 'au' ? 'm' : 'h', note: 't di tengah kata jadi flap ɾ', edit: function (P, i) { P[i] = P[i].replace(FLAP, '$1$2ɾ'); } });
    var DF = new RegExp('((?:' + V + 'ː?)|[ɹr])(\\.?)d(?=\\.?(?:ə(?!n)|ɚ|i(?!ː)|l̩))', 'g');
    if (ACC === 'am' && new RegExp('(?:' + V + 'ː?|[ɹr])\\.?d\\.?(?:ə(?!n)|ɚ|i(?!ː)|l̩)').test(clean(ai)))
      out.push({ id: 'flap.w', tag: 'ɾ', note: 'd di tengah kata jadi flap ɾ', varian: '/d/ jelas jika bicara pelan', edit: function (P, i) { P[i] = P[i].replace(DF, '$1$2ɾ'); } });
    if (ACC === 'am' && /ndz$/.test(clean(ai)))
      out.push({ id: 'elis.ndz', tag: 'nz', note: '/ndz/ di ujung kata biasanya terdengar /nz/', edit: function (P, i) { P[i] = P[i].replace(/ndz(?=$| \||‿$)/, 'nz'); } });
    var y = clean(ai).replace(/[.()]/g, ''), KV = '[aeiouæɑɒɔəɚɛɜɝɪʊʌɐ]';
    var banyak = new RegExp(KV + '.*[^aeɔoː]ɪ(?:ŋ|z|d|t|s|st|dʒ)$').test(y);              // suku akhir ɪ setelah suku lain
    var tekan = new RegExp('[ˈˌ](?:(?!' + KV + ').)*ɪ(?:ŋ|z|d|t|s|st|dʒ)$').test(y);      // suku akhir itu bertekanan (commit)
    if (banyak && !tekan && /ing$/.test(k) && !/^(darling|sterling|shilling|herring)$/.test(k) && /ɪŋ$/.test(y))
      out.push({ id: 'ing.n', tag: 'ən', acc: 'au', note: 'akhiran -ing sering jadi /ən/ (seperti -in\')', edit: function (P, i) { P[i] = P[i].replace(/ɪŋ$/, 'ən'); } });
    if (banyak && !tekan && /[ˈˌ]/.test(y) && !/ŋ$/.test(y))
      out.push({ id: 'vowel.schwa', tag: 'ə', acc: 'au', note: 'vokal tanpa tekanan jadi /ə/, bukan /ɪ/', edit: function (P, i) { P[i] = P[i].replace(/ɪ(?=(?:z|d|t|s|st|dʒ)$)/, 'ə'); } });
    if (BELUM_TERVERIFIKASI && APH.hasOwnProperty(k))
      out.push({ id: 'aphesis', tag: APH[k], acc: 'au', note: 'suku lemah di awal “' + k + '” bisa hilang', edit: function (P, i) { P[i] = APH[k]; } });
    if (ACC === 'au' && k === 'are' && !PAUSE.test(aw))
      out.push({ id: 'weak', tag: 'ə', note: '“are” biasanya dibaca lemah /ə/', edit: function (P, i) { P[i] = 'ə'; } });
    if (ACC === 'am' && k === 'are' && bw && !PAUSE.test(aw))
      out.push({ id: 'weak', conf: 'h', tag: 'ɚ', note: '“are” biasanya dibaca lemah /ɚ/', edit: function (P, i) { P[i] = 'ɚ'; } });
    var TD = /(s[ˈˌ]?)?([td])(?=[ɹr])/g;
    if (/(^|[^s])[td][ɹr]/.test(y))
      out.push({ id: 'tr.dr', tag: 'tʃr/dʒr', acc: 'am au', note: 'tr/dr terdengar seperti chr/jr', edit: function (P, i) { P[i] = P[i].replace(TD, function (m, sp, c) { return sp ? m : (c === 't' ? 'tʃ' : 'dʒ'); }); } });
    if (BELUM_TERVERIFIKASI && (/st[ɹr]/.test(y) || k === 'australia' || k === 'australian'))
      out.push({ id: 'str', tag: 'ʃtr', acc: 'au', note: 'str mendekati “shtr”', edit: function (P, i) { P[i] = P[i].replace(/s([ˈˌ]?)t(?=[ɹr])/g, 'ʃ$1t'); } });
    if (/[tdsz][ˈˌ]?j(?=[uʊ])/.test(x) && !/^(mis|dis)/.test(k))
      out.push({ id: 'yod.word', tag: 'tʃ/dʒ', acc: 'au', note: 't, d, s, z + y melebur (aksen Australia)', edit: function (P, i) { P[i] = P[i].replace(/([tdsz])([ˈˌ]?)j(?=[uʊ])/g, function (m, c, t) { return t + { t: 'tʃ', d: 'dʒ', s: 'ʃ', z: 'ʒ' }[c]; }); } });
    if (/nt(?:ə|ɚ|i(?!ː))/.test(x))
      out.push({ id: 'elis.nt', tag: 'nt→n', acc: 'am au', note: 't setelah n sering hilang', edit: function (P, i) { P[i] = P[i].replace(/nt(?=(?:ə|ɚ|i(?!ː)))/g, 'n'); } });
    if (DROP.hasOwnProperty(k))
      out.push({ tag: 'ə̸', id: 'elis.schwa', note: 'satu vokal lemah di tengah “' + k + '” sering hilang', edit: function (P, i) { P[i] = P[i].replace(DROP[k], ''); } });
    return out;
  }

  /* Australia (non-rhotic): r hanya dibunyikan sebelum vokal. Berlaku di semua tingkat karena ini ciri aksen, bukan ciri bicara cepat.
     Sebelum vokal di kata berikutnya, r muncul lagi (linking r); di tingkat Lanjut juga bisa muncul r sisipan (law and order). */
  var VOW = '[aeiouæɑɒɔəɛɜɪʊʌɐ]';
  var R_CODA = new RegExp('(' + VOW + 'ː?)[ɹr](?![ˈˌ.]?' + VOW + ')', 'g');
  function noR(v) { return /[ɑɔɜɛ]$/.test(v) ? v + 'ː' : /[ɪʊ]$/.test(v) ? v + 'ə' : v; }     // car → kɑː, here → hɪə
  function dropR(s) { return s.replace(R_CODA, function (m, v) { return v.length > 1 ? v : noR(v); }); }
  function australia(P, O, W, has, chg, notes, lv) {
    var i, j, dropped = false;
    for (i = 0; i < P.length; i++) {
      if (!has[i] || !P[i]) continue;
      var tail = (P[i].match(/(?:‿| \|)$/) || [''])[0];
      var core = P[i].slice(0, P[i].length - tail.length).replace(/ɝː?/g, 'ɜːɹ').replace(/ɚ/g, 'əɹ');
      for (j = i + 1; j < P.length && !P[j]; j++) {}
      var link = tail !== ' |' && !PAUSE.test(W[i]) && j < P.length && has[j] && new RegExp('^[ˈˌ]?' + VOW).test(P[j]);
      var spelled = /re?[^a-z]*$/i.test(W[i]), hadR = /[ɹr]$/.test(core);
      if (hadR) core = core.slice(0, -1);
      if (hadR && /i$/.test(core)) core = core.slice(0, -1) + 'ɪə';
      var out = dropR(core).replace(/iə(?=$|[^aeiouæɑɒɔəɛɜɪʊʌɐ])/g, 'ɪə'), lost = out !== core || (hadR && !link);
      if (hadR && !link) out = noR(out);
      if (link && (hadR || spelled)) {
        out += 'ɹ';
        if (!notes[i].some(function (o) { return o.r && o.r.id === 'link.r'; }) && !/[ɹr]$/.test(ipa(O[i])))
          notes[i].push({ t: W[i] + ' ' + W[j] + ': r muncul sebelum vokal', r: meta({ id: 'link.r' }) });
      } else if (link && lv >= 3 && !WEAK.hasOwnProperty(W[i].toLowerCase().replace(/[^a-z]/g, '')) && /(?:ɔ|ɑ|ɜ|ə|ɪə|eə)$/.test(ipa(O[i])) && /[ɔɑɜə]ː?$/.test(out)) {
        out += 'ɹ';
        notes[i].push({ t: W[i] + ' ' + W[j] + ': disisipi bunyi r', r: meta({ id: 'link.ir' }) });
      }
      if (lost && !dropped) { dropped = true; notes[i].push({ t: 'r hanya dibunyikan sebelum vokal', r: meta({ id: 'nonrhotic' }) }); }
      if (lv >= 3) {                                     // l di akhir suku → mirip ʊ, kecuali sebelum vokal
        var before = out;
        out = out.replace(/l(?![ˈˌ.]?(?:[aeiouæɑɒɔəɛɜɪʊʌɐjl]))/g, function (m, at, str) {
          return at === 0 || str[at - 1] === 'ʊ' || str[at - 1] === 'ə' || /ɔː$/.test(str.slice(0, at)) || (link && at === str.length - 1) ? m : 'ʊ';
        });
        if (out !== before) notes[i].push({ t: W[i] + ': l di akhir suku terdengar mirip /ʊ/', r: meta({ id: 'l.vocal' }) });
      }
      out += tail;
      if (out !== P[i]) { P[i] = out; chg[i] = true; }
    }
    for (i = 0; i < P.length; i++) {
      if (!has[i] || !P[i]) continue;
      var au = vokalAU(P[i], W[i], O[i]);
      if (au !== P[i]) { P[i] = au; chg[i] = true; if (!notes.some(function (l) { return l.some(function (o) { return o.v; }); })) notes[i].push({ t: 'vokal disesuaikan ke aksen Australia', v: true, r: { conf: 'm' } }); }
    }
  }

  /* vokal Australia (Harrington, Cox & Evans); hanya untuk baris connected speech */
  var AUV = { 'ɛə':'eː', 'eə':'eː', 'eɪ':'æɪ', 'aɪ':'ɑe', 'ɔɪ':'oɪ', 'aʊ':'æɔ', 'oʊ':'əʉ', 'əʊ':'əʉ', 'uː':'ʉː', 'u':'ʉ', 'ʌ':'ɐ', 'ɛː':'eː', 'ɛ':'e', 'ɒ':'ɔ', 'ɔː':'oː', 'ɔ':'oː' };
  var BATH = /^(ask(s|ed|ing)?|after(noon|wards)?|last(ed|s)?|past|fast(er|est)?|paths?|bath(room)?s?|class(es|room)?|glass(es)?|grass|pass(ed|es|ing)?|answer(s|ed|ing)?|cant|half|laugh(s|ed|ing|ter)?|aunt|castle|basket|master)$/;
  /* kata yang bunyinya memang berbeda di Australia */
  var YOD = { tuesday: 'ˈtʃʉːzdæɪ', tuesdays: 'ˈtʃʉːzdæɪz', knew: 'njʉː', new: 'njʉː', news: 'njʉːz', due: 'dʒʉː', tube: 'tʃʉːb', tubes: 'tʃʉːbz', tune: 'tʃʉːn', student: 'ˈstʃʉːdənt', assume: 'əˈsjʉːm', assuming: 'əˈsjʉːmɪŋ', during: 'ˈdʒʉəɹɪŋ' };
  var LEX = { area: 'ˈeːɹɪə', youre: 'joː', hurry: 'ˈhɐɹi', worry: 'ˈwɐɹi', tomato: 'təˈmɐːɾəʉ', tomatoes: 'təˈmɐːɾəʉz', banana: 'bəˈnɐːnə', bananas: 'bəˈnɐːnəz', data: 'ˈdɐːɾə', vase: 'vɐːz' };
  var PALM = /^(father|palm|calm|spa|drama|pasta|llama|ma|pa)s?$/;
  function vokalAU(v, word, asal) {
    var rr = /(w|qu)ar|orr|arr(?!ed|ing)/.test(word.toLowerCase()), flag = [], n = 0;
    String(asal).replace(/ɑː?/g, function (m, at, str) { flag.push(m === 'ɑː' || /^[rɹ]/.test(str.slice(at + m.length))); return m; });
    var k = word.toLowerCase().replace(/[^a-z]/g, '');
    var bersih = word.replace(/[^A-Za-z.]/g, ''), akhir = / \|$/.test(v) ? ' |' : '';
    if (/^U\.?S\.?$/.test(bersih)) return 'jʉːˈes' + akhir;
    if (/^a\.m\.?$/i.test(bersih)) return 'æɪˈem' + akhir;
    if (YOD.hasOwnProperty(k)) return YOD[k] + (/ \|$/.test(v) ? ' |' : '');
    if (LEX.hasOwnProperty(k)) return LEX[k] + (/ \|$/.test(v) ? ' |' : '');
    var palm = PALM.test(k);
    if (BATH.test(k)) v = v.replace(/æ/, 'ɐː');
    return v.replace(/ɑː|ɑ|eɪ|aɪ|ɔɪ|aʊ|oʊ|əʊ|uː|u|ʌ|ɛə|eə|ɛː|ɛ|ɒ|ɔː|ɔ/g, function (m) {
      if (m.charAt(0) === 'ɑ') return palm || (!asal && m === 'ɑː') || (flag[n++] && !rr) ? 'ɐː' : 'ɔ';
      return AUV[m];
    });
  }

  /* 1) samakan IPA dasar ke satu aksen (am / br) sebelum aturan lain */
  function normAccent(v, word) {
    return normAsli(v.replace(/r/g, 'ɹ').replace(/ɚɹ(?![ˈˌ]?[aeiouæɑɒɔəɛɜɪʊʌ])/g, 'ɚ'), word).replace(/ɹ/g, 'r');
  }
  function normAsli(v, word) {
    var k = word.toLowerCase().replace(/[^a-z]/g, ''), sp = word.toLowerCase().replace(/[^a-z]+$/, '');
    if (ACC === 'am' || ACC === 'au') v = v.replace(/\(ɹ\)/g, 'ɹ');
    if (ACC === 'am') {
      if (/^we['’]re\b/i.test(word)) v = v.replace(/ɪə/, 'ɪɹ');
      v = v.replace(/əʊ/g, 'oʊ').replace(/ɒ/g, 'ɑ').replace(/ɜː(?![ɹr])/g, 'ɝ');
      v = v.replace(/ɛəɹ/g, 'ɛɹ');
      // r setelah vokal yang di IPA Inggris tidak ditulis (dilihat dari ejaan)
      if (/^sure/.test(k)) v = v.replace(/ʃ(?:ɔː|ʊə)(?!ɹ)/, 'ʃʊɹ');
      if (/(are|air|ear|ere|eir)/.test(k)) v = v.replace(/ɛə(?!ɹ)/, 'ɛɹ');
      if (/(ere|ier|eir)/.test(k)) v = v.replace(/ɪə(?!ɹ)/, 'ɪɹ');
      if (/(ure|our|oor)/.test(k)) v = v.replace(/ʊə(?!ɹ)/, 'ʊɹ');
      if (/^that['’]s\b/i.test(word)) v = v.replace(/ðət/, 'ðæt');
      if (/(ear|eer)s?$/.test(sp)) v = v.replace(/ɪə(?!ɹ)/, 'ɪɹ');
      v = v.replace(/tj[ʊə]/g, 'tʃə').replace(/dj[ʊə]/g, 'dʒə');   /* unfortunately, education */
      if (BATH.test(k) || /^(chances?|danc(e|es|ed|ing|er)|glance|advanced?|france|branch(es)?|examples?|samples?|plants?|demand|command|rather|staff|tasks?)$/.test(k)) v = v.replace(/ɑː/, 'æ');
      else if (/ar/.test(k)) v = v.replace(/ɑː(?!\.?[ɹr])/, 'ɑɹ');
      if (/(or|ar|our|oor)/.test(k)) v = v.replace(/ɔː(?!\.?[ɹr])/, 'ɔɹ');
      if (/(er|or|ar|ur)s?$/.test(sp)) v = v.replace(/əː?(?=z?$)/, 'ɚ');
      v = v.replace(/ː/g, '');
      if (k === 'there') v = v.replace(/ðəɹ/, 'ðɛɹ');
      if (/^(worry|hurry)/.test(k)) v = v.replace(/ʌ\.?ɹ/, 'ɝ');
      v = v.replace(/\([td]\)/g, '');
      v = v.replace(/a(?![ɪʊ̯])/g, 'æ');   /* magic: a Inggris = æ */
      if (/^(long|wrong|song|strong)/.test(k)) v = v.replace(/ɑŋ/, 'ɔŋ');
      v = v.replace(/\(ɪ\)/g, '');                 /* fam(ɪ)ly */
      v = v.replace(/(^|[^a])ʊə\.?ɹ/g, '$1ʊɹ');              /* curious */
      if (/ures?$/.test(sp)) v = v.replace(/ə(?=z?$)/, 'ɚ');   /* creatures */
      if (k === 'his') v = v.replace(/^([ˈˌ]?)ɪz/, '$1hɪz');
      v = v.replace(/ä/g, 'a');
      v = v.replace(/([ˈˌ][tdn])j(?=u)/g, '$1');            /* new, opportunity: tanpa y */
      if (/(er|or|ar|ur)s?$/.test(sp)) v = v.replace(/əɹ(?=z?$)/, 'ɚ');   /* major, another */
      if (/^opportunit/.test(k)) v = v.replace(/pəˈ/, 'pɚˈ');
      v = v.replace(/ɑj/g, 'aɪ');                        /* find */
      if (/^horr/.test(k)) v = v.replace(/ɑɹ/, 'ɔɹ');    /* horror */
      v = v.replace(/ɹ̯/g, 'ɹ').replace(/ɹ\.?ɹ/g, 'ɹ');      /* here, parents */
      if (/^Dr\.$/.test(word)) v = 'ˈdɑktɚ';
      if (/under|inter|other|after|over/.test(k)) v = v.replace(/(ʌnˈ?d|ɪnˈ?t|ʌˈ?ð|æfˈ?t|oʊ̯?\.?v)ə(?!ɹ)/, '$1ɚ');
      if (k === 'vocabulary') v = v.replace(/lə\.?ɹi/, 'lɛɹi');
      if (k === 'concert') v = 'ˈkɑnsɚt';
      if (k === 'our') v = v.replace(/aʊəɹ?/, 'aʊɚ');
    } else if (ACC === 'br') {
      v = v.replace(/oʊ/g, 'əʊ').replace(/ɾ/g, 't').replace(/ɝː?/g, 'ɜː').replace(/ɚ/g, 'ə');
      if (BATH.test(k)) v = v.replace(/æ/, 'ɑː');
      v = dropR(v);
    }
    return v;
  }
  /* 5) cek akhir: suku kata hilang lebih dari satu, atau tanda tekanan hilang */
  /* angka dan singkatan tidak ada di kamus: eja supaya tidak hilang dari kalimat */
  var ONES = 'zˈiɹoʊ wˈʌn tˈu θɹˈi fˈɔɹ fˈaɪv sˈɪks sˈɛvən ˈeɪt nˈaɪn tˈɛn ɪlˈɛvən twˈɛlv θɝtˈin fɔɹtˈin fɪftˈin sɪkstˈin sɛvəntˈin eɪtˈin naɪntˈin'.split(' ');
  var TENS = '_ _ twˈɛnti θˈɝti fˈɔɹti fˈɪfti sˈɪksti sˈɛvənti ˈeɪti nˈaɪnti'.trim().split(' ');
  var UNIT = { ft: ['fˈʊt', 'fˈiːt'], km: ['kəlˈɑmətɚ', 'kəlˈɑmətɚz'], mph: ['mˈaɪlz pɚ ˈaʊɚ', 'mˈaɪlz pɚ ˈaʊɚ'], lb: ['pˈaʊnd', 'pˈaʊndz'] };
  function num(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
    var u = n < 1000 ? [100, 'hˈʌndɹəd'] : n < 1e6 ? [1000, 'θˈaʊzənd'] : [1e6, 'mˈɪljən'];
    return num(Math.floor(n / u[0])) + ' ' + u[1] + (n % u[0] ? ' ' + num(n % u[0]) : '');
  }
  function eja(word, prev) {
    var t = word.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''), k = t.toLowerCase(), br = ACC === 'br' || ACC === 'au', m;
    if ((m = word.match(/^\W*\$(\d[\d,]*)\W*$/))) { var d1 = +m[1].replace(/,/g, ''); return num(d1) + (d1 === 1 ? (br ? ' ˈdɒlə' : ' ˈdɑlɚ') : (br ? ' ˈdɒləz' : ' ˈdɑlɚz')); }
    if ((m = word.match(/^\W*(\d[\d,]*)%/))) return num(+m[1].replace(/,/g, '')) + (br ? ' pəˈsɛnt' : ' pɚˈsɛnt');
    if (/^(WWE|WWF|IMHO|IHO)$/.test(t)) { var EJ = { W: 'ˈdʌbəlju', E: 'ˈi', I: 'ˈaɪ', M: 'ˈɛm', H: 'ˈeɪtʃ', O: br ? 'ˈəʊ' : 'ˈoʊ' }; return t.split('').map(function (c) { return EJ[c]; }).join(' '); }
    var LAIN = { pestle: ['ˈpɛsəl'], peppercorns: ['ˈpɛpɚˌkɔɹnz', 'ˈpɛpəˌkɔːnz'], profiterole: ['pɹəˈfɪtəˌɹoʊl', 'pɹəˈfɪtəˌɹəʊl'], parasol: ['ˈpɛɹəˌsɔl', 'ˈpæɹəˌsɒl'], vocab: ['ˈvoʊkæb', 'ˈvəʊkæb'], vlog: ['vlɑɡ', 'vlɒɡ'], goblets: ['ˈɡɑbləts', 'ˈɡɒbləts'], stripey: ['ˈstɹaɪpi'], peasy: ['ˈpizi'], oo: ['ˈu', 'ˈuː'], toasty: ['ˈtoʊsti', 'ˈtəʊsti'], zesty: ['ˈzɛsti'], cheeseboard: ['ˈtʃizˌbɔɹd', 'ˈtʃiːzˌbɔːd'], extractor: ['ɪkˈstɹæktɚ', 'ɪkˈstɹæktə'], hitten: ['ˈhɪʔn̩'], geeking: ['ˈɡikɪŋ', 'ˈɡiːkɪŋ'], relatable: ['ɹɪˈleɪtəbəl'], phrasal: ['ˈfɹeɪzəl'], contaminados: ['kɑntɑmɪˈnɑdoʊs'], contamin: ['kənˈtæmɪn'], cuz: ['kəz'] };
    if (LAIN.hasOwnProperty(k)) return LAIN[k][br && LAIN[k][1] ? 1 : 0];
    if ((m = word.match(/^\W*(\d+)°/))) return num(+m[1]) + (br ? ' dɪˈɡriːz' : ' dɪˈɡriz');
    if ((m = t.match(/^([2-9])0['’]?s$/))) return TENS[+m[1]].replace(/i$/, 'iz');
    if (/^(at|around|by|until)$/i.test(prev || '') && (m = t.match(/^(1[0-2]|[1-9])([0-5]\d)$/)) && +m[2] >= 10) return num(+m[1]) + ' ' + num(+m[2]);
    if ((m = t.match(/^([1-9]\d?)-day$/i))) return num(+m[1]) + ' ˈdeɪ';
    var TAMBAHAN = { dr: 'ˈdɑktɚ', mr: 'ˈmɪstɚ', mrs: 'ˈmɪsɪz', pregnancies: 'ˈpɹɛɡnənsiz', refers: 'ɹɪˈfɝz', families: 'ˈfæmliz', alberto: 'ælˈbɛɹtoʊ', luca: 'ˈlukə', levels: 'ˈlɛvəlz', glistening: 'ˈɡlɪsənɪŋ', sideways: 'ˈsaɪdweɪz', gabriel: 'ˈɡeɪbɹiəl', bedroom: 'ˈbɛdɹuːm', bedrooms: 'ˈbɛdɹuːmz', bathroom: 'ˈbæθɹuːm', bathrooms: 'ˈbæθɹuːmz' };   // tambah di sini kalau ada kata tanpa IPA
    if (TAMBAHAN.hasOwnProperty(k)) return TAMBAHAN[k];
    if (/^([A-Z]\d|[BCDFGHJKLMNPQRSTVWXZ]{2,4})$/.test(t)) {
      var HURUF = { B: 'bˈi', C: 'sˈi', D: 'dˈi', F: 'ˈɛf', G: 'dʒˈi', H: 'ˈeɪtʃ', J: 'dʒˈeɪ', K: 'kˈeɪ', L: 'ˈɛl', M: 'ˈɛm', N: 'ˈɛn', P: 'pˈi', Q: 'kjˈu', R: br ? 'ˈɑː' : 'ˈɑɹ', S: 'ˈɛs', T: 'tˈi', V: 'vˈi', W: 'dˈʌbəlju', X: 'ˈɛks', Z: 'zˈi', A: 'ˈeɪ', E: 'ˈi', I: 'ˈaɪ', O: 'ˈoʊ', U: 'jˈu' };
      var hasil = t.split('').map(function (c) { return /\d/.test(c) ? ONES[+c] : HURUF[c]; });
      if (hasil.every(Boolean)) return hasil.join(' ');
    }
    if (UNIT.hasOwnProperty(k) && /\d/.test(prev || '')) return UNIT[k][/^\D*1\D*$/.test(prev) ? 0 : 1];
    if (!/^(\d{1,3}(,\d{3})+|\d+)$/.test(t)) return '';
    if (/^(19|20)\d\d$/.test(t)) {   // tahun: 2025 = twenty twenty-five
      var d = +t.slice(2), a2 = +t.slice(0, 2);
      if (t >= '2000' && t <= '2009') return num(+t);
      return num(a2) + ' ' + (d === 0 ? 'hˈʌndɹəd' : d < 10 ? 'ˈoʊ ' + num(d) : num(d));
    }
    var n = +t.replace(/,/g, '');
    if (n >= 1e9 || /^0\d/.test(t) || (t.length === 4 && n >= 1100 && n < 2100)) return '';   // kemungkinan tahun/kode: jangan ditebak
    return num(n).replace(/(^| )([^ˈ ]*)ˈ/g, '$1ˈ$2');
  }
  function syl(s) { return (String(s).match(/[aeiouæɑɒɔəɚɛɜɝɪʊʉʌɐ]+|̩/g) || []).length; }
  function rusak(base, out) { return syl(base) - syl(out) > 1 || (base.indexOf('ˈ') >= 0 && out.indexOf('ˈ') < 0); }

  var NAMA = ['', ': Dasar', ': Menengah', ': Lanjut'];
  function tingkat(note) {
    if (/hilang/.test(note)) return 3;
    if (/lemah|menyambung ke vokal|disisipi|dibaca sekali|jeda|“of”/.test(note)) return 1;
    return /flap|melebur jadi|diringkas/.test(note) ? 2 : 3;
  }
  function pick(r, lv) {                                            // aturan yang sesuai tingkat, atau versi sederhananya
    if (!r) return null;
    if ((!r.acc || r.acc.split(' ').indexOf(ACC) >= 0) && (r.lv || tingkat(r.note)) <= lv) return r;
    return r.alt ? meta({ id: r.altId, note: r.altNote, edit: r.alt }) : null;
  }
  function tryEdit(P, i, edit) {                                    // 0 = tidak berubah, bit 1 = kata i, bit 2 = kata i+1
    var Q = P.slice(); if (i + 1 >= Q.length) Q.push(''); edit(Q, i);
    var m = (Q[i] !== P[i] ? 1 : 0) | (i + 1 < P.length && Q[i + 1] !== P[i + 1] ? 2 : 0);
    if (m) { P[i] = Q[i]; if (i + 1 < P.length) P[i + 1] = Q[i + 1]; }
    return m;
  }

  var list = document.getElementById('list'), lv = 0, on = false, timer, mo;
  try { lv = +localStorage.getItem('uk-cs') || 0; } catch (e) {}
  lv = lv >= 1 && lv <= 3 ? lv : 0; on = lv > 0;
  function text(w, tag) { var e = w.querySelector(tag); return e ? e.textContent.trim() : ''; }

  /* IPA asli disimpan di data-ipa0; data-ipa1 = yang terakhir kita tulis (kalau aplikasi mengganti isinya, anggap itu IPA asli yang baru) */
  function orig(w) {
    var e = w.querySelector('i'); if (!e) return null;
    var cur = e.textContent;
    if (e.hasAttribute('data-ipa1') && e.getAttribute('data-ipa1') === cur) return e.getAttribute('data-ipa0');
    e.removeAttribute('data-ipa0'); e.removeAttribute('data-ipa1'); e.classList.remove('csi');
    return cur;
  }
  function paint(w, o, val, changed) {
    var e = w.querySelector('i'); if (!e) return;
    if (changed) {
      var v = val || '\u00a0';
      e.textContent = v; e.setAttribute('data-ipa0', o); e.setAttribute('data-ipa1', v); e.classList.add('csi');
    } else {
      if (e.hasAttribute('data-ipa1')) e.textContent = o;
      e.removeAttribute('data-ipa0'); e.removeAttribute('data-ipa1'); e.classList.remove('csi');
    }
  }

  /* IPA dasar tidak disentuh: hanya mengembalikan kalau sebelumnya ditulis ulang (mode lama) */
  function paintBase(w, o) {
    var e = w.querySelector('i'); if (!e) return;
    if (e.hasAttribute('data-ipa1')) e.textContent = o;
    e.removeAttribute('data-ipa0'); e.removeAttribute('data-ipa1'); e.classList.remove('csi');
  }
  var CONF = { h: ['tinggi', 'cf-h'], m: ['sedang', 'cf-m'], a: ['cek audio', 'cf-a'] };
  var CONFTIP = 'Tinggi = konteks kuat. Sedang = tergantung kecepatan, tekanan, dan gaya bicara. Cek audio = tidak bisa dipastikan dari teks.';
  /* tombol More/Less: keterangan disembunyikan sampai diminta */
  function moreBtn(target) {
    var b = document.createElement('button'), open = target.classList.contains('open');
    b.type = 'button'; b.className = 'csmore'; b.textContent = open ? 'Less' : 'More'; b.setAttribute('aria-expanded', String(open));
    b.addEventListener('click', function (e) {
      e.stopPropagation();   /* jangan ikut memutar baris */
      var o = target.classList.toggle('open');
      b.firstChild.data = o ? 'Less' : 'More'; b.setAttribute('aria-expanded', String(o));
    });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });
    return b;
  }
  function renderCsr(box, P, has, notes, W) {
    var real = [], i, main = document.createElement('div'), d = document.createElement('div'), h = document.createElement('div'),
        ul = document.createElement('ul'), f = document.createElement('div');
    for (i = 0; i < P.length; i++) {
      if (has[i]) { if (P[i]) real.push(P[i]); continue; }
      var k = (W[i] || '').toLowerCase().replace(/[^a-z0-9]/g, '');   /* tanpa IPA: jangan sampai kalimat terpotong */
      if (k) real.push(WEAK.hasOwnProperty(k) ? (ACC === 'am' ? WEAK[k].am : WEAK[k].o) : W[i]);
    }
    main.className = 'csm'; main.textContent = '[' + real.join(' ').replace(/‿ /g, '‿').replace(/\./g, '').replace(/[\s|]+$/, '') + ']';
    d.className = 'csd'; h.className = 'csh'; h.textContent = 'Connected speech · Aksen ' + ACCNAMA[ACC];
    notes.forEach(function (o) {
      var li = document.createElement('li'), c = CONF[(o.r && o.r.conf) || 'm'], b = document.createElement('span');
      li.appendChild(document.createTextNode(o.t + ' '));
      b.className = 'cf ' + c[1]; b.textContent = c[0]; b.title = CONFTIP; li.appendChild(b);
      if (o.r && o.r.varian) { var sm = document.createElement('small'); sm.textContent = 'Alternatif: ' + o.r.varian; li.appendChild(sm); }
      ul.appendChild(li);
    });
    f.className = 'csf'; f.textContent = 'Verifikasi audio: belum. Ini salah satu kemungkinan realisasi kasual, bukan satu-satunya pengucapan yang benar.';
    d.appendChild(h); d.appendChild(ul); d.appendChild(f);
    box.textContent = ''; box.appendChild(main); if (notes.length) { box.appendChild(moreBtn(box)); box.appendChild(d); }
  }

  function kunci(w) { return String(w || '').toLowerCase().replace(/[^a-z'’]/g, ''); }
  function kata(line, akhir) {   // kata pertama / terakhir baris tetangga
    if (!line || !line.matches('.line:not(.music)')) return '';
    var ws = line.querySelectorAll('.ws > .w'); return ws.length ? text(ws[akhir ? ws.length - 1 : 0], 'b') : '';
  }

  function jedaWajar(a, b, c) {   // "what if", "are so powerful", "but when" bukan jeda
    a = kunci(a); b = kunci(b); c = kunci(c || '');
    if (b === 'if') return !/^(what|see|ask|know|wonder|but)$/.test(a);
    if (b === 'so') return /^(i|im|ive|you|youre|we|were|he|she|it|its|they|theyre|there|theres|this|that|thats|if|now|the)$/.test(c.replace(/['’]/g, ''));
    if (b === 'when') return !/^(but|and|so)$/.test(a);
    return true;
  }
  function akhiranS(word, kamus) {   // dog's -> IPA "dog" + z / s / ɪz
    var m = kunci(word).match(/^(.+)['’]s$/), d = m && kamus[m[1]];
    if (!d) return '';
    return d + (/(?:s|z|ʃ|ʒ)$/.test(d) ? 'ɪz' : /(?:p|t|k|f|θ)$/.test(d) ? 's' : 'z');
  }

  /* IPA biru (di bawah kata) ikut aksen Amerika / Inggris, tanpa aturan sambung */
  function dasar(raw, word, prev, kamus) {
    if ((ACC !== 'am' && ACC !== 'br' && ACC !== 'au') || /^\[|\]\W*$/.test(word)) return raw;
    var c = clean(raw) || kamus[kunci(word)] || eja(word, prev) || akhiranS(word, kamus);
    if (!c) return raw;
    if (word === 'I' && c === 'ə') c = 'aɪ';
    if (ACC === 'am' && /['’]s[^A-Za-z]*$/.test(word) && !/[szʃʒ]$/.test(c)) c += /[ptkfθ]$/.test(c) ? 's' : 'z';
    var v = normAccent(c, word).replace(/\(ə\.?\)/g, '').replace(/\(ɹ\)/g, '');
    if (ACC === 'au') v = vokalAU(dropR(v.replace(/ɚ/g, 'ə').replace(/oʊ/g, 'əʊ')), word, c);
    return v === raw ? raw : v;
  }

  var KMS = {}, DIMINTA = {}, BERKAS = { am: 'dict/cmudict-us.json', br: 'dict/ipadict-uk.json', au: 'dict/ipadict-uk.json' };
  function cmuMuat() {
    var a = ACC; if (!BERKAS[a] || DIMINTA[a]) return; DIMINTA[a] = true;
    fetch(BERKAS[a]).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { KMS[a] = j; apply(); }).catch(function (e) { console.warn('Kamus tidak dimuat:', e); });
  }
  function cmuIpa(word) {
    var k = String(word || '').replace(/’/g, "'").replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
    var D = KMS[ACC]; if (!D || (k.length > 1 && k === k.toUpperCase())) return null;          // singkatan dibiarkan
    if (/\d/.test(word)) return null;                                   // "40s" jangan jadi huruf "s"
    k = k.toLowerCase();
    var ada = function (x) { return Object.prototype.hasOwnProperty.call(D, x) ? D[x] : null; };
    if (ACC === 'am' && k === 'putting') return 'ˈpʊtɪŋ';
    if (ACC === 'am' && k === 'beyond') return 'bɪˈjɑnd';
    if (k === 'cuz') return 'kəz';
    if (ada(k)) return ada(k);
    var bagian = k.split('-').map(ada);
    return bagian.length > 1 && bagian.every(Boolean) ? bagian.join('') : null;
  }
  function apply() {
    list = document.getElementById('list'); if (!list) return;
    if (mo) mo.disconnect();
    var en = /^en/i.test(window.LESSON_LANG || 'en'), btn = document.getElementById('bCs'), act = on && en;
    if (btn) { btn.hidden = !en; btn.setAttribute('aria-pressed', String(on)); btn.lastChild.textContent = 'Connected speech' + NAMA[lv]; }
    var ab = document.getElementById('bCsAcc');
    if (ab) { ab.hidden = !en; ab.lastChild.textContent = 'Aksen: ' + ACCNAMA[ACC]; }
    var vb = document.getElementById('bCsView');
    if (vb) { vb.hidden = !(en && on); vb.lastChild.textContent = 'Tampilan: ' + VIEWNAMA[VIEW]; }
    list.classList.toggle('cs', act);
    var KAMUS = Object.create(null);   // IPA kata yang sama di bagian lain pelajaran ini
    list.querySelectorAll('.line:not(.music) .ws > .w').forEach(function (w) {
      var k = kunci(text(w, 'b')), v = clean(orig(w)); if (k && v && !/\d/.test(text(w, 'b')) && !KAMUS[k]) KAMUS[k] = v;
    });
    list.querySelectorAll('.line:not(.music)').forEach(function (line) {
      var ws = line.querySelectorAll('.ws > .w'), n = ws.length, O = [], P = [], W = [], has = [], chg = [], Np = [], Ns = [], rp = [], absorbed = [], first = [], i;
      var R = [];
      for (i = 0; i < n; i++) {
        R[i] = orig(ws[i]);
        O[i] = orig(ws[i]); has[i] = O[i] !== null; if (!has[i]) O[i] = '';
        if (en && BERKAS[ACC]) { cmuMuat(); var c = has[i] && cmuIpa(text(ws[i], 'b')); if (c) O[i] = c; }
        W[i] = text(ws[i], 'b'); if (/^\W*putting\W*$/i.test(W[i])) O[i] = O[i].replace('pʌt', 'pʊt'); if (/^\W*U\.?S\.?\W*$/.test(W[i])) O[i] = ACC === 'br' || ACC === 'au' ? 'juːˈɛs' : 'juˈɛs'; P[i] = clean(O[i]); chg[i] = false; Np[i] = []; Ns[i] = [];
        if (act && !P[i]) { P[i] = cmuIpa(W[i]) || (/\d/.test(W[i]) ? '' : KAMUS[kunci(W[i])]) || eja(W[i], W[i - 1]) || akhiranS(W[i], KAMUS); has[i] = !!P[i]; }
        if (act && /['’]s[^A-Za-z]*$/.test(W[i]) && P[i] && !/[szʃʒ]$/.test(P[i])) { P[i] += /[ptkfθ]$/.test(P[i]) ? 's' : 'z'; chg[i] = true; }
        if (act && W[i] === 'I' && P[i] === 'ə') { P[i] = 'aɪ'; O[i] = O[i].replace('ə', 'aɪ'); chg[i] = true; }
      }
      /* kalimat yang berlanjut: kata terakhir baris ikut melihat kata pertama baris berikutnya */
      var nl = line.nextElementSibling, nb = nl && nl.matches('.line:not(.music)') ? nl.querySelector('.ws > .w') : null, lanjutan = nb ? text(nb, 'b') : '';
      var dalamTag = false;
      if (act) for (i = 0; i < n; i++) {
        if (/^\[/.test(W[i])) dalamTag = true;
        if (!dalamTag) continue;
        if (/\]\W*$/.test(W[i])) dalamTag = false;
        P[i] = ''; has[i] = true; absorbed[i] = true; chg[i] = true;
      }
      var B = P.slice();
      if (act) {
        for (i = 0; i < n; i++) if (has[i]) { B[i] = normAccent(P[i], W[i]); if (B[i] !== P[i]) { P[i] = B[i]; chg[i] = true; } }
        if (ACC === 'am') for (i = 1; i < n; i++) {   /* "to use" = kata kerja /juz/, bukan /jus/ */
          if (/^use$/i.test(W[i]) && /^(to|can|will|would|should|could|you|we|they|i)$/i.test(W[i - 1]) && /s$/.test(P[i])) { B[i] = P[i] = P[i].slice(0, -1) + 'z'; chg[i] = true; }
        }
        if (ACC === 'am') for (i = 1; i < n - 1; i++) {   /* get used to = terbiasa, dibaca /just/ */
          if (/^used$/i.test(W[i]) && /^to$/i.test(W[i + 1]) && /^(get|gets|got|getting|gotten)$/i.test(W[i - 1]) && /zd$/.test(P[i])) { B[i] = P[i] = P[i].slice(0, -2) + 'st'; chg[i] = true; }
        }
        for (i = 0; i < n - 1; i++) {                               // 1) kata yang digabung (going to → gonna)
          if (absorbed[i] || !has[i] || !has[i + 1]) continue;
          var S = ACC === 'am' ? B : O;   /* Amerika: aturan sambung membaca IPA yang sudah diamerikakan */
          var r = pick(pair(W[i], S[i], W[i + 1], S[i + 1], W[i + 2] || ''), lv);
          if (r && /^(link|glide|flap)\./.test(r.id) && ACC === 'au' && lv >= 3 && BELUM_TERVERIFIKASI && APH.hasOwnProperty(W[i + 1].toLowerCase().replace(/[^a-z]/g, ''))) r = null;
          if (r && /^(elis\.td|assim\.stop|assim\.sib|same)$/.test(r.id) && i >= 2 && /^(because|but|so|when|if|although|while|which)$/i.test(W[i + 1])) r = null;   /* ada jeda napas: t/d tidak dibuang */
          if (r && r.id === 'red.casual' && /^used$/i.test(W[i]) && /^(is|are|was|were|be|been|being)$/i.test(W[i - 1] || '') && !NOTTO.test((W[i + 2] || '').toLowerCase().replace(/[^a-z]/g, '')) && !/ing\W*$/i.test(W[i + 2] || '')) r = null;
          if (r && r.tag === 'hasta' && /^what$/i.test(W[0])) r = null;
          rp[i] = r;
          if (r && r.merge) { absorbed[i + 1] = true; first[i] = true; }
        }
        var sebelum = kata(line.previousElementSibling, true);      // kata kedua gabungan dari baris sebelumnya
        if (sebelum && n) {
          var x = pick(pair(sebelum, 'ə', W[0], O[0], W[1] || ''), lv);
          var pw = line.previousElementSibling && line.previousElementSibling.querySelector('.ws > .w b');
          if (x && x.tag === 'hasta' && pw && /^what$/i.test(pw.textContent)) x = null;
          if (x && x.merge) { absorbed[0] = true; P[0] = ''; chg[0] = true; Ns[0].push({ t: sebelum + ' ' + W[0] + ': diringkas, bunyinya ada di baris sebelumnya', r: x }); }
        }
        if (n && lanjutan && has[n - 1] && !absorbed[n - 1]) {      // kata pertama gabungan di ujung baris ini
          var sesudah = nl.querySelectorAll('.ws > .w')[1];
          var z = pick(pair(W[n - 1], O[n - 1], lanjutan, 'ə', sesudah ? text(sesudah, 'b') : ''), lv);
          if (z && z.tag === 'hasta' && /^what$/i.test(W[0])) z = null;
          if (z && z.merge) { rp[n - 1] = z; first[n - 1] = true; }
        }
        for (i = 0; i < n; i++) {                                   // 2) aturan per kata: bentuk lemah, flap, vokal hilang
          if (!has[i] || absorbed[i] || first[i]) continue;
          solo(W[i], O[i], W[i + 1] || (i === n - 1 ? lanjutan : ''), W.slice(i + 1, i + 4).concat(i + 4 > n && lanjutan ? [lanjutan] : [])).forEach(function (s) {
            s = pick(s, lv);
            if (s && tryEdit(P, i, s.edit)) { chg[i] = true; Ns[i].push({ t: W[i] + ': ' + s.note, r: s }); }
          });
        }
        for (i = 1; i < n; i++) if (has[i] && /^at$/i.test(W[i]) && /^(are|is|am|was|were)$/i.test(W[i - 1]) && /^and$/i.test(W[i + 1] || lanjutan)) { P[i] = 'æt'; chg[i] = true; }
        if (n && has[n - 1] && !absorbed[n - 1] && /^you$/i.test(W[n - 1]) && /^(for|to|with|of|at)$/i.test(W[n - 2] || '') && (!lanjutan || /^[A-Z]/.test(lanjutan))) { P[n - 1] = ACC === 'am' || ACC === 'neu' ? 'ju' : 'juː'; chg[n - 1] = true; Ns[n - 1] = []; }
        for (i = 0; i < n; i++) {                                   // 3) aturan antar dua kata: sambung, melebur, hilang
          var q = rp[i]; if (!q || !P[i]) continue;   /* kata sudah diserap baris sebelumnya */
          var m = tryEdit(P, i, q.edit);
          if (m & 1) chg[i] = true;
          if (m & 2) chg[i + 1] = true;
          if (m) Np[i].push({ t: W[i] + ' ' + (W[i + 1] || lanjutan) + ': ' + q.note, r: q });
        }
        for (i = 0; i < n; i++) {
          if (!/^and$/i.test(W[i].replace(/[^a-z]/gi, '')) || !/^n(?=‿|$| )/.test(P[i] || '')) continue;
          var dulu = i ? (P[i - 1] || '').replace(/‿$/, '') : '';
          if (!dulu || PAUSE.test(W[i - 1]) || /[aeiouæɑɒɔəɚɛɜɝɪʊʌɐːʲʷ]$/.test(dulu)) {
            P[i] = 'ə' + P[i];
            Ns[i] = [{ t: W[i] + ': “and” dibaca lemah /ən/', r: meta({ id: 'weak' }) }];
          }
        }
        for (i = 0; i < n - 1; i++) {                               // 4) jeda napas
          if (!has[i] || !P[i] || absorbed[i]) continue;
          var stop = PAUSE.test(W[i]);
          if (stop || (i >= 2 && !/^(even|as|and|or|not)$/i.test(W[i]) && /^(because|but|so|when|if|although|while|which)$/i.test(W[i + 1]) && jedaWajar(W[i], W[i + 1], W[i + 2]))) {
            P[i] += ' |'; chg[i] = true; Ns[i].push({ t: 'jeda sebentar setelah “' + W[i] + '”', r: meta({ id: stop ? 'pause.punct' : 'pause.conj' }) });
          }
        }
      }
      if (act) for (i = 0; i < n; i++) {
        var w0 = W[i].toLowerCase().replace(/[^a-z]/g, '');
        if (!has[i] || absorbed[i] || first[i] || WEAK.hasOwnProperty(w0) || !rusak(B[i], P[i])) continue;
        P[i] = B[i] + (/‿$/.test(P[i]) ? '‿' : / \|$/.test(P[i]) ? ' |' : ''); Ns[i] = [];
      }
      if (act && ACC === 'br') for (i = 0; i < n - 1; i++) {   /* linking r */
        if (has[i] && P[i] && P[i + 1] && /re?$/i.test(W[i]) && !/[rɹ]‿?$/.test(P[i]) && !/ \|$/.test(P[i]) && /^[ˈˌ]?[aeiouæɑɒɔəɛɜɪʊʌɐ]/.test(P[i + 1])) { P[i] = P[i].replace(/‿$/, '') + 'ɹ‿'; chg[i] = true; }
      }
      if (act && n === 2 && /^you$/i.test(W[0]) && /[.!?]$/.test(W[1])) P[0] = B[0];   /* kalimat sangat pendek: "you" tetap jelas */
      if (act && ACC === 'au') australia(P, O, W, has, chg, Ns, lv);
      if (act) for (i = 0; i < n; i++) {
        var opt = (P[i] || '').replace(/\(ə\.?\)/g, '').replace(/\(ɹ\)(?=[ˈˌ.]?[aeiouæɑɒɔəɛɜɪʊʌɐ])/g, 'ɹ').replace(/\(ɹ\)(?=[ˈˌ.]?[^ ‿|.ˈˌ])/g, '');
        if (opt !== P[i]) { P[i] = opt; chg[i] = true; }
      }
      if (act && ACC === 'br') for (i = 0; i < n - 1; i++) {    // linking r: "there is", "over above"
        if (/re?[^a-z]*$/i.test(W[i]) && /(?:ə|ɑː|ɔː|ɜː)‿$/.test(P[i] || '')) { P[i] = P[i].slice(0, -1) + 'ɹ‿'; chg[i] = true; }
      }
      if (act) for (i = 0; i < n; i++) {                          // r opsional: hanya dibunyikan sebelum vokal
        if (!/\(ɹ\)/.test(P[i] || '')) continue;
        var vok = !PAUSE.test(W[i]) && /^[ˈˌ]?[aeiouæɑɒɔəɛɜɪʊʌɐ]/.test(P[i + 1] || '');
        P[i] = P[i].replace(/\(ɹ\)/g, vok ? 'ɹ' : ''); chg[i] = true;
      }
      if (act) {                                                  // 5) bunyi yang tersambung ditulis menyatu (kanan ke kiri, supaya rantai ikut menyatu)
        for (i = n - 2; i >= 0; i--) {
          if (/‿$/.test(P[i])) { P[i] = P[i].slice(0, -1) + P[i + 1]; P[i + 1] = ''; chg[i] = true; chg[i + 1] = true; }
        }
        for (i = 0; i < n; i++) P[i] = P[i].replace(/‿/g, '');
      }
      var notes = [];
      for (i = 0; i < n; i++) {
        if (has[i]) {
          if (VIEW === 'inl' && act) paint(ws[i], R[i], P[i], P[i] !== R[i]);
          else if (en) { var D = dasar(O[i], W[i], W[i - 1], KAMUS); paint(ws[i], R[i], D, D !== R[i]); var di = ws[i].querySelector('i'); if (di) di.classList.remove('csi'); }
          else paintBase(ws[i], R[i]);
          var ie = ws[i].querySelector('i'); if (ie) ie.classList.toggle('csb', act && VIEW === 'sep' && chg[i]);
        }
        ws[i].removeAttribute('data-cs');
        notes = notes.concat(Np[i], Ns[i]);
      }
      notes = notes.filter(function (o) { return !(o.r && /^pause\./.test(o.r.id)); });
      var body = line.querySelector('.body'), p = line.querySelector('.csx'), box = line.querySelector('.csr');
      var t = VIEW === 'inl' ? notes.map(function (o) { return o.t; }).join(' · ') : '';
      if (!p && t && body) { p = document.createElement('p'); p.className = 'csx'; body.appendChild(p); }
      var xb = line.querySelector('.csxb'); if (xb) xb.remove();
      if (p) { if (t) { p.textContent = t; xb = moreBtn(p); xb.classList.add('csxb'); p.parentNode.insertBefore(xb, p); } else p.remove(); }
      if (VIEW === 'sep' && act && (notes.length || chg.some(Boolean)) && body) {
        if (!box) { box = document.createElement('div'); box.className = 'csr'; body.appendChild(box); }
        renderCsr(box, P, has, notes, W);
      } else if (box) box.remove();
    });
    if (mo && en) mo.observe(list, { childList: true, subtree: true });
  }
  function later() { clearTimeout(timer); timer = setTimeout(apply, 250); }
  mo = new MutationObserver(later);
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#bCsAcc')) {
      ACC = ACC === 'am' ? 'br' : ACC === 'br' ? 'au' : ACC === 'au' ? 'neu' : 'am';
      try { localStorage.setItem('uk-cs-acc', ACC); } catch (x) {}
      apply(); return;
    }
    if (e.target.closest && e.target.closest('#bCsView')) {
      VIEW = VIEW === 'sep' ? 'inl' : 'sep';
      try { localStorage.setItem('uk-cs-view', VIEW); } catch (x) {}
      apply(); return;
    }
    if (!e.target.closest || !e.target.closest('#bCs')) return;
    lv = (lv + 1) % 4; on = lv > 0; try { localStorage.setItem('uk-cs', String(lv)); } catch (x) {}
    apply();
  });
  // transkrip dirender belakangan oleh #appjs, jadi tunggu sampai barisnya muncul
  var wait = setInterval(function () { if (document.querySelector('#list .line')) { clearInterval(wait); apply(); } }, 300);
  if (typeof module !== 'undefined') module.exports = { pair: pair, solo: solo, apply: apply, setAcc: function (a) { ACC = a; }, setView: function (v) { VIEW = v; }, META: META };
})();
