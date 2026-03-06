// Verificar que el usuario esté logueado
const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "login.html";
}

const container = document.getElementById("torneosContainer");

// Función para obtener el estado del torneo
function getEstado(torneo) {
  if (torneo.status === 'running') return '🟢 Activo';
  if (torneo.status === 'not_started') return '🟡 Próximamente';
  return '🔴 Finalizado';
}

// Función para formatear fecha
function formatFecha(fecha) {
  if (!fecha) return 'Fecha por confirmar';
  return new Date(fecha).toLocaleDateString('es-MX', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

// Cargar torneos desde tu API
async function cargarTorneos() {
  try {
    container.innerHTML = '<p style="color:white">Cargando torneos...</p>';

    const res = await fetch('http://localhost:3000/api/torneos');
    const torneos = await res.json();

    container.innerHTML = '';

    torneos.forEach(t => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${t.name}</h3>
        <p>${getEstado(t)} &nbsp;|&nbsp; <strong>${t.league?.name || 'Liga Esports'}</strong></p>
        <p style="margin-top:8px;font-size:13px;opacity:0.7">
          Inicio: ${formatFecha(t.begin_at)}
        </p>
        <p style="font-size:13px;opacity:0.7">
          Partidas: ${t.matches?.length || 0}
        </p>
      `;
      container.appendChild(card);
    });

  } catch (error) {
    container.innerHTML = '<p style="color:red">Error al cargar torneos. Verifica que el servidor esté corriendo.</p>';
    console.error(error);
  }
}

cargarTorneos();