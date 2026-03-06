const form = document.getElementById("registerForm");
const message = document.getElementById("message");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const full_name = document.getElementById("full_name").value.trim();
  const username  = document.getElementById("username").value.trim();
  const email     = document.getElementById("email").value.trim();
  const password  = document.getElementById("password").value.trim();
  const curp      = document.getElementById("curp").value.trim().toUpperCase();

  // Validaciones básicas del lado cliente
  if (!full_name || !username || !email || !password || !curp) {
    message.textContent = "❌ Todos los campos son obligatorios";
    message.style.color = "#ff4444";
    return;
  }

  if (password.length < 6) {
    message.textContent = "❌ La contraseña debe tener mínimo 6 caracteres";
    message.style.color = "#ff4444";
    return;
  }

  if (curp.length !== 18) {
    message.textContent = "❌ La CURP debe tener 18 caracteres";
    message.style.color = "#ff4444";
    return;
  }

  message.textContent = "Registrando...";
  message.style.color = "rgba(255,255,255,0.7)";

  try {
    const res = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, username, email, password, curp })
    });

    const data = await res.json();

    if (!res.ok) {
      message.textContent = "❌ " + (data.error || "Error al registrarse");
      message.style.color = "#ff4444";
      return;
    }

    message.textContent = "✅ Registro exitoso. Redirigiendo al login...";
    message.style.color = "lightgreen";

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);

  } catch (err) {
    message.textContent = "❌ No se pudo conectar al servidor. ¿Está corriendo el backend?";
    message.style.color = "#ff4444";
  }
});