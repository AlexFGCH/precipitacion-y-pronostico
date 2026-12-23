(() => {
  const assets = new URL('./informe_cristal/', document.currentScript.src);
  const image = name => new URL(name, assets).href;
  const date = value => value.split('-').reverse().join('/');
  const number = (value, digits = 1) => new Intl.NumberFormat('es-EC', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  }).format(value);

  function graph(points, { bar = false, color, unit, labels, zero = false }) {
    const valid = points.filter(([, y]) => Number.isFinite(y));
    if (!valid.length) return '<p>Sin registros válidos en este período.</p>';
    const left = 65, right = 670, top = 15, bottom = 152;
    const first = points[0][0], last = points.at(-1)[0];
    const values = valid.map(([, y]) => y);
    const min = zero ? 0 : Math.floor(Math.min(...values) / 5) * 5;
    const span = Math.max(1, Math.max(...values) - min);
    const step = Math.pow(10, Math.floor(Math.log10(span / 4)));
    const tick = Math.ceil(span / (4 * step)) * step;
    const max = min + 4 * tick;
    const width = bar ? Math.min(32, (right - left) / points.length * .88) : 0;
    const x = v => first === last ? (left + right) / 2 :
      left + width / 2 + (right - left - width) * (v - first) / (last - first);
    const y = v => bottom - (bottom - top) * (v - min) / (max - min);
    const grid = Array.from({length: 5}, (_, i) => {
      const value = min + i * tick, pos = y(value);
      return `<path d="M${left},${pos}H${right}" stroke="#d6e0e2"/><text x="58" y="${pos + 4}" text-anchor="end">${number(value, 0)}</text>`;
    }).join('');
    const ticks = [...new Set(Array.from({length: 5}, (_, i) => Math.round((points.length - 1) * i / 4)))].map(i => {
      const anchor = points.length === 1 ? 'middle' : i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle';
      return `<text x="${x(points[i][0])}" y="174" text-anchor="${anchor}">${labels(i)}</text>`;
    }).join('');
    const marks = bar
      ? valid.map(([a, b]) => `<rect x="${(x(a) - width / 2).toFixed(2)}" y="${y(b).toFixed(2)}" width="${width.toFixed(3)}" height="${(bottom - y(b)).toFixed(2)}"/>`).join('')
      : `<path fill="none" stroke="${color}" stroke-width="1.65" d="${points.map(([a, b], i) => !Number.isFinite(b) ? '' :
        `${i && Number.isFinite(points[i - 1][1]) ? 'L' : 'M'}${x(a).toFixed(2)},${y(b).toFixed(2)}`).join(' ')}"/>` +
        (valid.length === 1 ? `<circle cx="${x(valid[0][0])}" cy="${y(valid[0][1])}" r="3"/>` : '');
    const axis = !zero && first < 0 && last > 0
      ? `<path d="M${x(0)},${top}V${bottom}" stroke="#98532b" stroke-dasharray="4 3"/>` : '';
    return `<svg viewBox="0 0 685 180" role="img" aria-label="${unit}"><g font-size="11" fill="#334f5d">${grid}${ticks}
      <text x="13" y="85" text-anchor="middle" transform="rotate(-90 13 85)">${unit}</text></g>${axis}<g fill="${color}">${marks}</g></svg>`;
  }

  window.crearInformeCristal = (series, longitudinal, transverse) => {
    const period = `${date(series[0][0])} al ${date(series.at(-1)[0])}`;
    const valid = series.filter(row => Number.isFinite(row[1]));
    const max = valid.reduce((peak, row) => !peak || row[1] > peak[1] ? row : peak, null);
    const count = valid.length;
    const row = count ? [number(Math.min(...valid.map(r => r[1]))), number(valid.reduce((sum, r) => sum + r[1], 0) / count),
      number(max[1]), date(max[0]), number(count, 0)] : ['—', '—', '—', '—', '0'];
    const day = 86400000;
    const daily = index => series.map(r => [Date.parse(r[0]) / day, r[index]]);
    const label = i => date(series[i][0]);
    const rainCount = series.filter(r => Number.isFinite(r[2])).length;
    const page = (n, heading, content) => `<section class="page"><img class="letterhead" src="${image('membrete.jpg')}" alt="">
      <div class="body"><div class="eyebrow">MONITOREO HIDROLÓGICO · CUENCA DEL RÍO CRISTAL</div>
      <h1>${heading}</h1><p class="period">Período consultado · ${period}</p>${content}
      <div class="folio">${n} / 4</div></div></section>`;
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Informe_Cristal_${series[0][0]}_${series.at(-1)[0]}</title>
      <style>
      @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#edf1f2;font:10pt Arial,sans-serif;color:#183543}
      .page{position:relative;width:210mm;height:297mm;margin:0 auto 12px;background:white;break-after:page}
      .page:last-child{break-after:auto}.letterhead{position:absolute;inset:0;width:100%;height:100%;object-fit:fill}
      .body{position:absolute;inset:46mm 16mm 31mm} .eyebrow{font-size:9pt;font-weight:bold;letter-spacing:.07em;color:#23675f}
      h1{font-size:22pt;margin:2mm 0 1mm}h2{font-size:12pt;margin:4mm 0 1mm}p{line-height:1.42;margin:2mm 0}
      .period{font-size:10pt;color:#405a67;border-bottom:1px solid #b9cecf;padding-bottom:3mm;margin-bottom:4mm}
      figure{margin:3mm 0}figure img{display:block;width:100%;height:137mm;object-fit:contain}
      figcaption,.note{font-size:9pt;color:#435a65}.facts{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}
      .facts div{background:#eef5f4;padding:3mm;border-top:2px solid #4a8178}.facts strong{display:block;font-size:15pt;margin-top:1mm}
      svg{display:block;width:100%;height:48mm}table{border-collapse:collapse;width:100%;margin:2mm 0}th,td{padding:2mm;border:1px solid #b9cecf;text-align:center}
      th{background:#eef5f4;font-size:9pt}.folio{position:absolute;right:0;bottom:0;font-size:9pt;color:#435a65}
      .print{display:block;margin:12px auto;padding:10px 16px} @media print{body{background:white}.page{margin:0}.print{display:none}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
      </style></head><body><button class="print" onclick="window.print()">Guardar como PDF / Imprimir</button>
      ${page(1, 'Delimitación y características', `<div class="facts">
        <div>Área cartográfica N5<strong>315,78 km²</strong></div><div>Área modelada en HEC-HMS<strong>302,7 km²</strong></div>
        <div>Tiempo de concentración<strong>6,08 h</strong></div></div>
        <figure><img src="${image('delimitacion.png')}" alt="Delimitación de la cuenca y cauce del río Cristal">
        <figcaption>Fuentes: delimitación N5, hidrografía del visor, DEM de 12,5 m y grilla CHIRPS de referencia. Sistema de coordenadas WGS 84 / UTM 17S.</figcaption></figure>
        <p class="note">El tiempo de concentración estima cuánto tarda la escorrentía en llegar a la salida desde el punto con mayor tiempo de recorrido. La respuesta real puede variar con la intensidad de la lluvia y la humedad del suelo.</p>`)}
      ${page(2, 'Precipitación media diaria', `<h2>Referencia histórica · 1981–2025</h2>
        <p>Distribución espacial de la precipitación media diaria (mm/día) calculada a partir de la grilla CHIRPS v2.</p>
        <figure><img src="${image('precipitacion.png')}" alt="Mapa histórico de precipitación media diaria CHIRPS">
        <figcaption>Fuente: CHIRPS v2 y delimitación N5 de la cuenca del río Cristal. Esta referencia histórica conserva su propio período.</figcaption></figure>`)}
      ${page(3, 'Precipitación y caudales simulados', `<h2>Precipitación media diaria de la cuenca</h2>
        ${graph(daily(2), {bar:true,color:'#26857e',unit:'Precipitación (mm)',labels:label,zero:true})}
        <h2>Hidrograma de salida</h2>
        ${graph(daily(1), {color:'#1862a0',unit:'Caudal (m³/s)',labels:label,zero:true})}
        <h2>Estadísticas del período seleccionado</h2>
        <table><thead><tr><th>Mínimo (m³/s)</th><th>Medio (m³/s)</th><th>Máximo (m³/s)</th><th>Fecha del máximo</th><th>Registros de caudal</th></tr></thead>
        <tbody><tr>${row.map(value => `<td>${value}</td>`).join('')}</tr></tbody></table>
        <p class="note">Fuente: corrida HEC-HMS, columnas PRECIP y Total Flow. El caudal medio es el promedio de los valores simulados exportados al paso diario. Los registros faltantes se excluyen del cálculo. Precipitación disponible en ${number(rainCount, 0)} de ${number(series.length, 0)} registros de la serie seleccionada.</p>`)}
      ${page(4, 'Perfiles del terreno', `<h2>Perfil longitudinal del río Cristal</h2>
        ${graph(longitudinal,{color:'#1862a0',unit:'Elevación (m)',labels:i=>number(longitudinal[i][0],1)})}
        <p class="note">Distancia en km desde aguas arriba, a lo largo del eje cartografiado.</p>
        <h2>Corte transversal en la transición a la planicie</h2>
        ${graph(transverse,{color:'#77569b',unit:'Elevación (m)',labels:i=>number(transverse[i][0],0)})}
        <p class="note">Distancia en metros a cada lado del eje cartografiado, señalado en cero. El perfil representa la superficie general del terreno a partir del DEM del visor. La cuadrícula del corte es de aproximadamente 200 m.</p>`)}
      </body></html>`;
  };
})();
