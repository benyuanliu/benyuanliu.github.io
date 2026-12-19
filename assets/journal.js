/* Shared code for journal.html (reader) and write.html (editor). */
window.J = (() => {
  const OWNER = 'benyuanliu', REPO = 'benyuanliu.github.io', BRANCH = 'main';
  const INDEX = 'journal/entries.json';
  const BOARDS = {
    log:    { zh: '学习日志', en: 'Study log',  c: '#00f6ff', d: 'What I worked on, read and figured out.' },
    notes:  { zh: '笔记',     en: 'Notes',      c: '#ff00e5', d: 'Lecture notes, derivations, paper notes.' },
    dharma: { zh: '物理学子学佛', en: 'Dharma, through a physicist\'s eyes', c: '#ffc861',
              d: '从理论物理学生的视角学习佛教 — reading Buddhist ideas as a theoretical physics student.' }
  };

  // ---------- bytes / base64 ----------
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const utf8 = s => new TextEncoder().encode(s);
  const unutf8 = u8 => new TextDecoder().decode(u8);

  // ---------- crypto (same scheme as the locked About page) ----------
  const ITER = 310000;
  async function key(pw, salt){
    const km = await crypto.subtle.importKey('raw', utf8(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:ITER, hash:'SHA-256'}, km, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
  }
  async function seal(k, u8){ const iv = crypto.getRandomValues(new Uint8Array(12)); const c = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, k, u8)); return {iv:b64(iv), c}; }
  async function open(k, ivB64, u8){ return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:unb64(ivB64)}, k, u8)); }

  // ---------- safe mini-markdown (+ KaTeX if present) ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function inline(t){
    return t
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function md(src){
    const lines = esc(src || '').split(/\r?\n/); let out = '', list = null, para = [];
    const flushP = () => { if (para.length){ out += '<p>' + inline(para.join('<br>')) + '</p>'; para = []; } };
    const flushL = () => { if (list){ out += `</${list}>`; list = null; } };
    for (const l of lines){
      let m;
      if ((m = l.match(/^(#{1,3})\s+(.*)/))){ flushP(); flushL(); const n = m[1].length + 2; out += `<h${n}>${inline(m[2])}</h${n}>`; }
      else if ((m = l.match(/^\s*[-*]\s+(.*)/))){ flushP(); if (list !== 'ul'){ flushL(); out += '<ul>'; list = 'ul'; } out += `<li>${inline(m[1])}</li>`; }
      else if ((m = l.match(/^\s*\d+[.)]\s+(.*)/))){ flushP(); if (list !== 'ol'){ flushL(); out += '<ol>'; list = 'ol'; } out += `<li>${inline(m[1])}</li>`; }
      else if ((m = l.match(/^&gt;\s?(.*)/))){ flushP(); flushL(); out += `<blockquote>${inline(m[1])}</blockquote>`; }
      else if (!l.trim()){ flushP(); flushL(); }
      else { flushL(); para.push(l); }
    }
    flushP(); flushL(); return out;
  }
  function math(el){
    if (window.renderMathInElement) try {
      renderMathInElement(el, {delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}], throwOnError:false});
    } catch(e){}
  }

  // ---------- images: shrink + strip metadata before upload ----------
  async function shrink(file, max = 1800){
    if (!/^image\/(jpeg|png|webp|heic|heif)/.test(file.type)) return file;
    try {
      const bmp = await createImageBitmap(file);
      const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .86));
      return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', {type:'image/jpeg'});
    } catch(e){ return file; }
  }

  const slug = s => (s || 'file').normalize('NFKD').replace(/[^\w.\-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file';
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

  return { OWNER, REPO, BRANCH, INDEX, BOARDS, b64, unb64, utf8, unutf8, key, seal, open, esc, md, math, shrink, slug, today, ITER };
})();
