// Ajuste une page projet v2 : en-tête version courte / longue + images côte à côte collées
window.__fixProject = async function () {
  const ws = RM.constructorRouter.workspace, pid = ws.page.id;
  const ms = ws.blocks.map(b => b.model).filter(m => m.get('pid') === pid);
  const txt = m => (m.get('blocks') || []).map(b => b.text).join('|');
  const T = ms.filter(m => m.get('type') === 'text' && m.get('y') < 60 && m.get('x') > 300 && m.get('x') < 620);
  const lab = s => T.find(m => txt(m) === s);
  const yearL = lab('YEAR'), projL = lab('PROJECT');
  const vals = T.filter(m => m.get('y') > 28 && m.get('x') < 495).sort((a, b) => a.get('x') - b.get('x'));
  const yearV = vals[0], nameV = vals[1];
  await document.fonts.load('400 8px Inter');
  const c = document.createElement('canvas').getContext('2d'); c.font = '400 8px Inter';
  const nw = c.measureText(txt(nameV)).width;
  const long = nw > 48;                                   // au-delà, le nom ne tient pas entre PROJECT et SERVICES : version longue
  const X = long ? { y: 372, p: 397, w: 100 } : { y: 418, p: 443, w: 54 };
  yearL.save({ x: X.y, y: 20.2 }, { patch: true }); yearV.save({ x: X.y, y: 31.2 }, { patch: true });
  projL.save({ x: X.p, y: 20.2 }, { patch: true }); nameV.save({ x: X.p, y: 31.2, w: X.w }, { patch: true });
  // images côte à côte : collées, l'ensemble reste calé sur la marge droite
  const med = ms.filter(m => ['picture', 'video'].includes(m.get('type')) && m.get('y') > 300 && m.get('w') < 600);
  const rows = [];
  med.forEach(m => { const r = rows.find(r => Math.abs(r[0].get('y') - m.get('y')) < 12); if (r) r.push(m); else rows.push([m]); });
  const glued = [];
  rows.filter(r => r.length > 1).forEach(r => {
    r.sort((a, b) => b.get('x') - a.get('x'));            // de droite à gauche
    let right = r[0].get('x');
    for (let i = 1; i < r.length; i++) { const m = r[i]; const nx = Math.round((right - m.get('w')) * 100) / 100; if (nx !== m.get('x')) m.save({ x: nx }, { patch: true }); right = nx; }
    glued.push(r.map(m => Math.round(m.get('x')) + '+' + Math.round(m.get('w'))).join(' '));
  });
  await new Promise(r => setTimeout(r, 1000));
  return { name: txt(nameV), nw: Math.round(nw), long, glued };
};
'ok';
