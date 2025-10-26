// ====================================================================
// 1. SELETORES DE ELEMENTOS (DOM)
// ====================================================================

// Botões principais e elementos de controle
const helpBtn = document.getElementById('helpBtn');
const formBtn = document.getElementById('formBtn');
const infoBtn = document.getElementById('infoBtn');
const panicBtn = document.getElementById('panicBtn');

// Modais e tela de disfarce
const modalForm = document.getElementById('modalForm');
const modalInfo = document.getElementById('modalInfo');
const disguise = document.getElementById('disguise');

// Botões de ação e fechamento nos modais
const closeForm = document.getElementById('closeForm');
const closeInfo = document.getElementById('closeInfo');
const sendBtn = document.getElementById('sendBtn');
const downloadBtn = document.getElementById('downloadBtn');

// Campos do formulário
const desc = document.getElementById('desc');
const who = document.getElementById('who');
const where = document.getElementById('where');
const when = document.getElementById('when');

// Ações rápidas de chat
const chatQuick = document.querySelectorAll('.quick');


// ====================================================================
// 2. FUNÇÕES DE UTILIDADE
// ====================================================================

/**
 * Coleta os dados do formulário e retorna um objeto.
 * @returns {object} Dados da denúncia.
 */
function collectData(){
  return {
    desc: desc.value.trim(),
    who: who.value.trim(),
    where: where.value.trim(),
    when: when.value.trim(),
    createdAt: new Date().toISOString()
  };
}

/**
 * Formata os dados da denúncia em um relatório de texto.
 * @param {object} d - Dados da denúncia.
 * @returns {string} Relatório formatado.
 */
function formatReport(d){
  return `--- Denúncia Anônima (Voz Segura) ---

Data do relatório: ${new Date().toLocaleString()}

Descrição:
${d.desc || '—'}

Agressor (parentesco / descrição):
${d.who || '—'}

Local (cidade / bairro):
${d.where || '—'}

Data / quando:
${d.when || '—'}

Observações:
(Se puder, anote horários, evidências e outras informações úteis.)

Este relatório foi gerado com o protótipo Voz Segura.
`;
}

/**
 * Salva os dados da denúncia no localStorage (histórico local).
 * @param {object} d - Dados da denúncia.
 */
function saveLocal(d){
  try {
    const history = JSON.parse(localStorage.getItem('voz_hist')||'[]');
    history.unshift(d);
    // Limita o histórico a 30 entradas
    localStorage.setItem('voz_hist', JSON.stringify(history.slice(0,30)));
  } catch(e){
    console.error("Erro ao salvar no localStorage:", e);
  }
}

/**
 * Controla a visibilidade dos modais.
 * @param {HTMLElement} modal - O elemento modal.
 * @param {boolean} show - Se deve mostrar (true) ou esconder (false).
 */
function toggleModal(modal, show){
  if (show) {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
  } else {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }
}


// ====================================================================
// 3. LISTENERS DE EVENTOS PRINCIPAIS
// ====================================================================

// Ações rápidas de chat: preenchem a descrição e abrem o formulário
chatQuick.forEach(q => q.addEventListener('click', () => {
  desc.value = q.dataset.msg;
  toggleModal(modalForm, true);
}));

// Botão "Preciso de ajuda" (Ação rápida)
helpBtn.addEventListener('click', () => {
  toggleModal(modalForm, true);
  // Vibração discreta para feedback tátil em dispositivos móveis
  navigator.vibrate?.(200);
});

// Abertura dos modais
formBtn.addEventListener('click', () => toggleModal(modalForm, true));
infoBtn.addEventListener('click', () => toggleModal(modalInfo, true));

// Fechamento dos modais
closeForm.addEventListener('click', () => toggleModal(modalForm, false));
closeInfo.addEventListener('click', () => toggleModal(modalInfo, false));

// ====================================================================
// 4. LÓGICA DE ENVIO E DOWNLOAD
// ====================================================================

// Enviar: simula o envio via mailto e salva localmente
sendBtn.addEventListener('click', ()=> {
  const data = collectData();

  if(!data.desc){
    alert('Por favor, tente descrever o que está acontecendo (mesmo que curto).');
    return;
  }

  saveLocal(data);

  // Compor mailto
  const subject = encodeURIComponent('Denúncia anônima — Voz Segura');
  const body = encodeURIComponent(formatReport(data));
  const mailto = `mailto:?subject=${subject}&body=${body}`;

  // Abrir cliente de email (simulação de envio imediato)
  window.location.href = mailto;

  toggleModal(modalForm, false);
  
  // Feedback para o usuário
  setTimeout(()=> alert('Se não houver um aplicativo de e-mail configurado, você pode baixar o relatório (botão "Baixar relatório") e enviar por outro meio.'), 500);
});

// Download do relatório como .txt
downloadBtn.addEventListener('click', ()=> {
  const data = collectData();
  const content = formatReport(data);
  
  // Criação e download do arquivo Blob
  const blob = new Blob([content], {type:'text/plain;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; 
  a.download = 'denuncia_vozsegura.txt'; 
  document.body.appendChild(a);
  a.click(); 
  
  // Limpeza
  a.remove(); 
  URL.revokeObjectURL(url);
});


// ====================================================================
// 5. LÓGICA DE PÂNICO / DISFARCE
// ====================================================================

// Ativar tela de disfarce
panicBtn.addEventListener('click', ()=> {
  toggleModal(modalForm, false); // Garante que o modal de formulário feche
  toggleModal(modalInfo, false); // Garante que o modal de info feche
  disguise.classList.add('active');
});

// Lógica para sair do disfarce via código secreto "000" (keydown)
let secretBuffer = '';
document.addEventListener('keydown', (e)=>{
  // Só processa se a tela de disfarce estiver ativa
  if(!disguise.classList.contains('active')) return;

  // Aceita números
  if(e.key >= '0' && e.key <= '9'){
    secretBuffer += e.key;
    
    // Atualiza a tela da calculadora (simulação)
    const calcScreen = document.getElementById('calcScreen');
    if (calcScreen) calcScreen.textContent = secretBuffer.slice(-10); // Mostra os últimos 10 dígitos

    if(secretBuffer.endsWith('000')){
      disguise.classList.remove('active');
      secretBuffer = '';
    }
  } else if(e.key === 'Escape'){
    // Saída rápida com Escape
    disguise.classList.remove('active');
    secretBuffer = '';
  }

  // Limita o buffer para evitar estouro de memória (embora improvável)
  if(secretBuffer.length > 50) secretBuffer = secretBuffer.slice(-5);
});

// Lógica para sair do disfarce via 3 toques rápidos (mobile)
let tapCount = 0; 
let lastTap = 0;
disguise.addEventListener('touchstart', (e)=>{
  const now = Date.now();
  // Se o toque for rápido (menos de 500ms do último)
  if(now - lastTap < 500) {
    tapCount++;
  } else {
    tapCount = 1; // Reinicia a contagem se o toque for lento
  }
  lastTap = now;
  
  if(tapCount >= 3) {
    disguise.classList.remove('active');
    tapCount = 0;
  }
});

// ====================================================================
// 6. ACESSIBILIDADE E BOAS PRÁTICAS
// ====================================================================

// Fechar modais e disfarce com a tecla Escape (melhoria de acessibilidade)
document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape'){
    toggleModal(modalForm, false);
    toggleModal(modalInfo, false);
    disguise.classList.remove('active'); // Mantido para o caso de o usuário estar no disfarce e pressionar Escape
  }
});

// Nota de protótipo: em produção, é crucial usar backend seguro, HTTPS e parcerias legais.
console.log('AVISO: Este é um protótipo. Em produção, garanta um backend seguro, HTTPS e parcerias locais (Conselho Tutelar, ONGs, etc.).');
