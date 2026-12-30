/* Extended controls with multi block and CSV */
const dom = {
  block: document.getElementById('blockInput'),
  pages: document.getElementById('pagesContainer'),
  font: document.getElementById('fontSize'),
  fontOut: document.getElementById('fontSizeOut'),
  labelsPerPage: document.getElementById('labelsPerPage'),
  marginLR: document.getElementById('marginLR'),
  marginLROut: document.getElementById('marginLROut'),
  datePick: document.getElementById('datePick'),
  todayBtn: document.getElementById('todayBtn'),
  pdfBtn: document.getElementById('downloadPdf'),
  lineWidth: document.getElementById('lineWidth'),
  lineWidthOut: document.getElementById('lineWidthOut'),
  lhAll: document.getElementById('lhAll'),
  lhAllOut: document.getElementById('lhAllOut'),
  gapY: document.getElementById('gapY'),
  gapYOut: document.getElementById('gapYOut'),
  fontFamily: document.getElementById('fontFamily'),
  edgeStart: document.getElementById('edgeStart'),
  edgeEnd: document.getElementById('edgeEnd'),
  csvInput: document.getElementById('csvInput')
};

function ordinal(n){
  const s = ['th','st','nd','rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
function formatDateISOtoPretty(d){
  const dt = new Date(d);
  const day = ordinal(dt.getDate());
  return `${day} ${dt.toLocaleString('en-GB',{month:'long'})} ${dt.getFullYear()}`;
}

// seed default block
function localDate() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0,10);
}
const todayISO = localDate();
dom.datePick.value = todayISO;
const todayPretty = formatDateISOtoPretty(todayISO);
dom.block.value = [
  'In Appreciation',
  'Recipient Name',
  'Centre or Organisation Name',
  todayPretty
].join('\n');

function splitToBlocks(text){
  // split by two or more newlines to get blocks
  const rawBlocks = text.trim().split(/\n\s*\n+/);
  const blocks = rawBlocks.map(b => {
    const lines = b.split(/\r?\n/).map(s => s.trim());
    // pad to 4 lines
    while(lines.length < 4) lines.push('');
    return lines.slice(0,4);
  }).filter(bl => bl.join('').length > 0);
  return blocks.length ? blocks : [[]];
}

function escapeHtml(s){
  const p = document.createElement('p');
  p.innerText = s;
  return p.innerHTML;
}
function safeLine(s, allowTags=false){
  if(allowTags && /<(sup|sub)>/i.test(s)) return s;
  return escapeHtml(s);
}

function labelNode(lines){
  const el = document.createElement('div');
  el.className = 'label';
  el.style.setProperty('--side-mm', dom.marginLR.value);
  const [l1,l2,l3,l4] = lines;
  el.innerHTML = `
    <div class="card">
      <div class="card-inner">
        <div class="line-1">${safeLine(l1)}</div>
        <div class="line-2">${safeLine(l2, true)}</div>
        <div class="sep"></div>
        <div class="line-3">${safeLine(l3)}</div>
        <div class="line-4">${safeLine(l4, true)}</div>
      </div>
    </div>`;
  return el;
}

function pageNode(){
  const page = document.createElement('div');
  page.className = 'a4';
  page.innerHTML = `
    <div class="crop top-left"></div>
    <div class="crop top-right"></div>
    <div class="crop bottom-left"></div>
    <div class="crop bottom-right"></div>
    <div class="labels"></div>`;
  return page;
}

function render(){
  const blocks = splitToBlocks(dom.block.value);
  const perPage = parseInt(dom.labelsPerPage.value, 10);

  dom.pages.innerHTML = '';
  if(blocks.length === 1 && blocks[0].length === 0){
    return;
  }

  // number of pages by blocks count
  const totalPages = Math.max(1, Math.ceil(blocks.length / perPage));
  for(let p=0; p<totalPages; p++){
    const page = pageNode();
    const container = page.querySelector('.labels');
    dom.pages.appendChild(page);

    const start = p * perPage;
    const slice = blocks.slice(start, start + perPage);
    // if we only have one block but want multiple labels per page, repeat it
    if(blocks.length === 1 && perPage > 1){
      for(let i=0;i<perPage;i++){
        container.appendChild(labelNode(blocks[0]));
      }
    }else{
      slice.forEach(lines => container.appendChild(labelNode(lines)));
    }
  }

  // live variables
  const base = parseInt(dom.font.value,10);
  document.documentElement.style.setProperty('--size-1', base + 'px');
  document.documentElement.style.setProperty('--size-2', Math.round(base*1.2) + 'px');
  document.documentElement.style.setProperty('--size-3', Math.round(base*0.9) + 'px');
  document.documentElement.style.setProperty('--size-4', Math.round(base*0.75) + 'px');
  dom.fontOut.textContent = base + ' px';

  dom.marginLROut.textContent = dom.marginLR.value + ' mm';
  document.documentElement.style.setProperty('--line-width', dom.lineWidth.value + '%');
  dom.lineWidthOut.textContent = dom.lineWidth.value + ' percent';
  document.documentElement.style.setProperty('--lh', dom.lhAll.value);
  dom.lhAllOut.textContent = Number(dom.lhAll.value).toFixed(2);
  document.documentElement.style.setProperty('--gap-mm', dom.gapY.value);
  dom.gapYOut.textContent = dom.gapY.value + ' mm';
  document.documentElement.style.setProperty('--family', dom.fontFamily.value);
  document.documentElement.style.setProperty('--edge-start', dom.edgeStart.value);
  document.documentElement.style.setProperty('--edge-end', dom.edgeEnd.value);
}

['input','change'].forEach(evt => {
  dom.block.addEventListener(evt, render);
  dom.font.addEventListener(evt, render);
  dom.labelsPerPage.addEventListener(evt, render);
  dom.marginLR.addEventListener(evt, render);
  dom.lineWidth.addEventListener(evt, render);
  dom.lhAll.addEventListener(evt, render);
  dom.gapY.addEventListener(evt, render);
  dom.fontFamily.addEventListener(evt, render);
  dom.edgeStart.addEventListener(evt, render);
  dom.edgeEnd.addEventListener(evt, render);
});

dom.todayBtn.addEventListener('click', () => {
  dom.datePick.value = localDate();
  // update only the last line of each block to today's formatted date
  const blocks = splitToBlocks(dom.block.value);
  const updated = blocks.map(b => {
    const lines = [...b];
    lines[3] = formatDateISOtoPretty(dom.datePick.value);
    return lines.join('\n');
  }).join('\n\n');
  dom.block.value = updated;
  render();
});

dom.datePick.addEventListener('change', () => {
  const blocks = splitToBlocks(dom.block.value);
  const updated = blocks.map(b => {
    const lines = [...b];
    lines[3] = formatDateISOtoPretty(dom.datePick.value);
    return lines.join('\n');
  }).join('\n\n');
  dom.block.value = updated;
  render();
});

// CSV import
function parseCSV(text){
  const rows = [];
  let row = [], cur = '', inQ = false;
  for(let i=0;i<text.length;i++){
    const ch = text[i], next = text[i+1];
    if(ch === '"' ){
      if(inQ && next === '"'){ cur += '"'; i++; }
      else inQ = !inQ;
    } else if(ch === ',' && !inQ){
      row.push(cur); cur='';
    } else if((ch === '\n' || ch === '\r') && !inQ){
      if(cur.length || row.length){ row.push(cur); rows.push(row); row=[]; cur=''; }
    } else {
      cur += ch;
    }
  }
  if(cur.length || row.length){ row.push(cur); rows.push(row); }
  return rows;
}
dom.csvInput.addEventListener('change', () => {
  const file = dom.csvInput.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const text = reader.result;
    const rows = parseCSV(text).filter(r => r.length && r.join('').trim().length);
    if(rows.length < 1) return;
    const headers = rows[0].map(h => h.trim().toLowerCase());
    const dataRows = rows.slice(1);
    const blocks = [];
    const defaultLines = splitToBlocks(dom.block.value)[0]; // current template
    dataRows.forEach(cols => {
      const get = k => {
        const idx = headers.indexOf(k);
        return idx >= 0 ? cols[idx].trim() : '';
      };
      let l1 = get('line1') || defaultLines[0];
      let l2 = get('line2') || get('name') || defaultLines[1];
      let l3 = get('line3') || get('centre') || defaultLines[2];
      let l4 = get('line4') || get('date') || defaultLines[3];
      blocks.push([l1,l2,l3,l4].join('\n'));
    });
    dom.block.value = blocks.join('\n\n');
    render();
  };
  reader.readAsText(file);
});

// PDF export for all pages
dom.pdfBtn.addEventListener('click', async () => {
  const pages = Array.from(document.querySelectorAll('.a4'));
  if(pages.length === 0) return;
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF('p', 'mm', 'a4');
  for(let i=0;i<pages.length;i++){
    const canvas = await html2canvas(pages[i], {scale:2, backgroundColor:'#ffffff'});
    const imgData = canvas.toDataURL('image/png');
    if(i > 0) pdf.addPage('a4', 'p');
    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
  }
  pdf.save('appreciation-labels-a4.pdf');
});

render();
