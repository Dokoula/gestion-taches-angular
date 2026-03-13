fetch("http://localhost:8000/api/auth/register/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: "testuser999",
    password: "Password123!",
    email: "t@s.com",
    type_utilisateur: "etudiant"
  })
}).then(res => res.json()).then(console.log);
