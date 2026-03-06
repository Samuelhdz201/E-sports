const form = document.getElementById("loginForm");
const message = document.getElementById("message");

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    message.textContent = "Todos los campos son obligatorios";
    message.style.color = "#ff4444";
    return;
  }

  message.textContent = "Verificando...";
  message.style.color = "rgba(255,255,255,0.7)";

  try {
    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      message.textContent = "❌ " + (data.error || "Credenciales incorrectas");
      message.style.color = "#ff4444";
      return;
    }

    // Guardar el token JWT
    localStorage.setItem("token", data.token);
    localStorage.setItem("loggedIn", "true");

    message.textContent = "✅ Acceso concedido, entrando...";
    message.style.color = "lightgreen";

    setTimeout(() => {
      window.location.href = "noticias.html";
    }, 800);

  } catch (err) {
    message.textContent = "❌ No se pudo conectar al servidor. ¿Está corriendo el backend?";
    message.style.color = "#ff4444";
  }
});