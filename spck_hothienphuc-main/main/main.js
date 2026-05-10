let currentUser = localStorage.getItem("currentUser") || "Phuc";
localStorage.setItem("currentUser", currentUser);
let profiles = JSON.parse(localStorage.getItem("profiles")) || {};

let currentIndex = 0;
let limit = 10;

/* ============ SEED USERS MẪu ============ */
function seedUsers(){
  let users    = JSON.parse(localStorage.getItem("users"))    || [];
  let profiles = JSON.parse(localStorage.getItem("profiles")) || {};

  // 3 tài khoản mẫu — chỉ tạo nếu chưa tồn tại
  let demoAccounts = [
    { user:"linh", pass:"123", email:"linh@mysocial.vn" },
    { user:"nam",  pass:"123", email:"nam@mysocial.vn"  },
    { user:"an",   pass:"123", email:"an@mysocial.vn"   }
  ];
  let demoProfiles = {
    linh: { displayName:"Nguyễn Thị Linh", avatar:"", cover:"" },
    nam:  { displayName:"Trần Văn Nam",   avatar:"", cover:"" },
    an:   { displayName:"Lê Thị An",      avatar:"", cover:"" }
  };

  let usersChanged = false;
  demoAccounts.forEach(u => {
    if(!users.find(x => x.user === u.user)){
      users.push(u);
      usersChanged = true;
    }
  });
  if(usersChanged) localStorage.setItem("users", JSON.stringify(users));

  let profilesChanged = false;
  Object.keys(demoProfiles).forEach(k => {
    if(!profiles[k]){
      profiles[k] = demoProfiles[k];
      profilesChanged = true;
    }
  });
  if(profilesChanged) localStorage.setItem("profiles", JSON.stringify(profiles));
}

/* ============ SEED POSTS MẪu ============ */
function seedPosts(){
  if(localStorage.getItem("posts")) return;

  let p = JSON.parse(localStorage.getItem("profiles")) || {};
  function name(u){ return p[u]?.displayName || u; }

  let posts = [
    {
      user:"linh", text:"Chào mọi người! Mình mới tham gia MySocial 👋",
      image:"", video:"", comments:[], likes:5,
      time:"07:30"
    },
    {
      user:"nam", text:"Bận đi học quá 😴 stress thật sự mọi người ơi!",
      image:"", video:"", comments:[
        { user:"linh", text:"Cố lên Nam! 💪", likes:2 },
        { user:"an",   text:"Hôm nay thời tiết đẹp hại văn phòng nha 😂", likes:1 }
      ], likes:3,
      time:"08:20"
    },
    {
      user:"an",
      text:"Check in quán cà phê mới mở ☕ View cực đẹp! Ai muốn đi cùng không? 📸",
      image:"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
      video:"", comments:[
        { user:"linh", text:"Đi thôi! Mình rảnh cuối tuần này 🙋‍♀️", likes:3 }
      ], likes:12,
      time:"08:45"
    },
    {
      user:"linh",
      text:"Ai rảnh cuối tuần này chơi cùng mình không nha? 😍 Có thể đi xôn xăng, bận trưa, hotọ cà phê...",
      image:"", video:"", comments:[], likes:7,
      time:"09:00"
    },
    {
      user:"nam",
      text:"Vừa hoàn thành project 🔥🔥 Team tuyệt vời quá! Xin cảm ơn mọi người 🙏",
      image:"https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80",
      video:"", comments:[
        { user:"an",   text:"Woo! Chc mừng 🎉", likes:4 },
        { user:"linh", text:"Xịt! Team xịt! 😎", likes:2 }
      ], likes:15,
      time:"10:00"
    }
  ];

  localStorage.setItem("posts", JSON.stringify(posts));
}

/* ============ RENDER PROFILE AVATAR ============ */
function getAvatarHTML(username, size=40, fontSize=15) {
  let p = profiles[username];
  if(p && p.avatar) {
    return `<img src="${p.avatar}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;">`;
  }
  let letter = (p?.displayName || username || "?")[0].toUpperCase();
  return `<span style="font-size:${fontSize}px;font-weight:700;color:white;">${letter}</span>`;
}

/* ============ LOAD POSTS ============ */
function loadPosts(reset=true){
  let posts = JSON.parse(localStorage.getItem("posts")) || [];
  profiles = JSON.parse(localStorage.getItem("profiles")) || {};

  if(reset){ feed.innerHTML = ""; currentIndex = 0; }

  let slice = posts.map((p,i)=>({...p,index:i})).slice(currentIndex, currentIndex+limit);

  function formatCmt(text) {
    if(text && text.startsWith("@")) {
      let sp = text.indexOf(" ");
      if(sp > 1) return `<span style="color:var(--primary);font-weight:600;">${text.substring(0,sp)}</span>${text.substring(sp)}`;
    }
    return text || "";
  }

  slice.forEach(p => {
    let comments = p.comments || [];

    let cmtHTML = "";
    function buildCmt(c, ci) {
      return `
        <div class="comment-bubble">
          <div class="comment-user-avatar">${getAvatarHTML(c.user, 30, 12)}</div>
          <div class="comment-content-wrap">
            <div class="comment-bubble-text">
              <b>${profiles[c.user]?.displayName || c.user}</b>${formatCmt(c.text)}
            </div>
            <div class="comment-meta-row">
              <span class="comment-action" onclick="likeCmt(${p.index},${ci})">
                <i class="fa-solid fa-heart" style="font-size:10px;"></i> Thích${c.likes?` (${c.likes})`:""}
              </span>
              <span class="comment-action" onclick="repCmt(${p.index},'${c.user}')">
                <i class="fa-solid fa-reply" style="font-size:10px;"></i> Phản hồi
              </span>
            </div>
          </div>
        </div>`;
    }

    if(comments.length > 2) {
      cmtHTML = comments.slice(0,2).map((c,ci)=>buildCmt(c,ci)).join("");
      cmtHTML += `<div id="more-cmt-${p.index}" style="display:none;flex-direction:column;gap:8px;">
        ${comments.slice(2).map((c,ci)=>buildCmt(c,ci+2)).join("")}
      </div>
      <div class="show-more-cmt" id="btn-cmt-${p.index}" onclick="showMoreCmt(${p.index})">
        <i class="fa-solid fa-chevron-down" style="font-size:11px;"></i> Xem ${comments.length-2} bình luận trước
      </div>`;
    } else {
      cmtHTML = comments.map((c,ci)=>buildCmt(c,ci)).join("");
    }

    let postAvatar = (profiles[p.user]?.avatar)
      ? `<img src="${profiles[p.user].avatar}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;">`
      : `<span style="font-weight:700;font-size:15px;">${(profiles[p.user]?.displayName||p.user||"?")[0].toUpperCase()}</span>`;

    let myAvatar = (profiles[currentUser]?.avatar)
      ? `<img src="${profiles[currentUser].avatar}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;">`
      : `<span style="font-weight:700;font-size:12px;">${(profiles[currentUser]?.displayName||currentUser||"?")[0].toUpperCase()}</span>`;

    feed.innerHTML += `
    <div class="post" id="post-${p.index}">
      <div class="post-header">
        <div class="post-user-avatar" onclick="openProfile('${p.user}')">${postAvatar}</div>
        <div class="post-meta">
          <div class="post-username" onclick="openProfile('${p.user}')">${profiles[p.user]?.displayName||p.user}</div>
          <div class="post-time">${p.time||""}</div>
        </div>
      </div>

      ${p.text ? `<div class="post-body">${p.text}</div>` : ""}
      ${p.image ? `<img src="${p.image}" loading="lazy">` : ""}
      ${p.video ? `<video controls src="${p.video}"></video>` : ""}

      <div class="post-actions">
        <div class="action-btn${(p.likes||0)>0?' liked':''}" onclick="like(${p.index},event)">
          <i class="fa-${(p.likes||0)>0?'solid':'regular'} fa-heart"></i>
          ${p.likes ? p.likes : ""} Thích
        </div>
        <div class="action-btn" onclick="document.getElementById('cmt-${p.index}').focus()">
          <i class="fa-regular fa-comment"></i>
          ${comments.length ? comments.length : ""} Bình luận
        </div>
      </div>

      <div class="comments-section">
        <div class="comments-list">${cmtHTML}</div>
        <div class="comment-input-row">
          <div class="comment-input-avatar">${myAvatar}</div>
          <input id="cmt-${p.index}" placeholder="Viết bình luận..." onkeydown="if(event.key==='Enter')addCmt(${p.index})">
          <button class="send-cmt-btn" onclick="addCmt(${p.index})"><i class="fa-solid fa-paper-plane"></i></button>
        </div>
      </div>
    </div>`;
  });

  currentIndex += limit;
  if(currentIndex < posts.length) {
    feed.innerHTML += `<div class="load-more-btn" onclick="loadPosts(false)">
      <i class="fa-solid fa-rotate-right"></i> Xem thêm bài viết
    </div>`;
  }
}

/* ============ RESET DATA (dev helper) ============ */
function resetAndReload() {
  localStorage.removeItem("posts");
  location.reload();
}

/* ============ ADD POST ============ */
function addPost(){
  let text = content.value.trim();
  let img  = imageInput.files[0];
  let vid  = videoInput.files[0];
  if(!text && !img && !vid) return;

  let posts = JSON.parse(localStorage.getItem("posts")) || [];
  function save(image, video){
    posts.unshift({ user:currentUser, text, image, video, comments:[], likes:0, time:new Date().toLocaleString() });
    localStorage.setItem("posts", JSON.stringify(posts));
    content.value = ""; preview.innerHTML = "";
    imageInput.value = ""; videoInput.value = "";
    loadPosts(true);
    showToast("✅ Đã đăng bài!");
  }
  if(img) { let r=new FileReader(); r.onload=e=>save(e.target.result,null); r.readAsDataURL(img); }
  else if(vid) { let r=new FileReader(); r.onload=e=>save(null,e.target.result); r.readAsDataURL(vid); }
  else save(null,null);
}

/* ============ PREVIEW ============ */
imageInput.onchange = function(){
  if(!this.files[0]) return;
  let r = new FileReader();
  r.onload = e => { preview.innerHTML = `<img class="preview-media" src="${e.target.result}">`; };
  r.readAsDataURL(this.files[0]);
};
videoInput.onchange = function(){
  if(!this.files[0]) return;
  let r = new FileReader();
  r.onload = e => { preview.innerHTML = `<video class="preview-media" controls src="${e.target.result}"></video>`; };
  r.readAsDataURL(this.files[0]);
};

/* ============ NOTIFY ============ */
function showToast(msg) {
  let t = document.getElementById("toastMsg");
  t.innerText = msg;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 3000);
}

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

// Close dropdowns on outside click
document.addEventListener("click", e => {
  if(!e.target.closest(".nav-bell-wrap") && !e.target.closest(".notify-dropdown")) {
    let d = document.getElementById("notifyDropdown");
    if(d) d.style.display = "none";
  }
  if(!e.target.closest(".nav-dropdown-wrap")) {
    let m = document.getElementById("dropdownMenu");
    if(m) m.style.display = "none";
  }
});

/* ============ LIKE & COMMENT ============ */
function like(i, e){
  let posts = JSON.parse(localStorage.getItem("posts"));
  posts[i].likes = (posts[i].likes||0)+1;
  localStorage.setItem("posts", JSON.stringify(posts));
  sendNotify(posts[i].user, "đã thích bài viết của bạn.");
  loadPosts(true);
}

function addCmt(i){
  let input = document.getElementById("cmt-"+i);
  if(!input || !input.value.trim()) return;
  let posts = JSON.parse(localStorage.getItem("posts"));
  if(!posts[i].comments) posts[i].comments = [];
  let text = input.value.trim();
  let toUser = posts[i].user;
  if(text.startsWith("@")) {
    let sp = text.indexOf(" ");
    if(sp>1) { let tu=text.substring(1,sp); sendNotify(tu, "đã phản hồi bình luận của bạn."); toUser=null; }
  }
  if(toUser) sendNotify(toUser, "đã bình luận về bài viết của bạn.");
  posts[i].comments.push({ user:currentUser, text });
  localStorage.setItem("posts", JSON.stringify(posts));
  loadPosts(true);
}

function showMoreCmt(i) {
  document.getElementById("more-cmt-"+i).style.display = "flex";
  document.getElementById("btn-cmt-"+i).style.display = "none";
}

function repCmt(postIndex, tagUser) {
  let input = document.getElementById("cmt-"+postIndex);
  input.value = "@"+tagUser+" ";
  input.focus();
}

function likeCmt(postIndex, cmtIndex) {
  let posts = JSON.parse(localStorage.getItem("posts"));
  let cmt = posts[postIndex].comments[cmtIndex];
  cmt.likes = (cmt.likes||0)+1;
  localStorage.setItem("posts", JSON.stringify(posts));
  sendNotify(cmt.user, "đã thích bình luận của bạn.");
  loadPosts(true);
}

/* ============ NAV ACTIONS ============ */
function openProfile(u){ localStorage.setItem("viewUser",u); location.href="../profile/profile.html"; }
function goProfile(){ localStorage.setItem("viewUser",currentUser); location.href="../profile/profile.html"; }
function goSetting(){ location.href="../setting/setting.html"; }
function logout(){ localStorage.removeItem("currentUser"); location.href="../login/login.html"; }

/* ============ INIT ============ */
window.onload = function(){
  profiles = JSON.parse(localStorage.getItem("profiles")) || {};
  let navAvatar = document.getElementById("navAvatar");
  let composerAvatar = document.getElementById("composerAvatar");

  if(profiles[currentUser]?.avatar) {
    navAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;">`;
    composerAvatar.innerHTML = `<img src="${profiles[currentUser].avatar}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;">`;
  } else {
    let letter = (profiles[currentUser]?.displayName || currentUser)[0].toUpperCase();
    navAvatar.innerHTML = `<span style="font-weight:700;font-size:16px;">${letter}</span>`;
    composerAvatar.innerHTML = `<span style="font-weight:700;font-size:16px;">${letter}</span>`;
  }

  seedUsers();
  seedPosts();
  renderNotify();
  loadPosts(true);

  // Kiểm tra nếu posts cũ dùng tên không khớp user mẫu
  let storedPosts = JSON.parse(localStorage.getItem("posts")) || [];
  let demoUsers = ["linh","nam","an"];
  let hasOldData = storedPosts.some(p => !demoUsers.includes(p.user) && p.user !== currentUser);
  if(hasOldData) {
    let banner = document.getElementById("resetBanner");
    if(banner) banner.style.display = "block";
  }
};