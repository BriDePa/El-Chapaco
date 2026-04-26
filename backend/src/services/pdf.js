const puppeteer = require('puppeteer');
const { Project, Expense, Income, Category, BudgetHistory } = require('../models');

const fmtBs = (n) =>
  new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB', minimumFractionDigits: 2 }).format(n ?? 0);
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';

async function generatePDF(projectId, { date_from, date_to } = {}) {

  // ── Fetch data ──────────────────────────────────────────
  const project = await Project.findByPk(projectId, {
    include: [{ model: BudgetHistory, as: 'budgetHistory' }],
  });
  if (!project) throw new Error('Proyecto no encontrado');

  const expWhere = { project_id: projectId };
  const incWhere = { project_id: projectId };
  if (date_from || date_to) {
    const { Op } = require('sequelize');
    const range = {};
    if (date_from) range[Op.gte] = date_from;
    if (date_to)   range[Op.lte] = date_to;
    expWhere.date = range;
    incWhere.date = range;
  }

  const expenses = await Expense.findAll({
    where: expWhere,
    include: [{ model: Category, as: 'category' }],
    order: [['date', 'ASC']],
  });
  const incomes = await Income.findAll({
    where: incWhere,
    order: [['date', 'ASC']],
  });

  // ── Calculations ────────────────────────────────────────
  const p = project.toJSON();
  const totalBudget   = parseFloat(p.budget_initial) +
    p.budgetHistory.reduce((s, b) => s + parseFloat(b.amount), 0);
  const totalExpenses = expenses.reduce((s, e) => s + parseFloat(e.amount), 0);
  const totalIncomes  = incomes.reduce((s, i) => s + parseFloat(i.amount), 0);
  const remaining     = totalBudget - totalExpenses;   // ← dinero restante
  const balance       = totalIncomes - totalExpenses;
  const pctUsed       = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;

  // Group expenses by category for chart
  const byCat = {};
  for (const e of expenses) {
    const key = e.category.name;
    if (!byCat[key]) byCat[key] = { name: key, color: e.category.color, total: 0, count: 0 };
    byCat[key].total += parseFloat(e.amount);
    byCat[key].count++;
  }
  const catList  = Object.values(byCat).sort((a, b) => b.total - a.total);
  const maxCat   = catList.length > 0 ? catList[0].total : 1;
  const chartBars = catList.slice(0, 8).map(c => ({
    name: c.name, color: c.color,
    width: Math.round((c.total / maxCat) * 100),
    value: fmtBs(c.total),
  }));

  const dateRange = date_from || date_to
    ? `${date_from ? fmtDate(date_from) : '—'} al ${date_to ? fmtDate(date_to) : '—'}`
    : 'Período completo';

  const generatedAt = new Date().toLocaleDateString('es-BO', {
    day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

  // ── HTML ────────────────────────────────────────────────
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Plus Jakarta Sans', sans-serif; color: #1a1a1a; background: #fff; font-size: 12px; }

  /* Header */
  .header { background: linear-gradient(135deg, #15803d 0%, #22c55e 100%); color: white; padding: 36px 48px 28px; }
  .header-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  .logo-box   { display: flex; align-items: center; gap: 14px; }
  .logo-icon  { width: 52px; height: 52px; background: rgba(255,255,255,0.2); border-radius: 14px;
                display: flex; align-items: center; justify-content: center; font-size: 28px; }
  .company    { font-size: 22px; font-weight: 800; letter-spacing: 2px; }
  .company-sub{ font-size: 10px; opacity: 0.8; letter-spacing: 3px; text-transform: uppercase; margin-top: 2px; }
  .report-label { text-align: right; }
  .report-title { font-size: 26px; font-weight: 800; }
  .project-name { font-size: 14px; font-weight: 600; opacity: 0.9; margin-top: 4px; }

  /* Meta strip */
  .meta-strip { background: #f0fdf4; border-bottom: 2px solid #dcfce7; padding: 14px 48px;
                display: flex; gap: 36px; flex-wrap: wrap; }
  .meta-item  { display: flex; flex-direction: column; }
  .meta-label { font-size: 9px; font-weight: 700; color: #16a34a; text-transform: uppercase; letter-spacing: 1.5px; }
  .meta-value { font-size: 12px; font-weight: 600; color: #14532d; margin-top: 2px; }

  /* Content */
  .content { padding: 28px 48px; }

  /* KPI grid — 5 cards */
  .kpis { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-bottom: 24px; }
  .kpi  { border-radius: 12px; padding: 14px 12px; border: 1px solid; }
  .kpi-green  { background: #f0fdf4; border-color: #bbf7d0; }
  .kpi-red    { background: #fff1f2; border-color: #fecdd3; }
  .kpi-blue   { background: #eff6ff; border-color: #bfdbfe; }
  .kpi-amber  { background: #fffbeb; border-color: #fde68a; }
  .kpi-label  { font-size: 8px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; margin-bottom: 6px; }
  .kpi-green .kpi-label  { color: #16a34a; }
  .kpi-red   .kpi-label  { color: #dc2626; }
  .kpi-blue  .kpi-label  { color: #2563eb; }
  .kpi-amber .kpi-label  { color: #d97706; }
  .kpi-value { font-size: 15px; font-weight: 800; color: #111; }
  .kpi-sub   { font-size: 9px; color: #6b7280; margin-top: 4px; }

  /* Progress */
  .progress-section { margin-bottom: 24px; }
  .progress-title   { font-size: 11px; font-weight: 700; color: #374151; margin-bottom: 6px; }
  .progress-track   { background: #e5e7eb; border-radius: 99px; height: 10px; overflow: hidden; }
  .progress-fill    { height: 10px; border-radius: 99px; }
  .progress-meta    { display: flex; justify-content: space-between; margin-top: 4px; font-size: 10px; color: #9ca3af; }

  /* Section title */
  .section       { margin-bottom: 24px; }
  .section-title { font-size: 13px; font-weight: 800; color: #15803d; border-bottom: 2px solid #dcfce7;
                   padding-bottom: 7px; margin-bottom: 14px; }

  /* Tables */
  table        { width: 100%; border-collapse: collapse; font-size: 11px; }
  thead tr     { background: #f0fdf4; }
  th           { padding: 9px 10px; text-align: left; font-size: 9px; font-weight: 700; color: #4a6741;
                 text-transform: uppercase; letter-spacing: 1px; border-bottom: 2px solid #dcfce7; }
  td           { padding: 8px 10px; border-bottom: 1px solid #f3f4f6; color: #374151; }
  tr:last-child td { border-bottom: none; }
  tr:nth-child(even) td { background: #fafafa; }
  .text-right  { text-align: right; }
  .font-bold   { font-weight: 700; }
  .text-green  { color: #15803d; }
  .text-red    { color: #dc2626; }
  .text-gray   { color: #6b7280; }
  .cat-dot     { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
  .total-row td { background: #f0fdf4 !important; font-weight: 700; border-top: 2px solid #bbf7d0; }

  /* Bar chart — texto en NEGRO */
  .chart       { margin-bottom: 24px; }
  .bar-row     { display: flex; align-items: center; gap: 10px; margin-bottom: 7px; }
  .bar-label   { width: 150px; font-size: 10px; color: #374151; text-align: right;
                 white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .bar-track   { flex: 1; background: #f3f4f6; border-radius: 4px; height: 20px; overflow: hidden; position: relative; }
  .bar-fill    { height: 20px; border-radius: 4px; }
  .bar-value   { position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
                 font-size: 10px; color: #111111; font-weight: 700; } /* ← negro */

  /* Alert box */
  .alert-box   { background: #fff1f2; border: 1px solid #fecdd3; border-radius: 10px;
                 padding: 12px 16px; margin-bottom: 20px; font-size: 11px; color: #991b1b; }

  /* Footer */
  .footer      { background: #f9fafb; border-top: 1px solid #e5e7eb; padding: 14px 48px;
                 display: flex; justify-content: space-between; align-items: center; margin-top: 8px; }
  .footer-text { font-size: 9px; color: #9ca3af; }
  .footer-badge{ font-size: 9px; color: #16a34a; font-weight: 700; }
</style>
</head>
<body>

<!-- HEADER -->
<div class="header">
  <div class="header-top">
    <div class="logo-box">
      <div class="logo-icon">🏗️</div>
      <div>
        <div class="company">EL CHAPACO</div>
        <div class="company-sub">Control de Gastos · Constructora</div>
      </div>
    </div>
    <div class="report-label">
      <div class="report-title">REPORTE FINANCIERO</div>
      <div class="project-name">${p.name}</div>
    </div>
  </div>
</div>

<!-- META STRIP -->
<div class="meta-strip">
  <div class="meta-item"><span class="meta-label">Obra</span><span class="meta-value">${p.name}</span></div>
  ${p.location    ? `<div class="meta-item"><span class="meta-label">Ubicación</span><span class="meta-value">${p.location}</span></div>` : ''}
  ${p.responsible ? `<div class="meta-item"><span class="meta-label">Responsable</span><span class="meta-value">${p.responsible}</span></div>` : ''}
  <div class="meta-item"><span class="meta-label">Período</span><span class="meta-value">${dateRange}</span></div>
  <div class="meta-item"><span class="meta-label">Generado</span><span class="meta-value">${generatedAt}</span></div>
</div>

<!-- CONTENT -->
<div class="content">

  ${pctUsed >= 80 ? `<div class="alert-box">⚠️ <strong>Alerta:</strong> Esta obra ha ejecutado el ${Math.round(pctUsed)}% del presupuesto.</div>` : ''}

  <!-- 5 KPIs: Presupuesto · Gastado · Restante · Ingresos · Saldo -->
  <div class="kpis">
    <div class="kpi kpi-green">
      <div class="kpi-label">Presupuesto</div>
      <div class="kpi-value">${fmtBs(totalBudget)}</div>
      <div class="kpi-sub">Total asignado</div>
    </div>
    <div class="kpi kpi-red">
      <div class="kpi-label">Total Gastado</div>
      <div class="kpi-value">${fmtBs(totalExpenses)}</div>
      <div class="kpi-sub">${Math.round(pctUsed)}% del presupuesto</div>
    </div>
    <div class="kpi ${remaining >= 0 ? 'kpi-green' : 'kpi-red'}">
      <div class="kpi-label">Dinero Restante</div>
      <div class="kpi-value" style="color:${remaining >= 0 ? '#15803d' : '#dc2626'}">${fmtBs(remaining)}</div>
      <div class="kpi-sub">${remaining >= 0 ? 'Disponible' : 'Excedido'}</div>
    </div>
    <div class="kpi kpi-blue">
      <div class="kpi-label">Total Ingresos</div>
      <div class="kpi-value">${fmtBs(totalIncomes)}</div>
      <div class="kpi-sub">${incomes.length} registros</div>
    </div>
    <div class="kpi ${balance >= 0 ? 'kpi-green' : 'kpi-red'}">
      <div class="kpi-label">Saldo (Ing − Gas)</div>
      <div class="kpi-value" style="color:${balance >= 0 ? '#15803d' : '#dc2626'}">${fmtBs(balance)}</div>
      <div class="kpi-sub">${balance >= 0 ? 'Superávit' : 'Déficit'}</div>
    </div>
  </div>

  <!-- Progress bar -->
  <div class="progress-section">
    <div class="progress-title">Ejecución presupuestaria — ${Math.round(pctUsed)}% &nbsp;·&nbsp; Restante: ${fmtBs(remaining)}</div>
    <div class="progress-track">
      <div class="progress-fill" style="width:${Math.min(pctUsed, 100)}%;background:${pctUsed >= 80 ? '#ef4444' : pctUsed >= 60 ? '#f59e0b' : '#22c55e'}"></div>
    </div>
    <div class="progress-meta">
      <span>Bs. 0</span>
      <span style="color:${pctUsed >= 60 ? '#f59e0b' : '#9ca3af'}">60% — Alerta</span>
      <span>${fmtBs(totalBudget)}</span>
    </div>
  </div>

  <!-- Category chart — texto en negro -->
  ${chartBars.length > 0 ? `
  <div class="section">
    <div class="section-title">📊 Gastos por Categoría</div>
    <div class="chart">
      ${chartBars.map(b => `
        <div class="bar-row">
          <div class="bar-label">${b.name}</div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${b.width}%;background:${b.color}"></div>
            <span class="bar-value">${b.value}</span>
          </div>
        </div>`).join('')}
    </div>
  </div>` : ''}

  <!-- Expenses table -->
  ${expenses.length > 0 ? `
  <div class="section">
    <div class="section-title">💸 Detalle de Gastos (${expenses.length} registros)</div>
    <table>
      <thead>
        <tr>
          <th>Fecha</th><th>Categoría</th><th>Descripción</th><th>Responsable</th><th class="text-right">Monto</th>
        </tr>
      </thead>
      <tbody>
        ${expenses.map(e => `
        <tr>
          <td class="text-gray">${fmtDate(e.date)}</td>
          <td><span class="cat-dot" style="background:${e.category.color}"></span>${e.category.name}</td>
          <td>${e.description || '—'}</td>
          <td class="text-gray">${e.responsible || '—'}</td>
          <td class="text-right font-bold">${fmtBs(e.amount)}</td>
        </tr>`).join('')}
        <tr class="total-row">
          <td colspan="4" class="text-green">TOTAL GASTOS</td>
          <td class="text-right text-red">${fmtBs(totalExpenses)}</td>
        </tr>
      </tbody>
    </table>
  </div>` : `<div class="section"><div class="section-title">💸 Gastos</div><p style="color:#9ca3af;font-size:11px">Sin gastos en el período seleccionado.</p></div>`}

  <!-- Incomes table -->
  ${incomes.length > 0 ? `
  <div class="section">
    <div class="section-title">💰 Detalle de Ingresos (${incomes.length} registros)</div>
    <table>
      <thead>
        <tr>
          <th>Fecha</th><th>Origen</th><th>Descripción</th><th>Responsable</th><th class="text-right">Monto</th>
        </tr>
      </thead>
      <tbody>
        ${incomes.map(i => `
        <tr>
          <td class="text-gray">${fmtDate(i.date)}</td>
          <td class="font-bold">${i.source || '—'}</td>
          <td>${i.description || '—'}</td>
          <td class="text-gray">${i.responsible || '—'}</td>
          <td class="text-right font-bold text-green">${fmtBs(i.amount)}</td>
        </tr>`).join('')}
        <tr class="total-row">
          <td colspan="4" class="text-green">TOTAL INGRESOS</td>
          <td class="text-right text-green">${fmtBs(totalIncomes)}</td>
        </tr>
      </tbody>
    </table>
  </div>` : `<div class="section"><div class="section-title">💰 Ingresos</div><p style="color:#9ca3af;font-size:11px">Sin ingresos en el período seleccionado.</p></div>`}

  <!-- SIN cuadro de saldo final — la información ya está en los KPIs de arriba -->

</div><!-- /content -->

<!-- FOOTER -->
<div class="footer">
  <span class="footer-text">El Chapaco · Sistema de Control de Gastos · Reporte generado automáticamente</span>
  <span class="footer-badge">✓ Documento oficial</span>
</div>

</body>
</html>`;

  // ── Puppeteer ───────────────────────────────────────────
  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    headless: 'new',
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });
    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

module.exports = generatePDF;
