// Construit une page projet du portfolio v2 (6699936) sur le modèle de la page Buje.
// Utilisé depuis l'éditeur Readymag : window.__buildProject(conf)
window.__buildProject = async function (conf) {
  const ws = RM.constructorRouter.workspace;
  const page = ws.page, pid = page.id;
  if (ws.blocks.some(b => b.model.get('pid') === pid && !['background'].includes(b.model.get('type')))) return 'PAGE NOT EMPTY';
  const tpl = JSON.parse(localStorage.getItem('tpl_p2'));
  const home = JSON.parse(localStorage.getItem('home_media'));
  const src = conf.src ? JSON.parse(localStorage.getItem('src_' + conf.src)) : [];
  const T = id => JSON.parse(JSON.stringify(tpl.find(w => w._id.endsWith(id))));
  const clean = b => { const o = JSON.parse(JSON.stringify(b)); ['_id', '__v', '_z', '_hidden', 'triggers'].forEach(k => delete o[k]); return o; };
  const key = () => Math.random().toString(36).slice(2, 7);

  // ---------- textes ----------
  const baseStyle = T('1a0a').styles[0].inlineStyles;          // style des textes (Inter 8)
  const mk = (w, lines, entityMap) => {                        // lines : [{text, entityRanges}]
    const blocks = lines.map(l => ({ key: key(), text: l.text, type: 'unstyled', depth: 0, entityRanges: l.entityRanges || [], inlineStyleRanges: [], data: {} }));
    w.blocks = blocks;
    w.styles = blocks.map(b => ({ key: b.key, type: 'unstyled', inlineStyles: { styles: b.text.length ? [{ offset: 0, length: b.text.length, styles: baseStyle.keys.map((k, i) => i + ';' + i) }] : [], keys: baseStyle.keys.slice(), values: baseStyle.values.slice() } }));
    w.blocksMeta = blocks.map(b => ({ key: b.key, data: { lineHeight: 9, align: 'align-left', sizesLinkedStatus: true } }));
    w.entityMap = entityMap || {};
    w.h = 9 * blocks.length;
    return w;
  };
  const cap = s => s.toLowerCase().replace(/(^|[\s"(&\-])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase())
    .replace(/\b(By|And|The|Of|De|Read|Full|Feature|Assisted)\b/g, w => w.toLowerCase());
  const isCaps = s => /[A-Z]/.test(s) && s === s.toUpperCase();

  const out = [];
  ['6df7', 'b2ed', '5d0e', 'c59c', '3ba6'].forEach(id => out.push(T(id)));       // titres YEAR, PROJECT, SERVICES, CREDITS, DESCRIPTION
  out.push(mk(T('1a0a'), [{ text: conf.year }]));
  out.push(Object.assign(mk(T('5a11'), [{ text: conf.name }]), { w: 54 }));
  const serv = mk(T('934c'), [{ text: conf.services }]); serv.w = 118; out.push(serv);

  // description
  const srcDesc = src.filter(w => w.type === 'text' && w.x < 100 && w.y > 95 && w.y < 120 && w.blocks && w.blocks.map(b => b.text).join('').length > 40)[0];
  const desc = T('ea4e');
  if (srcDesc && !conf.noDesc) mk(desc, srcDesc.blocks.map(b => ({ text: b.text, entityRanges: b.entityRanges })), srcDesc.entityMap);
  else mk(desc, [{ text: conf.descPlaceholder || 'Description à venir.' }]);
  desc.h = 180; out.push(desc);

  // crédits : paires rôle / nom, les noms passent à la ligne avant la fin de « Bertholone »
  const NAME_W = 138.5;
  await document.fonts.load('400 8px Inter');
  const ctx = document.createElement('canvas').getContext('2d'); ctx.font = '400 8px Inter';
  const wrapCount = s => { if (!s) return 1; let n = 1, line = ''; s.split(' ').forEach(word => { const t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > NAME_W && line) { n++; line = word; } else line = t; }); return n; };
  const srcCred = src.filter(w => w.type === 'text' && w.x >= 640 && w.y > 95 && w.y < 120).sort((a, b) => a.x - b.x);
  let roles = [], names = [], nameMap = {};
  if (srcCred.length === 2 && !conf.noCredits) {
    const R = srcCred[0].blocks, N = srcCred[1].blocks; nameMap = srcCred[1].entityMap || {};
    for (let i = 0; i < Math.max(R.length, N.length); i++) {
      const r = R[i] ? R[i].text : '', nb = N[i] || { text: '' };
      if (!r.trim() && !nb.text.trim()) continue;
      const nt = isCaps(nb.text) ? cap(nb.text) : nb.text;
      names.push({ text: nt, entityRanges: nb.entityRanges || [] });
      roles.push({ text: r });
      for (let k = 1; k < wrapCount(nt); k++) roles.push({ text: '' });   // le rôle suivant s'aligne sous le nom passé à la ligne
    }
  } else { roles = [{ text: 'À compléter' }]; names = [{ text: '' }]; }
  const rolesW = mk(T('5d05'), roles); rolesW.w = 110;
  const namesW = mk(T('4bc9'), names, nameMap); namesW.w = NAME_W; namesW.h = 9 * roles.length;
  out.push(rolesW, namesW);
  const creditsBottom = 31.2 + 9 * roles.length;

  // ---------- visuels ----------
  const heroTop = Math.max(115, Math.ceil(creditsBottom + 20));    // si les crédits sont longs, tout descend
  const dy = heroTop - 115;
  if (dy) { out.forEach(w => { if (w._id && (w._id.endsWith('3ba6'))) w.y += dy; }); desc.y += dy; }
  const hero = home.find(w => w._id.endsWith(conf.hero));
  const heroW = clean(hero); heroW.y = heroTop;

  // autres visuels de l'ancienne page : regroupés (un fond + sa vidéo = un bloc), rangés par lignes, calés à droite, 30 px d'écart
  const items = src.filter(w => ['video', 'picture', 'shape'].includes(w.type) && !w.hidden && w.y > 600 && w.x < 1000 && w.x + w.w > 30);
  items.forEach(w => { if (w.type === 'picture' && w.cropW && w.cropH) { const nw = w.h * w.cropW / w.cropH; if (Math.abs(nw - w.w) > .5) w.w = Math.round(nw * 100) / 100; } });
  const blocks = [];
  items.sort((a, b) => b.w * b.h - a.w * a.h).forEach(w => {
    const ov = blocks.find(B => w.x < B.x1 - 2 && w.x + w.w > B.x0 + 2 && w.y < B.y1 - 2 && w.y + w.h > B.y0 + 2);
    if (ov) { ov.m.push(w); ov.x0 = Math.min(ov.x0, w.x); ov.y0 = Math.min(ov.y0, w.y); ov.x1 = Math.max(ov.x1, w.x + w.w); ov.y1 = Math.max(ov.y1, w.y + w.h); }
    else blocks.push({ m: [w], x0: w.x, y0: w.y, x1: w.x + w.w, y1: w.y + w.h });
  });
  const solid = blocks.filter(B => B.m.some(w => w.type !== 'shape'));
  solid.sort((a, b) => a.y0 - b.y0);
  const rows = [];
  solid.forEach(B => { const r = rows.find(r => Math.abs(r[0].y0 - B.y0) < 15); if (r) r.push(B); else rows.push([B]); });
  let y = heroTop + 475 + 30;
  const media = [];
  rows.forEach(r => {
    r.sort((a, b) => a.x0 - b.x0);
    const total = r.reduce((s, B) => s + (B.x1 - B.x0), 0) + 30 * (r.length - 1);
    let x = 1004 - total, rh = 0;
    r.forEach(B => {
      B.m.forEach(w => { const c = clean(w); c.x = Math.round((x + (w.x - B.x0)) * 100) / 100; c.y = Math.round((y + (w.y - B.y0)) * 100) / 100; delete c.fixed_position; media.push(c); });
      x += (B.x1 - B.x0) + 30; rh = Math.max(rh, B.y1 - B.y0);
    });
    y += rh + 30;
  });
  const lastBottom = media.length ? y - 30 : heroTop + 475;
  const back = T('8594'); back.y = Math.round(lastBottom + 98); out.push(back);

  // ---------- collage ----------
  const before = new Set(ws.blocks.map(b => b.model.id));
  ws.pasteBlocks({ blocks: out.map(clean), mag_num_id: 6699936 });
  await new Promise(r => setTimeout(r, 1500));
  ws.pasteBlocks({ blocks: [heroW], mag_num_id: 6699936 });
  await new Promise(r => setTimeout(r, 1500));
  if (media.length) { ws.pasteBlocks({ blocks: media, mag_num_id: 6686376 }); await new Promise(r => setTimeout(r, 2500)); }
  page.save({ height: Math.round(lastBottom + 98 + 15 + 20) }, { patch: true });
  await new Promise(r => setTimeout(r, 3000));
  // Readymag décale parfois des blocs collés : on remet chaque texte à sa place prévue
  const txt = o => (o.blocks || []).map(b => b.text).join('|');
  let added = ws.blocks.map(b => b.model).filter(m => !before.has(m.id));
  out.forEach(o => { const m = added.find(m => m.get('type') === o.type && txt(m.attributes) === txt(o) && m.get('x') === o.x); if (m && m.get('y') !== o.y) m.save({ y: o.y }, { patch: true }); });
  await new Promise(r => setTimeout(r, 800));
  added = ws.blocks.map(b => b.model).filter(m => !before.has(m.id));
  return { added: added.length, expected: out.length + 1 + media.length, heroTop, creditLines: roles.length, height: Math.round(lastBottom + 133),
    list: added.map(m => m.get('type') + '@' + Math.round(m.get('x')) + ',' + Math.round(m.get('y')) + ' ' + Math.round(m.get('w')) + 'x' + Math.round(m.get('h'))).join(' | ') };
};
'ok';
