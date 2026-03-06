// Verificar que el usuario esté logueado
const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "login.html";
}

const noticias = [
  {
    titulo: "Nuevo meta en Valorant competitivo",
    desc: "Los equipos profesionales adoptan nuevas estrategias tras el último parche de agentes."
  },
  {
    titulo: "Riot anuncia cambios en Worlds",
    desc: "El formato del campeonato mundial cambiará radicalmente para la próxima temporada."
  },
  {
    titulo: "Nuevo mapa en Warzone",
    desc: "El battle royale estrena escenario con mecánicas de terreno dinámico nunca vistas."
  },
  {
    titulo: "CS2 rompe récords de jugadores",
    desc: "El shooter alcanza su pico histórico de jugadores simultáneos en Steam."
  },
  {
    titulo: "Fortnite vuelve a escena competitiva",
    desc: "Epic Games anuncia el regreso del circuito competitivo con millones en premios."
  }
];

const container = document.getElementById("noticiasContainer");

noticias.forEach(noticia => {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h3 style="color:#ff4500;margin-bottom:8px">${noticia.titulo}</h3>
    <p style="font-size:14px;opacity:0.8;line-height:1.5">${noticia.desc}</p>
  `;
  container.appendChild(card);
});
