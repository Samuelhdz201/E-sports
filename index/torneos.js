const token = localStorage.getItem("token");
if (!token) window.location.href = "login.html";

const container = document.getElementById("torneosContainer");

function getEstado(torneo) {
  if (torneo.status === 'running') return '🟢 Activo';
  if (torneo.status === 'not_started') return '🟡 Próximamente';
  return '🔴 Finalizado';
}

function formatFecha(fecha) {
  if (!fecha) return 'Fecha por confirmar';
  return new Date(fecha).toLocaleDateString('es-MX', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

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
        <p style="margin-top:8px;font-size:13px;opacity:0.7">Inicio: ${formatFecha(t.begin_at)}</p>
        <p style="font-size:13px;opacity:0.7">Partidas: ${t.matches?.length || 0}</p>
        <button onclick="verBracket(${t.id}, '${t.name}')" 
          style="margin-top:12px; background:#ff6600; border:none; color:white; padding:8px 16px; border-radius:6px; cursor:pointer; font-weight:bold;">
          Ver Bracket
        </button>
      `;
      container.appendChild(card);
    });

  } catch (error) {
    container.innerHTML = '<p style="color:red">Error al cargar torneos.</p>';
    console.error(error);
  }
}

async function verBracket(torneoId, nombre) {
  const modal = document.getElementById('bracketModal');
  const bracketContainer = document.getElementById('bracketContainer');
  const titulo = document.getElementById('bracketTitulo');

  titulo.textContent = nombre;
  bracketContainer.innerHTML = '<p style="color:white">Cargando bracket...</p>';
  modal.style.display = 'block';

  try {
    const res = await fetch(`http://localhost:3000/api/torneos/${torneoId}/bracket`);
    const partidas = await res.json();

    if (!partidas.length) {
      bracketContainer.innerHTML = '<p style="color:orange">No hay bracket disponible para este torneo.</p>';
      return;
    }

    bracketContainer.innerHTML = partidas.map(p => `
      <div style="background:#2a2a2a; border-left:3px solid #ff6600; padding:12px; margin-bottom:10px; border-radius:6px;">
        <p style="color:#ff6600; font-weight:bold;">${p.name || 'Partida'}</p>
        <p style="color:white; font-size:13px;">
          ${p.opponents?.[0]?.opponent?.name || 'TBD'} 
          <strong style="color:#ff6600;"> vs </strong> 
          ${p.opponents?.[1]?.opponent?.name || 'TBD'}
        </p>
        <p style="color:gray; font-size:12px;">Estado: ${p.status} | ${formatFecha(p.begin_at)}</p>
      </div>
    `).join('');

  } catch (error) {
    bracketContainer.innerHTML = '<p style="color:red">Error al cargar bracket.</p>';
    console.error(error);
  }
}

function cerrarBracket() {
  document.getElementById('bracketModal').style.display = 'none';
}

cargarTorneos();