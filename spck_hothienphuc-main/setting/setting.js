let currentUser = localStorage.getItem("currentUser");
let profiles = JSON.parse(localStorage.getItem("profiles")) || {};

if(!currentUser) { location.href = "../login/login.html"; }

window.onload = function() {
  profiles = JSON.parse(localStorage.getItem("profiles")) || {};

  // Nav avatar
  let navAvatar = document.getElementById("navAvatar");
  if(profiles[currentUser]?.avatar) {
    navAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">`;
  } else {
    navAvatar.innerHTML = `<span style="font-weight:700;font-size:15px;">${(profiles[currentUser]?.displayName||currentUser)[0].toUpperCase()}</span>`;
  }

  // Profile card
  let settingAvatar = document.getElementById("settingAvatar");
  if(profiles[currentUser]?.avatar) {
    settingAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}">`;
  } else {
    settingAvatar.innerText = (profiles[currentUser]?.displayName || currentUser)[0].toUpperCase();
  }
  document.getElementById("settingName").innerText = profiles[currentUser]?.displayName || currentUser;
  document.getElementById("settingUser").innerText = "@" + currentUser;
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

function goPage(url){ location.href = url; }
function logout(){ localStorage.removeItem("currentUser"); location.href = "../login/login.html"; }
