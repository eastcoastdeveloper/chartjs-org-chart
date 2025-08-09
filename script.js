window.addEventListener('DOMContentLoaded', () => {
  const nodes = [
    { id: 'ceo', label: 'CEO\nAlex Rivera', x: 50, y: 10, color: '#7aa2ff' },
    {
      id: 'ops',
      label: 'VP Operations\nSam Patel',
      x: 25,
      y: 30,
      color: '#a1e3a1',
    },
    {
      id: 'eng',
      label: 'VP Engineering\nJordan Lee',
      x: 50,
      y: 30,
      color: '#ffd28c',
    },
    {
      id: 'sales',
      label: 'VP Sales\nTaylor Kim',
      x: 75,
      y: 30,
      color: '#f6a6d6',
    },
    {
      id: 'prod',
      label: 'Director Product\nCasey Wu',
      x: 40,
      y: 50,
      color: '#ffd28c',
    },
    {
      id: 'plat',
      label: 'Director Platform\nR. Gomez',
      x: 60,
      y: 50,
      color: '#ffd28c',
    },
    {
      id: 'ops1',
      label: 'Ops Manager\nLogistics',
      x: 15,
      y: 50,
      color: '#a1e3a1',
    },
    {
      id: 'ops2',
      label: 'Ops Manager\nFacilities',
      x: 30,
      y: 50,
      color: '#a1e3a1',
    },
  ];
  const edges = [
    ['ceo', 'ops'],
    ['ceo', 'eng'],
    ['ceo', 'sales'],
    ['eng', 'prod'],
    ['eng', 'plat'],
    ['ops', 'ops1'],
    ['ops', 'ops2'],
  ];
  const idToIndex = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
  const dataPoints = nodes.map((n) => ({
    x: n.x,
    y: n.y,
    id: n.id,
    label: n.label,
    color: n.color,
  }));

  const OrgPlugin = {
    id: 'orgPlugin',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      const meta = chart.getDatasetMeta(0);
      const pt = (id) => meta.data[idToIndex[id]];

      // connectors
      ctx.save();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#7aa2ff';
      edges.forEach(([a, b]) => {
        const A = pt(a),
          B = pt(b);
        if (!A || !B) return;
        const ax = A.x,
          ay = A.y,
          bx = B.x,
          by = B.y;
        const midY = (ay + by) / 2;
        ctx.beginPath();
        ctx.moveTo(ax, ay + 10);
        ctx.lineTo(ax, midY);
        ctx.lineTo(bx, midY);
        ctx.lineTo(bx, by - 14);
        ctx.stroke();
      });
      ctx.restore();

      // cards + labels
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font =
        '12px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial';
      meta.data.forEach((el, i) => {
        const n = nodes[i];
        const x = el.x,
          y = el.y;
        const lines = String(n.label).split('\n');
        const padX = 10,
          padY = 8,
          lh = 14;
        const w =
          Math.max(80, ...lines.map((s) => ctx.measureText(s).width)) +
          padX * 2;
        const h = lines.length * lh + padY * 2;
        const rx = x - w / 2,
          ry = y - h / 2;

        // rounded rect
        roundRect(ctx, rx, ry, w, h, 10);
        ctx.fillStyle = shade(n.color, -0.28);
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = shade(n.color, -0.48);
        ctx.stroke();

        ctx.fillStyle = '#0b1020';
        lines.forEach((ln, idx) =>
          ctx.fillText(ln, x, y - ((lines.length - 1) * lh) / 2 + idx * lh)
        );
      });
      ctx.restore();
    },
  };

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
  function shade(hex, pct) {
    const m = hex.replace('#', '');
    const num = parseInt(
      m.length === 3
        ? m
            .split('')
            .map((c) => c + c)
            .join('')
        : m,
      16
    );
    let r = (num >> 16) & 255,
      g = (num >> 8) & 255,
      b = num & 255;
    const f = pct > 0 ? 255 : 0,
      p = Math.abs(pct);
    r = Math.round((f - r) * p + r);
    g = Math.round((f - g) * p + g);
    b = Math.round((f - b) * p + b);
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  const chart = new Chart(document.getElementById('chart'), {
    type: 'scatter',
    data: {
      datasets: [
        { data: dataPoints, parsing: false, pointRadius: 0, showLine: false },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { min: 0, max: 100, display: false },
        y: { min: 0, max: 100, display: false },
      },
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
    },
    plugins: [OrgPlugin],
  });
});
