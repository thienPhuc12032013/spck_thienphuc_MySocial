let currentUser = localStorage.getItem("currentUser");
let profiles = JSON.parse(localStorage.getItem("profiles")) || {};

if(!currentUser) { location.href = "../login/login.html"; }

function showToast(msg) {
  let t = document.getElementById("toastMsg");
  t.innerText = msg; t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 3000);
}

function toggleMenu() {
  let m = document.getElementById("dropdownMenu");
  m.style.display = m.style.display === "block" ? "none" : "block";
}
document.addEventListener("click", e => {
  if(!e.target.closest(".nav-dropdown-wrap")) {
    let m = document.getElementById("dropdownMenu");
    if(m) m.style.display = "none";
  }
});

var PALETTE = {
  pink:   { primary: '#ff2d55', g1: '#ff2d55', g2: '#ff7a18' },
  blue:   { primary: '#0ea5e9', g1: '#00c6ff', g2: '#0072ff' },
  green:  { primary: '#10b981', g1: '#11998e', g2: '#38ef7d' },
  purple: { primary: '#818cf8', g1: '#667eea', g2: '#764ba2' }
};

function applyColorNow(color) {
  var c = PALETTE[color] || PALETTE.pink;
  var root = document.documentElement;
  root.style.setProperty('--primary',  c.primary);
  root.style.setProperty('--gradient', 'linear-gradient(135deg, ' + c.g1 + ', ' + c.g2 + ')');
}

function setTheme(mode) {
  localStorage.setItem("themeMode", mode);
  updateThemeUI();
  showToast(mode === "dark" ? "🌙 Đã bật Dark Mode" : "☀️ Đã bật Light Mode");
}

function setColor(color) {
  localStorage.setItem("themeColor", color);
  applyColorNow(color);
  updateColorUI();
  let names = { pink:"Đỏ hồng", blue:"Xanh dương", green:"Xanh lá", purple:"Tím" };
  showToast("🎨 Màu chủ đề: " + (names[color]||color));
}

function updateThemeUI() {
  let mode = localStorage.getItem("themeMode") || "dark";
  document.getElementById("darkCheck").style.display = mode === "dark" ? "block" : "none";
  document.getElementById("lightCheck").style.display = mode === "light" ? "block" : "none";
}

function updateColorUI() {
  let color = localStorage.getItem("themeColor") || "pink";
  document.querySelectorAll(".color-swatch").forEach(el => {
    el.classList.toggle("active", el.dataset.color === color);
  });
}

function logout(){ localStorage.removeItem("currentUser"); location.href = "../login/login.html"; }

window.onload = function() {
  profiles = JSON.parse(localStorage.getItem("profiles")) || {};
  let navAvatar = document.getElementById("navAvatar");
  if(profiles[currentUser]?.avatar) {
    navAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">`;
  } else {
    navAvatar.innerHTML = `<span style="font-weight:700;font-size:15px;">${(profiles[currentUser]?.displayName||currentUser)[0].toUpperCase()}</span>`;
  }
  updateThemeUI();
  updateColorUI();
};
