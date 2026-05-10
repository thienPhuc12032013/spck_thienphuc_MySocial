let currentUser = localStorage.getItem("currentUser");
let profiles = JSON.parse(localStorage.getItem("profiles")) || {};
let users = JSON.parse(localStorage.getItem("users")) || [];
let chats = JSON.parse(localStorage.getItem("chatData")) || {};
let selectedUser = null;
let selectedIndex = null;

if(!currentUser) { location.href = "../login/login.html"; }

// Seed demo users jika belum ada
function seedDemoUsersIfNeeded() {
  let u = JSON.parse(localStorage.getItem("users")) || [];
  let p = JSON.parse(localStorage.getItem("profiles")) || {};
  let demos = [
    { user:"linh", pass:"123", email:"linh@mysocial.vn" },
    { user:"nam",  pass:"123", email:"nam@mysocial.vn" },
    { user:"an",   pass:"123", email:"an@mysocial.vn" }
  ];
  let dp = {
    linh:{ displayName:"Nguyễn Thị Linh", avatar:"", cover:"" },
    nam: { displayName:"Trần Văn Nam",   avatar:"", cover:"" },
    an:  { displayName:"Lê Thị An",      avatar:"", cover:"" }
  };
  let uc = false;
  demos.forEach(d => { if(!u.find(x=>x.user===d.user)){u.push(d);uc=true;} });
  if(uc) localStorage.setItem("users", JSON.stringify(u));
  let pc = false;
  Object.keys(dp).forEach(k=>{if(!p[k]){p[k]=dp[k];pc=true;}});
  if(pc) localStorage.setItem("profiles", JSON.stringify(p));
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

function showToast(msg) {
  let t = document.getElementById("toastMsg");
  t.innerText = msg; t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 3000);
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

/* ===== AVATAR HELPER ===== */
function getAvatarHTML(username, size=40) {
  let p = profiles[username];
  if(p?.avatar) return `<img src="${p.avatar}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;">`;
  let letter = (p?.displayName||username||"?")[0].toUpperCase();
  return `<span style="font-weight:700;font-size:${Math.round(size*0.38)}px;">${letter}</span>`;
}

/* ===== KEY ===== */
function key() {
  let pair = [currentUser, selectedUser].sort();
  return pair[0] + "_" + pair[1];
}

/* ===== RENDER USER LIST ===== */
function renderUserList() {
  let otherUsers = users.filter(u => u.user !== currentUser);
  let list = document.getElementById("userList");

  if(otherUsers.length === 0) {
    list.innerHTML = `<div style="padding:20px;text-align:center;color:var(--muted);font-size:13px;">Chưa có người dùng nào đăng ký</div>`;
    return;
  }

  list.innerHTML = otherUsers.map(u => {
    let k = [currentUser, u.user].sort().join("_");
    let msgList = chats[k] || [];
    let lastMsg = msgList.length > 0 ? msgList[msgList.length-1].text : "Bắt đầu trò chuyện";
    if(lastMsg.length > 28) lastMsg = lastMsg.slice(0,28) + "…";
    let dName = profiles[u.user]?.displayName || u.user;
    return `
    <div class="user-item ${selectedUser===u.user?'active':''}" onclick="openChat('${u.user}')">
      <div class="user-item-avatar">${getAvatarHTML(u.user, 40)}</div>
      <div>
        <div class="user-item-name">${dName}</div>
        <div class="user-item-sub">${lastMsg}</div>
      </div>
    </div>`;
  }).join("");
}

/* ===== OPEN CHAT ===== */
function openChat(username) {
  selectedUser = username;
  renderUserList();

  let dName = profiles[username]?.displayName || username;
  document.getElementById("chatName").innerText = dName;

  let hAvatar = document.getElementById("chatHeaderAvatar");
  hAvatar.innerHTML = getAvatarHTML(username, 38);

  renderMessages();
  document.getElementById("msgInput").focus();
}

/* ===== RENDER MESSAGES ===== */
function renderMessages() {
  if(!selectedUser) return;
  let box = document.getElementById("box");
  let k = key();
  let msgs = chats[k] || [];

  if(msgs.length === 0) {
    box.innerHTML = `<div class="chat-empty">
      <i class="fa-regular fa-comment-dots"></i>
      <p>Chưa có tin nhắn nào. Hãy bắt đầu!</p>
    </div>`;
    return;
  }

  box.innerHTML = msgs.map((m, i) => {
    let isMine = m.from === currentUser;
    let av = getAvatarHTML(m.from, 28);
    return `
    <div class="msg-row ${isMine?'mine':''}">
      <div class="msg-avatar">${av}</div>
      <div>
        <div class="msg-bubble">${m.text}</div>
        <div class="msg-meta">
          ${m.time||""}
          ${isMine?`<button class="msg-options-btn" onclick="openMenu(${i})"><i class="fa-solid fa-ellipsis"></i></button>`:''}
        </div>
      </div>
    </div>`;
  }).join("");

  box.scrollTop = box.scrollHeight;
}

/* ===== SEND ===== */
function send() {
  if(!selectedUser) return;
  let input = document.getElementById("msgInput");
  let text = input.value.trim();
  if(!text) return;

  let k = key();
  if(!chats[k]) chats[k] = [];
  chats[k].push({ from:currentUser, text, time:new Date().toLocaleTimeString() });
  localStorage.setItem("chatData", JSON.stringify(chats));
  input.value = "";
  renderMessages();
  renderUserList();
}

/* ===== MESSAGE OPTIONS ===== */
function openMenu(index) {
  selectedIndex = index;
  document.getElementById("chatOptModal").classList.add("open");
}

function closeModals() {
  document.getElementById("chatOptModal").classList.remove("open");
  document.getElementById("editModal").classList.remove("open");
}

function deleteMsg() {
  let k = key();
  chats[k].splice(selectedIndex, 1);
  localStorage.setItem("chatData", JSON.stringify(chats));
  renderMessages();
  renderUserList();
  closeModal("chatOptModal");
  showToast("🗑️ Đã xoá tin nhắn!");
}

function openEdit() {
  closeModal("chatOptModal");
  let k = key();
  document.getElementById("editMsgInput").value = chats[k][selectedIndex].text;
  document.getElementById("editModal").classList.add("open");
}

function saveEdit() {
  let k = key();
  let newText = document.getElementById("editMsgInput").value.trim();
  if(!newText) return;
  chats[k][selectedIndex].text = newText;
  localStorage.setItem("chatData", JSON.stringify(chats));
  renderMessages();
  closeModal("editModal");
  showToast("✅ Đã cập nhật tin nhắn!");
}

function logout() { localStorage.removeItem("currentUser"); location.href = "../login/login.html"; }

/* ===== INIT ===== */
window.onload = function() {
  seedDemoUsersIfNeeded();

  profiles = JSON.parse(localStorage.getItem("profiles")) || {};
  users    = JSON.parse(localStorage.getItem("users"))    || [];
  chats    = JSON.parse(localStorage.getItem("chatData")) || {};

  let navAvatar = document.getElementById("navAvatar");
  if(profiles[currentUser]?.avatar) {
    navAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">`;
  } else {
    navAvatar.innerHTML = `<span style="font-weight:700;font-size:15px;">${(profiles[currentUser]?.displayName||currentUser)[0].toUpperCase()}</span>`;
  }

  renderUserList();

  // Auto-open chat if coming from profile page
  let chatWith = localStorage.getItem("chatWith");
  if(chatWith && chatWith !== currentUser) {
    localStorage.removeItem("chatWith");
    openChat(chatWith);
  }
};
