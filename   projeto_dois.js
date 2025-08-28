/* ========= Tema claro/escuro com persistência ========= */
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');
if (savedTheme) root.setAttribute('data-theme', savedTheme);
themeToggle.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
});

/* ========= Modelo de dados =========
   Cada tarefa: { id: number, texto: string, done: boolean }
*/
const form = document.getElementById('formNovaTarefa');
const campo = document.getElementById('campoTarefa');
const lista = document.getElementById('lista');
const contador = document.getElementById('contador');
const limparConcluidasBtn = document.getElementById('limparConcluidas');
const filtroBtns = document.querySelectorAll('.chip');

let tarefas = carregar();
let filtroAtual = 'all'; // 'all' | 'active' | 'done'

render();

/* ========= Eventos ========= */
// Adicionar tarefa com submit
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = campo.value.trim();
  if (!texto) return;
  tarefas.push({ id: Date.now(), texto, done: false });
  salvar(); render();
  form.reset(); campo.focus();
});

// Troca de filtro
filtroBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filtroBtns.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('is-active'); btn.setAttribute('aria-selected', 'true');
    filtroAtual = btn.dataset.filter;
    render();
  });
});

// Limpar concluídas
limparConcluidasBtn.addEventListener('click', () => {
  tarefas = tarefas.filter(t => !t.done);
  salvar(); render();
});

/* ========= Renderização ========= */
function render() {
  // Filtra lista
  const visiveis = tarefas.filter(t => {
    if (filtroAtual === 'active') return !t.done;
    if (filtroAtual === 'done') return t.done;
    return true;
  });

  // Limpa HTML
  lista.innerHTML = '';

  // Cria itens
  visiveis.forEach(t => {
    const li = document.createElement('li');
    li.className = 'item' + (t.done ? ' done' : '');
    li.setAttribute('data-id', t.id);

    // checkbox
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.className = 'check';
    check.checked = t.done;
    check.setAttribute('aria-label', 'Marcar tarefa como concluída');

    // texto
    const p = document.createElement('p');
    p.className = 'texto';
    p.textContent = t.texto;

    // botões
    const del = document.createElement('button');
    del.className = 'btn-icon';
    del.innerText = 'Excluir';

    // eventos de cada elemento
    check.addEventListener('change', () => {
      t.done = check.checked;
      salvar(); render();
    });

    del.addEventListener('click', () => {
      tarefas = tarefas.filter(x => x.id !== t.id);
      salvar(); render();
    });

    // monta item
    li.appendChild(check);
    li.appendChild(p);
    li.appendChild(del);
    lista.appendChild(li);
  });

  // Contador
  const ativas = tarefas.filter(t => !t.done).length;
  contador.textContent = `${tarefas.length} tarefa${tarefas.length !== 1 ? 's' : ''} — ${ativas} ativas`;
}

/* ========= Persistência ========= */
function salvar() {
  localStorage.setItem('todo_mylena', JSON.stringify(tarefas));
}
function carregar() {
  try {
    const raw = localStorage.getItem('todo_mylena');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}