const token = localStorage.getItem("token");
if (!token) window.location.href = "login.html";

const container = document.getElementById("noticiasContainer");
let todasNoticias = [];
let categoriaActual = 'esports';

async function cargarNoticias(query = 'esports') {
  try {
    container.innerHTML = '<p style="color:white">Cargando noticias...</p>';

    const res = await fetch(`http://localhost:3000/api/noticias?q=${encodeURIComponent(query)}`);
    const noticias = await res.json();

    todasNoticias = noticias;
    renderNoticias(noticias);

  } catch (error) {
    container.innerHTML = '<p style="color:red">Error al cargar noticias.</p>';
    console.error(error);
  }
}

function renderNoticias(noticias) {
  container.innerHTML = '';

  if (!noticias.length) {
    container.innerHTML = '<p style="color:orange">No se encontraron noticias.</p>';
    return;
  }

  noticias.forEach(n => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${n.urlToImage ? `<img src="${n.urlToImage}" alt="${n.title}" style="width:100%;height:160px;object-fit:cover;border-radius:8px;margin-bottom:10px;">` : ''}
      <h3 style="color:#ff4500;margin-bottom:8px">${n.title}</h3>
      <p style="font-size:14px;opacity:0.8;line-height:1.5">${n.description || ''}</p>
      <p style="font-size:12px;opacity:0.5;margin-top:8px">${new Date(n.publishedAt).toLocaleDateString('es-MX')}</p>
      <a href="${n.url}" target="_blank" style="color:#ff6600;font-size:13px;margin-top:8px;display:inline-block;">Leer más →</a>
    `;
    container.appendChild(card);
  });
}

function filtrarNoticias() {
  const busqueda = document.getElementById('buscador').value.toLowerCase();
  const filtradas = todasNoticias.filter(n =>
    n.title?.toLowerCase().includes(busqueda) ||
    n.description?.toLowerCase().includes(busqueda)
  );
  renderNoticias(filtradas);
}

function cambiarCategoria(query) {
  // Quitar active de todos
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  
  // Poner active al botón correcto
  const mapa = {
    'esports': 'cat-esports',
    'valorant OR league of legends OR CS2': 'cat-juegos',
    'torneo gaming competitivo': 'cat-torneos',
    'PC gaming hardware computadora': 'cat-pc'
  };
  document.getElementById(mapa[query])?.classList.add('active');

  categoriaActual = query;
  cargarNoticias(query);
}

cargarNoticias();