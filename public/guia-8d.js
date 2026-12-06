'use strict';

function guide() {
  const steps = [
    {
      phase: 'Preparação opcional', icon: 'alert',
      question: 'O que precisa de atenção antes de abrir a investigação?',
      actions: [
        'Registre quem percebeu o desvio, onde ele está e se já chegou ao cliente.',
        'Se houver risco imediato, acione o responsável e siga o procedimento de emergência do local. Identifique o que ficou sob controle.'
      ],
      example: 'Na expedição, a conferente notou embalagens vazias com folga em um pallet pronto para embarque. Ela registrou a identificação, comunicou o líder e o pallet ficou retido para avaliação.',
      evidence: 'Registre a ocorrência, o responsável avisado e a medida inicial. Se a situação dispensar resposta de emergência, comece em D1.',
      tools: [['check', 'Anote a identificação, o local e a condição encontrada.']]
    },
    {
      phase: 'Organização', icon: 'team',
      question: 'Quem conhece a operação e quem pode decidir sobre a mudança?',
      actions: [
        'Convide quem executa o trabalho, quem recebe a saída do processo e quem pode aprovar um teste.',
        'Escolha o líder. Combine o que cada pessoa vai levantar e quando a equipe volta a se reunir.'
      ],
      example: 'Quem arqueia os pallets explica a montagem. A conferente mostra como libera a carga. A Qualidade organiza os registros e o líder da expedição responde pela retenção e pelos recursos do teste.',
      evidence: 'Registre os integrantes, o papel de cada um e o líder. Cada tarefa inicial precisa ter um responsável que aceitou executá-la.',
      tools: [['plan', 'Distribua as primeiras tarefas com responsável e prazo.']]
    },
    {
      phase: 'Definição do problema', icon: 'target',
      question: 'Qual foi a diferença entre o que se esperava e o que foi encontrado?',
      actions: [
        'Compare o que aconteceu com o requisito de aceitação. Descreva algo que outra pessoa consiga observar ou medir.',
        'Delimite produto, posto, turno e período. Conte quantos foram afetados e quantos foram avaliados, na mesma unidade.'
      ],
      example: 'No turno B, 3 de 20 pallets altos de embalagens vazias apresentaram folga na conferência. O padrão interno exigia embalagens firmes. Na mesma conferência, foram verificados 10 pallets baixos e os 10 atenderam ao padrão.',
      evidence: 'A descrição informa o desvio, o requisito, o local, o período e a quantidade afetada em relação ao total verificado.',
      tools: [['isnot', 'Compare pallets altos e baixos, turnos e postos.'], ['check', 'Conte afetados e verificados por condição.']]
    },
    {
      phase: 'Proteção imediata', icon: 'box',
      question: 'Como impedir que o desvio avance enquanto a equipe investiga?',
      actions: [
        'Parta do último registro conforme para delimitar o material suspeito. Verifique posto, estoque, carga em trânsito e cliente, quando aplicável.',
        'Defina quem retém, quem confere e quem pode liberar. Verifique se o controle temporário detecta o desvio.'
      ],
      example: 'A equipe rastreou os pallets altos desde a última conferência conforme. Identificou os lotes no estoque e na doca e acrescentou uma conferência temporária antes de liberar as cargas.',
      evidence: 'Liste o material coberto, as quantidades retidas e liberadas, a evidência da conferência e o critério para retirar a contenção.',
      tools: [['plan', 'Atribua a retenção, a triagem e a liberação.'], ['check', 'Rastreie a decisão tomada para cada pallet.']]
    },
    {
      phase: 'Investigação', icon: 'search',
      question: 'O que gerou a falha e por que o controle deixou passar?',
      actions: [
        'Ouça a equipe e separe as hipóteses de ocorrência das hipóteses de escape. Compare uma condição com falha e outra conforme.',
        'Teste cada hipótese escolhida. Investigue também qual regra, documento ou decisão permitiu que a condição continuasse.'
      ],
      example: 'Em um teste controlado, a folga reapareceu quando a equipe aplicou ao pallet alto a instrução do pallet baixo. A ficha de liberação perguntava apenas se a fita estava presente. Na revisão, a equipe viu que o documento não distinguia as alturas.',
      evidence: 'Vincule cada causa ao teste e ao resultado observado. Registre também o ponto de escape e o que permitiu a falha no sistema.',
      tools: [['fish', 'Organize as hipóteses levantadas no posto.'], ['why', 'Aprofunde ocorrência e escape em análises separadas.']]
    },
    {
      phase: 'Decisão', icon: 'tools',
      question: 'Qual mudança atua na causa e como testá-la antes de ampliar?',
      actions: [
        'Escolha uma medida para a causa de ocorrência e outra para o escape. Compare alternativas, riscos e recursos necessários.',
        'Defina o critério de aprovação antes do piloto. Teste a mudança em condições que representem o processo.'
      ],
      example: 'No piloto, a equipe testou uma instrução por altura e uma ficha com o critério de firmeza. Os 10 pallets altos preparados conforme a nova instrução passaram na conferência. Em uma simulação controlada, a ficha também identificou a folga preparada para testar o controle.',
      evidence: 'Registre a alternativa escolhida, o critério definido antes do teste, o resultado do piloto e a decisão de implantar ou ajustar.',
      tools: [['plan', 'Planeje a mudança e o piloto.'], ['check', 'Confronte cada resultado com o critério de aceitação.']]
    },
    {
      phase: 'Validação em produção', icon: 'chart',
      question: 'A mudança funciona na rotina, inclusive no turno em que houve falha?',
      actions: [
        'Implante a ação aprovada e acompanhe o mesmo defeito com o mesmo critério de medição. Separe os resultados por turno ou condição relevante.',
        'Compare o antes e o depois. Quem responde pela liberação deve avaliar o período e a amostra antes de retirar a contenção.'
      ],
      example: 'No turno B, a folga passou de 3 em 20 pallets altos (15%) para 0 em 40 (0%). A Qualidade também conferiu os demais turnos e só então registrou a decisão sobre a conferência temporária.',
      evidence: 'Anexe os registros de produção, o período e os totais comparados. Identifique quem aprovou manter ou retirar a contenção e por quê.',
      tools: [['check', 'Acompanhe o indicador antes e depois da implantação.']]
    },
    {
      phase: 'Padronização', icon: 'layers',
      question: 'Onde mais o mesmo problema pode acontecer?',
      actions: [
        'Atualize a instrução do posto e o plano de controle. Registre a revisão e acompanhe se os turnos conseguem aplicar o novo padrão.',
        'Verifique outros produtos, postos ou unidades com a mesma condição. Registre onde a mudança se aplica e quem vai conferir.'
      ],
      example: 'A Qualidade revisou a instrução por altura e a ficha de liberação. Em dois outros postos que também montavam pallets altos, os responsáveis verificaram a aplicação do mesmo critério com os operadores.',
      evidence: 'Identifique os documentos revisados, quem recebeu a orientação e quais processos semelhantes foram avaliados.',
      tools: [['plan', 'Distribua as revisões e a aplicação nos outros postos.'], ['check', 'Verifique no posto se o novo padrão está em uso.']]
    },
    {
      phase: 'Aprendizado', icon: 'flag',
      question: 'Que evidência permite encerrar o caso e o que a equipe aprendeu?',
      actions: [
        'Reúna a descrição inicial, as causas verificadas e os resultados após a mudança. Confirme o acompanhamento combinado.',
        'Registre a aprovação, a lição que outras equipes poderão usar e a contribuição de quem detectou, conteve e resolveu o problema.'
      ],
      example: 'Em quatro semanas, a equipe verificou 120 pallets altos, incluindo os 40 da validação inicial. Nenhum apresentou folga. O líder aprovou o relatório e reconheceu a conferente que detectou o desvio e os operadores que ajudaram a testar a mudança.',
      evidence: 'Reúna o histórico, a evidência de eficácia sustentada, a aprovação final e a lição aprendida no relatório 8D.',
      tools: [['check', 'Confira a presença das evidências antes de aprovar o relatório.']]
    }
  ];

  const project = selected();
  const finished = project ? done(project) : 0;
  const inProgress = project && finished < STAGES.length ? current(project) + 1 : null;
  const firstStep = project ? (inProgress ?? STAGES.length) : 1;
  const nameOf = i => i ? STAGES[i - 1].name : 'Preparação e resposta inicial';
  const shortOf = i => i ? STAGES[i - 1].short : 'Preparação';
  const rail = steps.map((_, i) => {
    const completed = i > 0 && project?.steps[i - 1]?.done;
    const status = completed ? 'Concluída no projeto' : i === inProgress ? 'Atual no projeto' : '';
    const marker = completed ? `<span class="mg-done" title="${status}">${ico('check', 14)}</span>` :
      i === inProgress ? '<span class="mg-current">Atual</span>' : '';
    return `<button type="button" role="tab" class="mg-tab" id="mg-tab-${i}" data-step="${i}"
        aria-selected="${i === firstStep}" aria-controls="mg-panel" tabindex="${i === firstStep ? 0 : -1}"
        aria-label="${esc([`D${i}`, nameOf(i), i === 0 ? 'Opcional' : status].filter(Boolean).join(', '))}">
        <span class="mg-node${completed ? ' is-done' : ''}">D${i}</span>
        <span class="mg-short">${esc(shortOf(i))}</span>${marker}</button>`;
  }).join('');
  const progress = project
    ? `<span class="mg-project-code" title="${attr(project.title)}">${esc(project.code)}</span><span>${finished} de ${STAGES.length} concluídas</span>${inProgress ? `<span class="mg-mobile-stage">Atual D${inProgress}</span>` : ''}`
    : '<span>D0 opcional e oito disciplinas</span>';

  modal('Guia do método 8D', `<div class="method-guide">
    <nav class="mg-route" aria-labelledby="mg-route-label">
      <div class="mg-route-head"><h3 id="mg-route-label">Linha do tempo</h3><p>${progress}</p></div>
      <div class="mg-rail-scroll"><div class="mg-track" role="tablist" aria-labelledby="mg-route-label">${rail}</div></div>
    </nav>
    <div class="mg-reader">
      <section id="mg-panel" role="tabpanel" tabindex="0"></section>
      <div class="mg-pager">
        <button type="button" class="mg-prev">${ico('go', 15)} Anterior</button>
        <button type="button" class="mg-next"></button>
      </div>
    </div>
  </div>`);
  const dialog = $('#modal');
  const root = dialog.querySelector('.method-guide');
  const title = dialog.querySelector('.dhead h2');
  title.id = 'mg-title';
  title.insertAdjacentHTML('beforebegin', `<span class="mg-book">${ico('guide', 24)}</span>`);
  title.insertAdjacentHTML('afterend', '<p class="mg-intro">Selecione uma etapa para ver como executar e o que registrar.</p>');
  dialog.setAttribute('aria-labelledby', title.id);

  const track = root.querySelector('.mg-track');
  const scroller = root.querySelector('.mg-rail-scroll');
  const tabs = [...track.querySelectorAll('[role="tab"]')];
  const panel = root.querySelector('#mg-panel');
  const prev = root.querySelector('.mg-prev');
  const next = root.querySelector('.mg-next');
  const narrow = matchMedia('(max-width: 700px)');
  let active = firstStep;

  function detail(i) {
    const item = steps[i];
    const fields = i ? STAGES[i - 1].fields : ['D0 · Resposta de emergência, se aplicável'];
    const tools = item.tools.map(([key, use]) =>
      `<li><span class="mg-tool-icon">${ico(TOOL[key].icon, 17)}</span><div><strong>${esc(TOOL[key].name)}</strong><span>${esc(use)}</span></div></li>`
    ).join('');
    return `<div class="mg-detail">
      <div class="mg-phase"><span>D${i}</span>${ico(item.icon, 15)}${esc(item.phase)}</div>
      <h3>${esc(nameOf(i))}</h3><p class="mg-question">${esc(item.question)}</p>
      <section class="mg-actions"><h4>Como executar</h4><ol>${item.actions.map(a => `<li>${esc(a)}</li>`).join('')}</ol></section>
      <aside class="mg-case"><div class="mg-case-title">${ico('box', 17)}<strong>Exemplo fictício</strong><span>Arqueamento de embalagens vazias</span></div><p>${esc(item.example)}</p></aside>
      <section class="mg-evidence"><span class="mg-evidence-icon">${ico('checklist', 20)}</span><div><h4>${i === STAGES.length ? 'Para encerrar' : 'Para avançar'}</h4><p>${esc(item.evidence)}</p></div></section>
      <section class="mg-tools"><h4>Ferramentas indicadas</h4><ul>${tools}</ul></section>
      <details class="mg-disclosure"><summary>${ico('report', 17)} Campos do relatório ${ico('go', 15)}</summary>
        <ul>${fields.map(field => `<li>${esc(field)}</li>`).join('')}</ul></details>
      <details class="mg-disclosure"><summary>${ico('info', 17)} Junção, dados e referências ${ico('go', 15)}</summary>
        <div><h5>Como usar a junção</h5><p>No Ishikawa, selecione uma hipótese em Junção e abra os 5 Porquês como ferramenta auxiliar. Com a causa verificada, use outra junção para levar a conclusão ao 5W2H em D5.</p>
        <h5>Dados da empresa</h5><p>Seu login dá acesso aos projetos da empresa vinculada. Henry consulta a base local de casos. O acesso e a gravação dos projetos exigem conexão.</p>
        <h5>Referências</h5><p>Dossiê Bibliográfico da Metodologia 8D fornecido ao projeto. O método foi estruturado pela Ford Motor Company. O retrato do Henry 8D usa linhas e pontos de uma rede neural.</p>
        <a href="https://asq.org/quality-resources/eight-disciplines-8d" target="_blank" rel="noopener">Consultar o método na ASQ</a></div></details>
    </div>`;
  }

  function showNode() {
    const node = tabs[active].getBoundingClientRect();
    const frame = scroller.getBoundingClientRect();
    if (narrow.matches) {
      if (node.left < frame.left || node.right > frame.right)
        scroller.scrollLeft += (node.left + node.right - frame.left - frame.right) / 2;
    } else {
      if (node.top < frame.top) scroller.scrollTop += node.top - frame.top;
      if (node.bottom > frame.bottom) scroller.scrollTop += node.bottom - frame.bottom;
    }
  }

  function select(i, moveFocus = false) {
    active = i;
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === i));
      tab.tabIndex = n === i ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    panel.innerHTML = detail(i);
    panel.scrollTop = 0;
    prev.disabled = i === 0;
    prev.setAttribute('aria-label', i ? `Etapa anterior, D${i - 1}, ${nameOf(i - 1)}` : 'Etapa anterior');
    const last = i === steps.length - 1;
    next.innerHTML = last ? `Fechar guia ${ico('check', 16)}` : `Próxima etapa ${ico('go', 15)}`;
    next.setAttribute('aria-label', last ? 'Fechar guia' : `Próxima etapa, D${i + 1}, ${nameOf(i + 1)}`);
    if (moveFocus) tabs[i].focus({preventScroll: true});
    showNode();
  }

  function orient() {
    track.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
    showNode();
  }
  track.addEventListener('click', event => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) select(Number(tab.dataset.step), true);
  });
  track.addEventListener('keydown', event => {
    const back = narrow.matches ? 'ArrowLeft' : 'ArrowUp';
    const forward = narrow.matches ? 'ArrowRight' : 'ArrowDown';
    const keys = {Home: 0, End: steps.length - 1, [back]: (active + steps.length - 1) % steps.length, [forward]: (active + 1) % steps.length};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    select(keys[event.key], true);
  });
  prev.addEventListener('click', () => { if (active > 0) select(active - 1, true); });
  next.addEventListener('click', () => { if (active === steps.length - 1) close(); else select(active + 1, true); });
  narrow.addEventListener('change', orient);
  dialog.addEventListener('close', () => {
    narrow.removeEventListener('change', orient);
    dialog.removeAttribute('aria-labelledby');
  }, {once: true});
  orient();
  select(firstStep, true);
}
