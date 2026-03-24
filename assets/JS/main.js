// Cores por gênero: bg = cor da lombada, text = cor do título na lombada,
// chip/chipText = badge no tooltip
const GENRE_COLORS = {
  'Ficção Científica': { bg: '#1a3a5c', text: '#90c8f0', chip: '#d0eafb', chipText: '#0c3057' },
  'Romance':           { bg: '#4a1535', text: '#f0a0c0', chip: '#fce8f2', chipText: '#6b1f4a' },
  'Fantasia':          { bg: '#2b1a4a', text: '#c8a8f8', chip: '#ede4fc', chipText: '#3d2070' },
  'Mistério':          { bg: '#1a2e1a', text: '#88d888', chip: '#ddf4dd', chipText: '#1a4a1a' },
  'História':          { bg: '#3d2a10', text: '#e8c080', chip: '#faecd8', chipText: '#5a3a10' },
  'Filosofia':         { bg: '#2a2a3d', text: '#a8a8e8', chip: '#e8e8fb', chipText: '#2a2a5a' },
  'Terror':            { bg: '#2a1010', text: '#e88080', chip: '#fce8e8', chipText: '#5a1a1a' },
  'Aventura':          { bg: '#103a2a', text: '#70d0a0', chip: '#d8f5e8', chipText: '#0f4030' },
};

// Alturas variadas para dar ritmo visual à prateleira (uma por livro, pelo id)
const HEIGHTS = [150, 160, 170, 180, 175, 155, 165, 185, 158, 172, 148, 178, 163, 155, 180, 168, 175, 152];

let books = [];       // dados carregados do JSON
let ratingMin = 0;    // filtro de nota mínima ativo

// ── INICIALIZAÇÃO ──
async function init() {
  try {
    const res = await fetch('./books.json');
    books = await res.json();
    populateFilters();
    applyFilters();
  } catch (err) {
    console.error('Erro ao carregar books.json:', err);
    document.getElementById('shelf').innerHTML =
      '<div class="empty-state">⚠️ Não foi possível carregar os livros.</div>';
  }
}

// ── FILTROS ──

// Preenche os <select> com os valores únicos do JSON
function populateFilters() {
  const autores = [...new Set(books.map(b => b.autor))].sort();
  const generos = [...new Set(books.map(b => b.genero))].sort();

  const sa = document.getElementById('filter-autor');
  const sg = document.getElementById('filter-genero');

  autores.forEach(a => {
    const o = document.createElement('option');
    o.value = a;
    o.textContent = a;
    sa.appendChild(o);
  });

  generos.forEach(g => {
    const o = document.createElement('option');
    o.value = g;
    o.textContent = g;
    sg.appendChild(o);
  });
}

// Lê os filtros ativos e re-renderiza a prateleira
function applyFilters() {
  const autor  = document.getElementById('filter-autor').value;
  const genero = document.getElementById('filter-genero').value;

  const filtered = books.filter(b =>
    (!autor  || b.autor  === autor)  &&
    (!genero || b.genero === genero) &&
    b.nota >= ratingMin
  );

  renderShelf(filtered);

  const badge = document.getElementById('count-badge');
  badge.textContent = filtered.length + (filtered.length === 1 ? ' livro' : ' livros');
}

// Altera o filtro de nota mínima e atualiza os botões
function setRating(val, btn) {
  ratingMin = val;
  document.querySelectorAll('.rating-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilters();
}

// ── RENDER ──

// Constrói o HTML de cada livro + tooltip e injeta na prateleira
function renderShelf(filteredBooks) {
  const shelf = document.getElementById('shelf');

  if (!filteredBooks.length) {
    shelf.innerHTML = '<div class="empty-state">📚 Nenhum livro encontrado com esses filtros.</div>';
    return;
  }

  shelf.innerHTML = filteredBooks.map(b => {
    const c = GENRE_COLORS[b.genero] || GENRE_COLORS['Ficção Científica'];
    const h = HEIGHTS[b.id - 1] || 170;
    const sobrenome = b.autor.split(' ').slice(-1)[0];

    return `
      <div class="book-wrap">

        <!--
          O .book-tooltip é IRMÃO do .book, não filho.
          Assim ele não herda o rotateY do livro e o texto fica sempre recto.
          O hover é disparado pelo .book-wrap (pai de ambos).
        -->
        <div class="book-tooltip">
          <div class="tooltip-title">${b.titulo}</div>
          <div class="tooltip-author">${b.autor}</div>
          <div class="tooltip-desc">${b.descricao}</div>
          <div class="tooltip-meta">
            <span class="tooltip-genre" style="background:${c.chip};color:${c.chipText}">${b.genero}</span>
            <span class="tooltip-rating"><span class="star">★</span> ${b.nota}</span>
          </div>
        </div>

        <div class="book" style="height:${h}px;">
          <div class="book-spine" style="background:${c.bg};">
            <span class="book-title-spine" style="color:${c.text}">${b.titulo}</span>
            <span class="book-author-spine" style="color:${c.text}99">${sobrenome}</span>
          </div>
        </div>

      </div>`;
  }).join('');
}

// ── ARRANQUE ──
document.addEventListener('DOMContentLoaded', init);
