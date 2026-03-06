// Verificar que el usuario esté logueado
const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "login.html";
}

const torneos = [
  {
    nombre: "Valorant Pro League",
    estado: "🟢 Activo",
    premio: "$5,000 MXM",
    fecha: "Inscripciones abiertas hasta el 10 de marzo"
  },
  
  {
    nombre: "League of Legends Open",
    estado: "🟢 Activo",
    premio: "$3,000 MXM",
    fecha: "Inscripciones abiertas hasta el 15 de marzo"
  },
  {
    nombre: "Warzone Cup",
    estado: "🟡 Próximamente",
    premio: "$2,000 MXM",
    fecha: "Inicia el 1 de abril"
  },
  {
    nombre: "CS2 Masters",
    estado: "🟢 Activo",
    premio: "$8,000 MXM",
    fecha: "Inscripciones abiertas hasta el 20 de marzo"
  },
  {
    nombre: "Fortnite Arena",
    estado: "🟡 Próximamente",
    premio: "$1,500 MXM",
    fecha: "Inicia el 15 de abril"
  }
];

const container = document.getElementById("torneosContainer");

torneos.forEach(t => {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h3>${t.nombre}</h3>
    <p>${t.estado} &nbsp;|&nbsp; Premio: <strong>${t.premio}</strong></p>
    <p style="margin-top:8px;font-size:13px;opacity:0.7">${t.fecha}</p>
  `;
  container.appendChild(card);
});