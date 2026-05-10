// ===== INIT =====
let user = localStorage.getItem("viewUser") || localStorage.getItem("currentUser");
let currentUser = localStorage.getItem("currentUser");
if(!user){ location.href = "../login/login.html"; }

let profiles = JSON.parse(localStorage.getItem("profiles")) || {};
if(!profiles[user]) profiles[user] = { avatar:"", cover:"", displayName:"" };

let follows = JSON.parse(localStorage.getItem("follows")) || {};
if(!follows[user]) follows[user] = { followers:[], following:[] };
if(!follows[currentUser]) follows[currentUser] = { followers:[], following:[] };

// ===== RENDER PROFILE =====
window.onload = function() {
  profiles = JSON.parse(localStorage.getItem("profiles")) || {};

  // Avatar
  let profileAvatar = document.getElementById("profileAvatar");
  if(profiles[user].avatar) {
    profileAvatar.innerHTML = `<img src="${profiles[user].avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
  } else {
    profileAvatar.innerText = (profiles[user].displayName || user)[0].toUpperCase();
  }

  // Cover
  let coverImg = document.getElementById("coverImg");
  if(profiles[user].cover) { coverImg.src = profiles[user].cover; coverImg.style.display = "block"; }

  // Name
  document.getElementById("nameText").innerText = profiles[user].displayName || user;
  document.getElementById("profileUsername").innerText = "@" + user;

  // NavAvatar
  let navAvatar = document.getElementById("navAvatar");
  if(profiles[currentUser]?.avatar) {
    navAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">`;
  } else {
    navAvatar.innerHTML = `<span style="font-weight:700;font-size:15px;">${(profiles[currentUser]?.displayName||currentUser)[0].toUpperCase()}</span>`;
  }

  // Profile composer avatar
  let compAv = document.getElementById("profileComposerAvatar");
  if(compAv) {
    if(profiles[currentUser]?.avatar) {
      compAv.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">`;
    } else {
      compAv.innerText = (profiles[currentUser]?.displayName||currentUser)[0].toUpperCase();
    }
  }

  // Show/hide edit buttons
  if(user !== currentUser) {
    let eb = document.getElementById("editNameBtn");
    if(eb) eb.style.display = "none";
    let cover = document.querySelector(".cover-wrap");
    if(cover) cover.onclick = null;
  } else {
    document.getElementById("profilePostBox").style.display = "block";
    let fa = document.querySelector(".profile-avatar-wrap");
    if(fa) fa.style.cursor = "pointer";
  }

  updateFollowBtn();
  updateStats();
  renderNotify();
  renderPosts();
};

// ===== TOAST =====
function showToast(msg) {
  let t = document.getElementById("toastMsg");
  t.innerText = msg;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 3000);
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

// ===== EDIT NAME =====
function editName(){
  if(user !== currentUser) return;
  document.getElementById("newNameInput").value = profiles[user].displayName || user;
  document.getElementById("nameModal").classList.add("open");
}

function saveName() {
  let n = document.getElementById("newNameInput").value.trim();
  if(!n) return;
  profiles[user].displayName = n;
  localStorage.setItem("profiles", JSON.stringify(profiles));
  document.getElementById("nameText").innerText = n;
  closeModal("nameModal");
  showToast("✅ Đã cập nhật tên!");
}

// ===== FOLLOW =====
function updateFollowBtn(){
  let btn = document.getElementById("followBtn");
  if(user === currentUser){ btn.style.display = "none"; return; }
  let isFollow = follows[user].followers.includes(currentUser);
  btn.innerHTML = isFollow
    ? '<i class="fa-solid fa-user-check"></i> Đang theo dõi'
    : '<i class="fa-solid fa-user-plus"></i> Theo dõi';
}

function toggleFollow(){
  let isFollow = follows[user].followers.includes(currentUser);
  if(isFollow){
    follows[user].followers = follows[user].followers.filter(u=>u!==currentUser);
    follows[currentUser].following = follows[currentUser].following.filter(u=>u!==user);
  } else {
    follows[user].followers.push(currentUser);
    follows[currentUser].following.push(user);
  }
  localStorage.setItem("follows", JSON.stringify(follows));
  updateFollowBtn();
  updateStats();
}

function updateStats(){
  follows = JSON.parse(localStorage.getItem("follows")) || {};
  if(!follows[user]) follows[user] = { followers:[], following:[] };
  let posts = JSON.parse(localStorage.getItem("posts")) || [];
  document.getElementById("postCount").innerText = posts.filter(p=>p.user===user).length;
  document.getElementById("followerCount").innerText = follows[user].followers.length;
  document.getElementById("followingCount").innerText = follows[user].following.length;
}

// ===== CHANGE AVATAR =====
function changeAvatar(){
  if(user !== currentUser) return;
  let input = document.createElement("input");
  input.type = "file"; input.accept = "image/*";
  input.onchange = e => {
    let reader = new FileReader();
    reader.onload = ev => {
      profiles[user].avatar = ev.target.result;
      localStorage.setItem("profiles", JSON.stringify(profiles));
      document.getElementById("profileAvatar").innerHTML = `<img src="${ev.target.result}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
      showToast("✅ Đã cập nhật ảnh đại diện!");
    };
    reader.readAsDataURL(e.target.files[0]);
  };
  input.click();
}

// ===== CHANGE COVER =====
function changeCover(){
  if(user !== currentUser) return;
  let input = document.createElement("input");
  input.type = "file"; input.accept = "image/*";
  input.onchange = e => {
    let reader = new FileReader();
    reader.onload = ev => {
      profiles[user].cover = ev.target.result;
      localStorage.setItem("profiles", JSON.stringify(profiles));
      let ci = document.getElementById("coverImg");
      ci.src = ev.target.result; ci.style.display = "block";
      showToast("✅ Đã cập nhật ảnh bìa!");
    };
    reader.readAsDataURL(e.target.files[0]);
  };
  input.click();
}

// ===== RENDER POSTS =====
function renderPosts(){
  let allPosts = JSON.parse(localStorage.getItem("posts")) || [];
  let userPosts = allPosts.map((p,i)=>({...p,index:i})).filter(p=>p.user===user);
  let postsDiv = document.getElementById("posts");

  if(userPosts.length === 0) {
    postsDiv.innerHTML = `<div style="text-align:center;padding:40px;color:var(--muted);">
      <i class="fa-regular fa-image" style="font-size:40px;margin-bottom:12px;display:block;opacity:0.3;"></i>
      Chưa có bài viết nào.
    </div>`;
    return;
  }

  function formatCmt(text) {
    if(text && text.startsWith("@")) {
      let sp = text.indexOf(" ");
      if(sp > 1) return `<span style="color:var(--primary);font-weight:600;">${text.substring(0,sp)}</span>${text.substring(sp)}`;
    }
    return text || "";
  }

  function buildCmt(c, ci, postIndex) {
    let av = profiles[c.user]?.avatar
      ? `<img src="${profiles[c.user].avatar}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;">`
      : `<span style="font-weight:700;font-size:12px;">${(profiles[c.user]?.displayName||c.user||"?")[0].toUpperCase()}</span>`;
    return `
      <div class="comment-bubble">
        <div class="comment-user-avatar">${av}</div>
        <div class="comment-content-wrap">
          <div class="comment-bubble-text">
            <b>${profiles[c.user]?.displayName||c.user}</b>${formatCmt(c.text)}
          </div>
          <div class="comment-meta-row">
            <span class="comment-action" onclick="likeCmt(${postIndex},${ci})">
              <i class="fa-solid fa-heart" style="font-size:10px;"></i> Thích${c.likes?` (${c.likes})`:""}
            </span>
            <span class="comment-action" onclick="repCmt(${postIndex},'${c.user}')">
              <i class="fa-solid fa-reply" style="font-size:10px;"></i> Phản hồi
            </span>
          </div>
        </div>
      </div>`;
  }

  postsDiv.innerHTML = userPosts.map(p => {
    let comments = p.comments || [];
    let cmtHTML = "";
    if(comments.length > 2) {
      cmtHTML = comments.slice(0,2).map((c,ci)=>buildCmt(c,ci,p.index)).join("");
      cmtHTML += `<div id="more-cmt-${p.index}" style="display:none;flex-direction:column;gap:8px;">
        ${comments.slice(2).map((c,ci)=>buildCmt(c,ci+2,p.index)).join("")}
      </div>
      <div class="show-more-cmt" id="btn-cmt-${p.index}" onclick="showMoreCmt(${p.index})">
        <i class="fa-solid fa-chevron-down" style="font-size:11px;"></i> Xem ${comments.length-2} bình luận trước
      </div>`;
    } else {
      cmtHTML = comments.map((c,ci)=>buildCmt(c,ci,p.index)).join("");
    }

    let postAvAv = profiles[p.user]?.avatar
      ? `<img src="${profiles[p.user].avatar}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;">`
      : `<span style="font-weight:700;font-size:15px;">${(profiles[p.user]?.displayName||p.user||"?")[0].toUpperCase()}</span>`;

    let myAv = profiles[currentUser]?.avatar
      ? `<img src="${profiles[currentUser].avatar}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;">`
      : `<span style="font-weight:700;font-size:12px;">${(profiles[currentUser]?.displayName||currentUser||"?")[0].toUpperCase()}</span>`;

    return `
    <div class="post">
      <div class="post-header">
        <div class="post-user-avatar">${postAvAv}</div>
        <div class="post-meta">
          <div class="post-username">${profiles[p.user]?.displayName||p.user}</div>
          <div class="post-time">${p.time||""}</div>
        </div>
      </div>
      ${p.text?`<div class="post-body">${p.text}</div>`:""}
      ${p.image?`<img src="${p.image}" loading="lazy">`:""}
      ${p.video?`<video controls src="${p.video}"></video>`:""}
      <div class="post-actions">
        <div class="action-btn${(p.likes||0)>0?' liked':''}" onclick="like(${p.index},event)">
          <i class="fa-${(p.likes||0)>0?'solid':'regular'} fa-heart"></i>
          ${p.likes?p.likes:""} Thích
        </div>
        <div class="action-btn" onclick="document.getElementById('cmt-${p.index}').focus()">
          <i class="fa-regular fa-comment"></i>
          ${comments.length?comments.length:""} Bình luận
        </div>
      </div>
      <div class="comments-section">
        <div class="comments-list">${cmtHTML}</div>
        <div class="comment-input-row">
          <div class="comment-input-avatar">${myAv}</div>
          <input id="cmt-${p.index}" placeholder="Viết bình luận..." onkeydown="if(event.key==='Enter')addCmt(${p.index})">
          <button class="send-cmt-btn" onclick="addCmt(${p.index})"><i class="fa-solid fa-paper-plane"></i></button>
        </div>
      </div>
    </div>`;
  }).join("");
}

// ===== ADD PROFILE POST =====
function addProfilePost(){
  let text = document.getElementById("content").value.trim();
  let imgInput = document.getElementById("imageInput");
  let vidInput = document.getElementById("videoInput");
  let img = imgInput?.files[0];
  let vid = vidInput?.files[0];
  if(!text && !img && !vid) return;

  let posts = JSON.parse(localStorage.getItem("posts")) || [];
  function save(image, video){
    posts.unshift({ user:currentUser, text, image, video, comments:[], likes:0, time:new Date().toLocaleString() });
    localStorage.setItem("posts", JSON.stringify(posts));
    document.getElementById("content").value = "";
    document.getElementById("preview").innerHTML = "";
    if(imgInput) imgInput.value = "";
    if(vidInput) vidInput.value = "";
    showToast("✅ Đã đăng bài!");
    renderPosts();
    updateStats();
  }
  if(img) { let r=new FileReader(); r.onload=e=>save(e.target.result,null); r.readAsDataURL(img); }
  else if(vid) { let r=new FileReader(); r.onload=e=>save(null,e.target.result); r.readAsDataURL(vid); }
  else save(null,null);
}

// ===== LIKE & COMMENT =====
function like(i, e){
  let posts = JSON.parse(localStorage.getItem("posts"));
  posts[i].likes = (posts[i].likes||0)+1;
  localStorage.setItem("posts", JSON.stringify(posts));
  sendNotify(posts[i].user, "đã thích bài viết của bạn.");
  renderPosts(); updateStats();
}

function addCmt(i){
  let input = document.getElementById("cmt-"+i);
  if(!input||!input.value.trim()) return;
  let posts = JSON.parse(localStorage.getItem("posts"));
  if(!posts[i].comments) posts[i].comments = [];
  let text = input.value.trim();
  let toUser = posts[i].user;
  if(text.startsWith("@")) {
    let sp = text.indexOf(" ");
    if(sp>1) { sendNotify(text.substring(1,sp), "đã phản hồi bình luận của bạn."); toUser=null; }
  }
  if(toUser) sendNotify(toUser, "đã bình luận về bài viết của bạn.");
  posts[i].comments.push({ user:currentUser, text });
  localStorage.setItem("posts", JSON.stringify(posts));
  renderPosts();
}

function showMoreCmt(i) {
  document.getElementById("more-cmt-"+i).style.display = "flex";
  document.getElementById("btn-cmt-"+i).style.display = "none";
}

function repCmt(postIndex, tagUser) {
  let input = document.getElementById("cmt-"+postIndex);
  input.value = "@"+tagUser+" "; input.focus();
}

function likeCmt(postIndex, cmtIndex) {
  let posts = JSON.parse(localStorage.getItem("posts"));
  let cmt = posts[postIndex].comments[cmtIndex];
  cmt.likes = (cmt.likes||0)+1;
  localStorage.setItem("posts", JSON.stringify(posts));
  sendNotify(cmt.user, "đã thích bình luận của bạn.");
  renderPosts();
}

// ===== NOTIFICATIONS =====
function sendNotify(toUser, message) {
  if(toUser === currentUser) return;
  let notifs = JSON.parse(localStorage.getItem("notifications")) || [];
  notifs.unshift({ to:toUser, from:currentUser, message, time:new Date().toLocaleTimeString(), read:false });
  localStorage.setItem("notifications", JSON.stringify(notifs));
  renderNotify();
}

function renderNotify() {
  let notifs = JSON.parse(localStorage.getItem("notifications")) || [];
  let mine = notifs.filter(n=>n.to===currentUser);
  let unread = mine.filter(n=>!n.read).length;
  let badge = document.getElementById("notifyBadge");
  if(badge) { badge.style.display = unread>0?"flex":"none"; badge.innerText = unread; }
  let drop = document.getElementById("notifyDropdown");
  if(!drop) return;
  if(mine.length===0) {
    drop.innerHTML = `<div class="notify-empty"><i class="fa-regular fa-bell" style="font-size:28px;margin-bottom:8px;display:block;opacity:0.3;"></i>Chưa có thông báo</div>`;
  } else {
    drop.innerHTML = mine.slice(0,20).map(n=>`
      <div class="notify-item${n.read?'':' unread'}">
        <b>${profiles[n.from]?.displayName||n.from}</b> ${n.message}
        <div class="notify-time">${n.time}</div>
      </div>`).join("");
  }
}

function toggleNotify() {
  let drop = document.getElementById("notifyDropdown");
  let menu = document.getElementById("dropdownMenu");
  let isOpen = drop.style.display === "block";
  drop.style.display = isOpen ? "none" : "block";
  if(menu) menu.style.display = "none";
  if(!isOpen) {
    let notifs = JSON.parse(localStorage.getItem("notifications")) || [];
    let changed = false;
    notifs.forEach(n=>{ if(n.to===currentUser&&!n.read){n.read=true;changed=true;} });
    if(changed) localStorage.setItem("notifications", JSON.stringify(notifs));
    setTimeout(renderNotify, 50);
  }
}

function toggleMenu() {
  let menu = document.getElementById("dropdownMenu");
  let drop = document.getElementById("notifyDropdown");
  let isOpen = menu.style.display === "block";
  menu.style.display = isOpen ? "none" : "block";
  if(drop) drop.style.display = "none";
}

document.addEventListener("click", e => {
  if(!e.target.closest(".nav-bell-wrap")) {
    let d = document.getElementById("notifyDropdown");
    if(d) d.style.display = "none";
  }
  if(!e.target.closest(".nav-dropdown-wrap")) {
    let m = document.getElementById("dropdownMenu");
    if(m) m.style.display = "none";
  }
});

// ===== NAV =====
function goHome(){ location.href = "../main/main.html"; }
function goSetting(){ location.href = "../setting/setting.html"; }
function goChat(){ localStorage.setItem("chatWith", user); location.href = "../chat/chat.html"; }
function logout(){ localStorage.removeItem("currentUser"); location.href = "../login/login.html"; }
