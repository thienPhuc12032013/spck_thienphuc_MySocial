let currentUser = localStorage.getItem("currentUser");
let profiles = JSON.parse(localStorage.getItem("profiles")) || {};
let users = JSON.parse(localStorage.getItem("users")) || [];

if(!currentUser) { location.href = "../login/login.html"; }

window.onload = function() {
  profiles = JSON.parse(localStorage.getItem("profiles")) || {};
  let navAvatar = document.getElementById("navAvatar");
  if(profiles[currentUser]?.avatar) {
    navAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">`;
  } else {
    navAvatar.innerHTML = `<span style="font-weight:700;font-size:15px;">${(profiles[currentUser]?.displayName||currentUser)[0].toUpperCase()}</span>`;
  }
};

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

function showToast(msg) {
  let t = document.getElementById("toastMsg");
  t.innerText = msg; t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 3000);
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function changePass(){
  document.getElementById("oldPassInput").value = "";
  document.getElementById("newPassInput").value = "";
  document.getElementById("confirmPassInput").value = "";
  document.getElementById("passError").style.display = "none";
  document.getElementById("passModal").classList.add("open");
}

function savePass() {
  let oldPass = document.getElementById("oldPassInput").value;
  let newPass = document.getElementById("newPassInput").value;
  let confirmPass = document.getElementById("confirmPassInput").value;
  let errEl = document.getElementById("passError");

  if(!oldPass || !newPass || !confirmPass) {
    errEl.innerText = "⚠️ Vui lòng nhập đầy đủ!";
    errEl.style.display = "block"; return;
  }
  let userObj = users.find(u => u.user === currentUser);
  if(!userObj || userObj.pass !== oldPass) {
    errEl.innerText = "❌ Mật khẩu hiện tại không đúng!";
    errEl.style.display = "block"; return;
  }
  if(newPass !== confirmPass) {
    errEl.innerText = "❌ Mật khẩu mới không khớp!";
    errEl.style.display = "block"; return;
  }
  if(newPass.length < 4) {
    errEl.innerText = "⚠️ Mật khẩu mới phải có ít nhất 4 ký tự!";
    errEl.style.display = "block"; return;
  }

  userObj.pass = newPass;
  localStorage.setItem("users", JSON.stringify(users));
  closeModal("passModal");
  showToast("✅ Đổi mật khẩu thành công! Đang đăng xuất...");
  setTimeout(() => {
    localStorage.removeItem("currentUser");
    location.href = "../login/login.html";
  }, 2000);
}

function toggle2FA(){
  document.getElementById("infoModalTitle").innerText = "🛡️ Xác minh 2 bước";
  document.getElementById("infoModalText").innerText = "Tính năng Xác minh 2 bước (2FA) sẽ được ra mắt trong phiên bản tiếp theo. Hãy theo dõi để không bỏ lỡ!";
  document.getElementById("infoModal").classList.add("open");
}

function showDevices(){
  document.getElementById("infoModalTitle").innerText = "📱 Thiết bị đăng nhập";
  document.getElementById("infoModalText").innerText = "Thiết bị đang hoạt động:\n• Trình duyệt hiện tại — Đang hoạt động\n\nKhông phát hiện phiên nào khác.";
  document.getElementById("infoModal").classList.add("open");
}

function logout(){ localStorage.removeItem("currentUser"); location.href = "../login/login.html"; }
