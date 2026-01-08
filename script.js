// Logic login: cek user, simpan currentUser, lalu redirect sesuai role.
// Untuk proses login, cek email dan password, menyimpan currentUser, dan redirect sesuai role

// ------------------------------------------------------------------------
// 1. INISIALISASI USER DEFAULT (hanya sekali saat pertama kali aplikasi dibuka)
// ------------------------------------------------------------------------
if (!localStorage.getItem("users")) {
  const defaultUsers = [
    { id: 1, email: "manager@todo.com", password: "12345", role_id: 1 },
    { id: 2, email: "employee@todo.com", password: "12345", role_id: 2 }
  ];

  // Simpan ke localStorage
  localStorage.setItem("users", JSON.stringify(defaultUsers));
}

// ------------------------------------------------------------------------
// 2. LOAD SAAT HALAMAN LOGIN SIAP
// ------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const errorMsg = document.getElementById("errorMsg");

  // Jika user sudah login → langsung arahkan sesuai role
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (currentUser) {
    redirectByRole(currentUser.role_id);
    return;
  }

  // --------------------------------------------------------------------
  // 3. FORM LOGIN — proses login di sini
  // --------------------------------------------------------------------
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    const users = JSON.parse(localStorage.getItem("users")) || [];

    // Cari user berdasarkan email + password
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      // Simpan data user ke localStorage
      localStorage.setItem("currentUser", JSON.stringify(user));

      // Arahkan sesuai role
      redirectByRole(user.role_id);
    } else {
      errorMsg.textContent = "Email atau password salah ❌";
    }
  });

  // --------------------------------------------------------------------
  // 4. TEMA / DARK MODE DI LOGIN
  //    (login mengikuti tema terakhir yang dipakai di dashboard)
  // --------------------------------------------------------------------
  const savedTheme = localStorage.getItem("theme");

  // Kalau dark mode sebelumnya aktif, terapkan ke halaman login
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
  }
});

// ------------------------------------------------------------------------
// 5. FUNGSI REDIRECT BERDASARKAN ROLE
//    role_id: 1 = Manager, 2 = Employee
// ------------------------------------------------------------------------
function redirectByRole(role_id) {
  if (role_id === 1) {
    window.location.href = "manager.html";
  } else if (role_id === 2) {
    window.location.href = "employee.html";
  }
}
