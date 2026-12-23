(() => {
  const assets = new URL('./informe_cristal/', document.currentScript.src);
  const date = value => value.split('-').reverse().join('/');
  const number = (value, digits = 1) => new Intl.NumberFormat('es-EC', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  }).format(value);

  function graph(points, { bar = false, color, unit, labels, zero = false }) {
    const valid = points.filter(([, y]) => Number.isFinite(y));
    if (!valid.length) return '<svg viewBox="0 0 685 180"><text x="40" y="55" font-size="14">Sin registros válidos en este período.</text></svg>';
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

  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const text = (x, y, value, size = 14, color = '#183543', bold = false) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${bold ? 700 : 400}">${escape(value)}</text>`;
  const note = (y, lines) => lines.map((line, i) => text(60, y + i * 17, line, 12, '#435a65')).join('');
  const picture = (data, x, y, width, height, aspect = 'xMidYMid meet') =>
    `<image href="${data}" x="${x}" y="${y}" width="${width}" height="${height}" preserveAspectRatio="${aspect}"/>`;
  const chart = (svg, y) => svg.replace('<svg ', `<svg x="55" y="${y}" width="684" height="180" `);

  function pages(series, longitudinal, transverse, images) {
    const period = `${date(series[0][0])} al ${date(series.at(-1)[0])}`;
    const valid = series.filter(row => Number.isFinite(row[1]));
    const peak = valid.reduce((max, row) => !max || row[1] > max[1] ? row : max, null);
    const count = valid.length;
    const stats = count ? [
      number(Math.min(...valid.map(row => row[1]))),
      number(valid.reduce((sum, row) => sum + row[1], 0) / count),
      number(peak[1]), date(peak[0]), number(count, 0)
    ] : ['—', '—', '—', '—', '0'];
    const daily = index => series.map(row => [Date.parse(row[0]) / 86400000, row[index]]);
    const labels = i => date(series[i][0]);
    const rainCount = series.filter(row => Number.isFinite(row[2])).length;
    const page = (index, title, content) => `<svg xmlns="http://www.w3.org/2000/svg" width="1588" height="2246" viewBox="0 0 794 1123" font-family="Arial, sans-serif">
      <rect width="794" height="1123" fill="white"/>
      ${picture(images[0], 0, 0, 794, 1123, 'none')}
      ${text(157, 146, 'Dirección de Gestión de Riego, Drenaje y Dragado', 11, '#977d44', true)}
      ${text(60, 193, 'MONITOREO HIDROLÓGICO · CUENCA DEL RÍO CRISTAL', 12, '#23675f', true)}
      ${text(60, 232, title, 30, '#183543', true)}
      ${text(60, 258, `Período consultado · ${period}`)}
      <path d="M60 275H734" stroke="#b9cecf"/>
      ${content}<rect x="552" y="1091" width="220" height="18" rx="2" fill="white" fill-opacity=".9"/><g text-anchor="end">${text(765, 1103, 'Desarrollado por Ing. Agr. Alex Guamán', 10)}
      ${text(734, 1010, `${index} / 4`, 10)}</g>
    </svg>`;

    const facts = [
      ['Área cartográfica N5', '315,78 km²'],
      ['Área modelada en HEC-HMS', '302,7 km²'],
      ['Tiempo de concentración', '6,08 h'],
      ['Pico diario simulado', peak ? `${number(peak[1])} m³/s` : 'Sin registros', peak && date(peak[0])]
    ].map(([label, value, when], i) => {
      const x = 60 + i * 170;
      return `<rect x="${x}" y="291" width="164" height="75" fill="#eef5f4"/>
        <path d="M${x} 291h164" stroke="#4a8178" stroke-width="2"/>
        ${text(x + 9, 312, label, 11.3)}
        ${text(x + 9, 337, value, 18, '#183543', true)}
        ${when ? text(x + 9, 354, when, 11) : ''}`;
    }).join('');
    const table = ['Mínimo (m³/s)', 'Medio (m³/s)', 'Máximo (m³/s)', 'Fecha del máximo', 'Registros de caudal']
      .map((label, i) => {
        const x = 60 + 135 * i;
        return `<rect x="${x}" y="737" width="135" height="48" fill="#eef5f4" stroke="#b9cecf"/>
          ${text(x + 8, 754, label, 11, '#183543', true)}${text(x + 8, 775, stats[i], 12)}`;
      }).join('');

    return [
      page(1, 'Delimitación y características', `${facts}
        ${picture(images[1], 60, 378, 674, 455)}
        ${note(857, ['Fuentes: delimitación N5, hidrografía del visor, DEM de 12,5 m y grilla CHIRPS de referencia.',
          'Sistema de coordenadas WGS 84 / UTM 17S.'])}
        ${note(904, ['El tiempo de concentración estima cuánto tarda la escorrentía en llegar a la salida desde el punto',
          'con mayor tiempo de recorrido. La respuesta real varía según la precipitación y la humedad del suelo.'])}`),
      page(2, 'Precipitación media diaria', `
        ${text(60, 310, 'Referencia histórica · 1981–2025', 17, '#183543', true)}
        ${note(338, ['Distribución espacial de la precipitación media diaria (mm/día) según la grilla CHIRPS v2.'])}
        ${picture(images[2], 60, 358, 674, 505)}
        ${note(885, ['Fuente: CHIRPS v2 y delimitación N5 de la cuenca del río Cristal.',
          'El mapa histórico conserva su propio período de referencia.'])}`),
      page(3, 'Precipitación y caudales simulados', `
        ${text(60, 310, 'Precipitación media diaria de la cuenca', 17, '#183543', true)}
        ${chart(graph(daily(2), {bar:true,color:'#26857e',unit:'Precipitación (mm)',labels,zero:true}), 320)}
        ${text(60, 520, 'Hidrograma de salida', 17, '#183543', true)}
        ${chart(graph(daily(1), {color:'#1862a0',unit:'Caudal (m³/s)',labels,zero:true}), 530)}
        ${text(60, 730, 'Estadísticas del período seleccionado', 17, '#183543', true)}
        ${table}${note(810, ['Fuente: corrida HEC-HMS, columnas PRECIP y Total Flow. El caudal medio se calcula a partir de',
          'los valores simulados exportados al paso diario. Se excluyen los registros faltantes.',
          `Precipitación disponible en ${number(rainCount, 0)} de ${number(series.length, 0)} registros del período.`])}`),
      page(4, 'Perfiles del terreno', `
        ${text(60, 310, 'Perfil longitudinal del río Cristal', 17, '#183543', true)}
        ${chart(graph(longitudinal,{color:'#1862a0',unit:'Elevación (m)',labels:i=>number(longitudinal[i][0],1)}), 320)}
        ${note(525, ['Distancia en km desde aguas arriba, a lo largo del eje cartografiado.'])}
        ${text(60, 565, 'Corte transversal en la transición a la planicie', 17, '#183543', true)}
        ${chart(graph(transverse,{color:'#77569b',unit:'Elevación (m)',labels:i=>number(transverse[i][0],0)}), 575)}
        ${note(780, ['Distancia en metros a cada lado del eje, señalado en cero. El perfil representa la superficie',
          'general del terreno según el DEM del visor. La cuadrícula del corte es de aproximadamente 200 m.'])}`)
    ];
  }

  // Each PDF page contains one embedded JPEG and therefore needs no external resources.
  function pdf(images) {
    const encoder = new TextEncoder();
    const chunks = [];
    let length = 0;
    const offsets = [0];
    const append = content => {
      const bytes = typeof content === 'string' ? encoder.encode(content) : content;
      chunks.push(bytes);
      length += bytes.byteLength;
    };
    function object(id, content, stream) {
      offsets[id] = length;
      append(`${id} 0 obj\n${content}\n`);
      if (stream) {
        append('stream\n');
        append(stream);
        append('\nendstream\n');
      }
      append('endobj\n');
    }

    append('%PDF-1.4\n');
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] >>`);
    images.forEach((jpeg, i) => {
      const pageId = 3 + i * 3;
      object(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /PageImage ${pageId + 1} 0 R >> >> /Contents ${pageId + 2} 0 R >>`);
      object(pageId + 1, `<< /Type /XObject /Subtype /Image /Width 1588 /Height 2246 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>`, jpeg);
      const drawing = encoder.encode('q 595.28 0 0 841.89 0 0 cm /PageImage Do Q\n');
      object(pageId + 2, `<< /Length ${drawing.byteLength} >>`, drawing);
    });
    const crossref = length;
    append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    offsets.slice(1).forEach(offset => append(`${String(offset).padStart(10, '0')} 00000 n \n`));
    append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${crossref}\n%%EOF\n`);
    return new Blob(chunks, {type:'application/pdf'});
  }

  async function imageData(name) {
    const response = await fetch(new URL(name, assets));
    if (!response.ok) throw new Error(`No se pudo cargar ${name}.`);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function pageImage(svg) {
    const url = URL.createObjectURL(new Blob([svg], {type:'image/svg+xml;charset=utf-8'}));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 1588;
      canvas.height = 2246;
      canvas.getContext('2d').drawImage(image, 0, 0);
      const jpeg = await new Promise((resolve, reject) => canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error('No se pudo renderizar la página.')),
        'image/jpeg', .94
      ));
      return new Uint8Array(await jpeg.arrayBuffer());
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  window.descargarInformeCristal = async (series, longitudinal, transverse) => {
    const images = await Promise.all(['membrete.jpg','delimitacion.png','precipitacion.png'].map(imageData));
    const rendered = [];
    for (const page of pages(series, longitudinal, transverse, images)) rendered.push(await pageImage(page));
    const url = URL.createObjectURL(pdf(rendered));
    const link = document.createElement('a');
    link.href = url;
    link.download = `Informe_Cristal_${series[0][0]}_${series.at(-1)[0]}.pdf`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
})();
