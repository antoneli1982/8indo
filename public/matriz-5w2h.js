'use strict';

const PLAN_HELP = [
  'Qual ação será feita? Comece com um verbo. Ex.: repor etiquetas.',
  'Qual problema a ação resolve? Ex.: evitar troca de endereço.',
  'Em qual local? Indique área, rua ou posto. Ex.: depósito 2800.',
  'Até que data a ação deve ser entregue? Registre o prazo combinado.',
  'Quem responde pela entrega? Indique a pessoa ou função responsável.',
  'Como executar e conferir a ação? Ex.: imprimir, aplicar e testar a leitura.',
  'Qual o custo previsto? Informe valor e moeda. Se faltar orçamento, use “A apurar”.'
];

function planMatrix(rows, title, editable = false, showGuide = true) {
  const english = ['What', 'Why', 'Where', 'When', 'Who', 'How', 'How much'];
  const headers = PLAN_KEYS.map((label, i) =>
    `<th scope="col"><small lang="en" aria-hidden="true">${english[i]}</small>${esc(label)}</th>`
  ).join('');
  function cell(value, column) {
    const raw = String(value ?? '');
    if (!raw.trim()) return '<span class="plan-blank">Sem registro</span>';
    const date = column === 3 && /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    return date ? `<time datetime="${attr(raw)}">${date[3]}/${date[2]}/${date[1]}</time>` : esc(raw);
  }
  const body = rows.map(row => {
    const values = row.vals || [];
    const edit = editable ? `<button type="button" class="plan-edit" data-a="editrow" data-v="${attr(row.id)}" aria-label="${attr('Editar ação '+(values[0] || 'sem título'))}">${ico('edit', 13)}Editar</button>` : '';
    const statusClass = row.status === 'Concluída' ? 'is-done' : row.status === 'Em andamento' ? 'is-active' : '';
    return `<tr><th scope="row"><span>${cell(values[0], 0)}</span>${edit}</th>${PLAN_KEYS.slice(1).map((_, j) => `<td>${cell(values[j + 1], j + 1)}</td>`).join('')}<td><span class="plan-status ${statusClass}">${cell(row.status, -1)}</span></td></tr>`;
  }).join('');
  return `<section class="plan-sheet">
    <div class="plan-sheet-head"><h3>${ico('list', 18)}Matriz 5W2H</h3><span>${rows.length} ${rows.length === 1 ? 'ação' : 'ações'}</span></div>
    ${showGuide ? `<details class="plan-guide"><summary>Como preencher o 5W2H</summary><dl>${PLAN_KEYS.map((label,i)=>`<dt>${esc(label)}</dt><dd>${esc(PLAN_HELP[i])}</dd>`).join('')}</dl></details>` : ''}
    <div class="plan-scroll" tabindex="0" role="region" aria-label="${attr('Colunas do 5W2H de '+title)}">
      <table class="plan-table" aria-label="${attr('Matriz 5W2H de '+title)}">
        <colgroup><col class="plan-what"><col class="plan-why"><col class="plan-where"><col class="plan-when"><col class="plan-who"><col class="plan-how"><col class="plan-cost"><col class="plan-state"></colgroup>
        <thead><tr>${headers}<th scope="col">Situação</th></tr></thead>
        <tbody>${body || '<tr><td class="plan-empty" colspan="8">Nenhuma ação cadastrada neste plano.</td></tr>'}</tbody>
      </table>
    </div></section>`;
}

function planPrintReport(p, t) {
  const org = origin(p, t);
  const title = t.title === TOOL.plan.name ? 'Plano de ação 5W2H' : t.title;
  return `<article class="plan-print"><header>
    <div class="row">${companyBadge(tenant)}<b>${esc(tenant.name)} · ${esc(tenant.code)}</b></div>
    <small>${esc(p.code)} · D${t.stage + 1} · ${esc(STAGES[t.stage].name)}</small>
    <h1>${esc(title)}</h1><p>${esc(p.title)}</p>${henryReportNotice(p)}
    ${org.parent ? `<p>Entrada de ${esc(org.parent.title)} · ${esc(org.result?.label)}</p>` : ''}
    </header>${planMatrix(t.rows, t.title)}</article>`;
}
