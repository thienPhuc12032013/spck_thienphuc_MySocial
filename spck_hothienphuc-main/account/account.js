let currentUser = localStorage.getItem("currentUser");
let profiles = JSON.parse(localStorage.getItem("profiles")) || {};
let users = JSON.parse(localStorage.getItem("users")) || [];

if(!currentUser) { location.href = "../login/login.html"; }
if(!profiles[currentUser]) profiles[currentUser] = { avatar:"", cover:"", displayName:"" };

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

function changeAvatar(){
  let input = document.createElement("input");
  input.type = "file"; input.accept = "image/*";
  input.onchange = e => {
    let reader = new FileReader();
    reader.onload = ev => {
      profiles[currentUser].avatar = ev.target.result;
      localStorage.setItem("profiles", JSON.stringify(profiles));
      showToast("✅ Đổi ảnh đại diện thành công!");
    };
    reader.readAsDataURL(e.target.files[0]);
  };
  input.click();
}

function changeName(){
  document.getElementById("newNameInput").value = profiles[currentUser].displayName || currentUser;
  document.getElementById("nameModal").classList.add("open");
}

function saveName() {
  let newName = document.getElementById("newNameInput").value.trim();
  if(!newName) return;
  profiles[currentUser].displayName = newName;
  localStorage.setItem("profiles", JSON.stringify(profiles));
  closeModal("nameModal");
  showToast("✅ Đổi tên thành công!");
}

function showInfo(){
  let dName = profiles[currentUser].displayName || currentUser;
  let userObj = users.find(u => u.user === currentUser);
  let email = userObj ? userObj.email : "Chưa cập nhật";
  document.getElementById("infoUser").innerText = currentUser;
  document.getElementById("infoName").innerText = dName;
  document.getElementById("infoEmail").innerText = email;
  document.getElementById("infoModal").classList.add("open");
}

function logout(){ localStorage.removeItem("currentUser"); location.href = "../login/login.html"; }
