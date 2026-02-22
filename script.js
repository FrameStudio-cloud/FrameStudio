// =====================================================
// ALL JAVASCRIPT — clean, no external dependencies
// =====================================================

// --- PIN HASH ---
// PIN 1234 = hash 1509442
// To get your own hash, open console and run: hash('YOUR_PIN')
var PIN_HASH = localStorage.getItem('pf_pin') || '1509442';

function hash(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h = h & h;
  }
  return Math.abs(h).toString();
}

// --- DATA ---
var PROJECTS = JSON.parse(localStorage.getItem('pf_projects') || 'null') || [
  { id:1, name:'Inkwell Tattoo Studio', type:'website', year:'2025',
    desc:'Dark atmospheric tattoo shop. Custom cursor, gallery with filters, artist profiles, animated ticker, booking form.',
    url:'https://example.com',
    shot:'https://images.unsplash.com/photo-1590246814883-55516e088889?w=1400&q=85',
    tags:[{l:'Featured',c:'r'},{l:'HTML/CSS',c:'d'},{l:'Dark Theme',c:'d'}] },
  { id:2, name:'Petal & Grace Events', type:'website', year:'2025',
    desc:'Whimsical romantic event planning site. Floating petals, scrolling testimonials, blush palette.',
    url:'https://example.com',
    shot:'https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=85',
    tags:[{l:'Website',c:'b'},{l:'Animations',c:'d'}] },
  { id:3, name:'AI Chatbot Widget', type:'chatbot', year:'2025',
    desc:'Plug-and-play AI chatbot built on Claude API. One script tag drops into any website.',
    url:'https://example.com',
    shot:'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1400&q=85',
    tags:[{l:'AI Powered',c:'g'},{l:'Claude API',c:'g'}] },
  { id:4, name:'Chatbot Tutorial', type:'tool', year:'2025',
    desc:'Interactive 5-step tutorial for learning to build AI chatbots from scratch.',
    url:'https://example.com',
    shot:'https://images.unsplash.com/photo-1516110833967-0b5716ca1387?w=1400&q=85',
    tags:[{l:'Tool',c:'y'},{l:'Educational',c:'d'}] }
];

var MESSAGES = JSON.parse(localStorage.getItem('pf_msgs') || '[]');
var authed   = sessionStorage.getItem('pf_auth') === '1';
var pinBuf   = '';
var editId   = null;
var delId    = null;
var fTags    = [];
var curProj  = null;
var curFilter= 'all';
var curSearch= '';

function save() {
  localStorage.setItem('pf_projects', JSON.stringify(PROJECTS));
  localStorage.setItem('pf_msgs',     JSON.stringify(MESSAGES));
}

// --- TAG HELPERS ---
function tagClass(c) {
  var map = { r:'tag-r', g:'tag-g', b:'tag-b', y:'tag-y', p:'tag-p', d:'tag-d' };
  return map[c] || 'tag-d';
}
function tagHTML(tags) {
  return tags.map(function(t) {
    return '<span class="tag ' + tagClass(t.c) + '">' + t.l + '</span>';
  }).join('');
}
function typeColor(t) {
  var map = { website:'b', chatbot:'g', tool:'y', landing:'p' };
  return map[t] || 'd';
}

// --- CURSOR ---
var cur  = document.getElementById('cur');
var curR = document.getElementById('curR');
var mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove', function(e) {
  mx = e.clientX; my = e.clientY;
  cur.style.left = mx + 'px';
  cur.style.top  = my + 'px';
});
(function anim() {
  rx += (mx - rx) * 0.12;
  ry += (my - ry) * 0.12;
  curR.style.left = rx + 'px';
  curR.style.top  = ry + 'px';
  requestAnimationFrame(anim);
}());

// --- TOAST ---
function toast(msg, type, icon) {
  var wrap = document.getElementById('toast-wrap');
  var t = document.createElement('div');
  t.className = 'toast ' + (type || 'info');
  t.innerHTML = '<span>' + (icon || '•') + '</span>' + msg;
  wrap.appendChild(t);
  requestAnimationFrame(function() { t.classList.add('show'); });
  setTimeout(function() {
    t.classList.remove('show');
    setTimeout(function() { t.remove(); }, 400);
  }, 3000);
}

// --- PIN ---
function showPin() {
  if (authed) { openDash(); return; }
  pinBuf = '';
  updateDots();
  document.getElementById('pin-err').textContent = '';
  document.getElementById('pin-ov').classList.add('open');
}
function hidePin() {
  document.getElementById('pin-ov').classList.remove('open');
  pinBuf = '';
  updateDots();
}
function pinDigit(d) {
  if (pinBuf.length >= 4) return;
  pinBuf += d;
  updateDots();
  if (pinBuf.length === 4) { setTimeout(checkPin, 150); }
}
function pinBack() {
  pinBuf = pinBuf.slice(0, -1);
  updateDots();
  document.getElementById('pin-err').textContent = '';
}
function updateDots() {
  for (var i = 0; i < 4; i++) {
    var d = document.getElementById('pd' + i);
    d.className = 'pin-dot' + (i < pinBuf.length ? ' filled' : '');
  }
}
function checkPin() {
  if (hash(pinBuf) === PIN_HASH) {
    for (var i = 0; i < 4; i++) {
      document.getElementById('pd' + i).className = 'pin-dot ok';
    }
    authed = true;
    sessionStorage.setItem('pf_auth', '1');
    var lk = document.getElementById('sb-lock');
    lk.textContent = '🔓';
    lk.classList.add('unlocked');
    setTimeout(function() { hidePin(); openDash(); }, 500);
  } else {
    for (var i = 0; i < 4; i++) {
      document.getElementById('pd' + i).className = 'pin-dot wrong';
    }
    document.getElementById('pin-err').textContent = '// Wrong PIN. Try again.';
    setTimeout(function() { pinBuf = ''; updateDots(); }, 900);
  }
}

// Keyboard PIN entry
document.addEventListener('keydown', function(e) {
  var pinOpen = document.getElementById('pin-ov').classList.contains('open');
  if (pinOpen) {
    if (e.key >= '0' && e.key <= '9') { pinDigit(e.key); }
    if (e.key === 'Backspace') { pinBack(); }
    if (e.key === 'Escape') { hidePin(); }
    return;
  }
  if (e.key === 'Escape') {
    document.querySelectorAll('.ov-panel').forEach(function(p) { p.classList.remove('open'); });
    document.getElementById('form-modal').classList.remove('open');
    document.getElementById('confirm-ov').classList.remove('open');
  }
});

// --- DASHBOARD ---
function openDash() {
  document.getElementById('dash').classList.add('open');
  refreshDash();
  updateClock();
  var clockInt = setInterval(updateClock, 1000);
  document.getElementById('dash').dataset.clock = clockInt;
}
function closeDash() {
  document.getElementById('dash').classList.remove('open');
}
function lockDash() {
  authed = false;
  sessionStorage.removeItem('pf_auth');
  var lk = document.getElementById('sb-lock');
  lk.textContent = '🔒';
  lk.classList.remove('unlocked');
  closeDash();
  toast('Dashboard locked', 'info', '🔒');
}
function updateClock() {
  var now = new Date();
  document.getElementById('dash-clock').textContent =
    now.toLocaleTimeString([], { hour:'2-digit', minute:'2-digit', second:'2-digit' }) +
    ' // ' + now.toLocaleDateString([], { weekday:'short', month:'short', day:'numeric' });
}
function switchTab(name, btn) {
  document.querySelectorAll('.dash-tab').forEach(function(t) { t.classList.remove('active'); });
  document.querySelectorAll('.dash-panel').forEach(function(p) { p.classList.remove('active'); });
  btn.classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
  if (name === 'overview') { renderOverview(); }
  if (name === 'projects') { renderPTable(); }
  if (name === 'messages') { renderMsgs(); }
}
function refreshDash() {
  renderOverview();
  renderPTable();
  renderMsgs();
}

// --- OVERVIEW ---
function renderOverview() {
  document.getElementById('st-total').textContent = PROJECTS.length;
  document.getElementById('st-msgs').textContent  = MESSAGES.length;
  document.getElementById('st-bots').textContent  = PROJECTS.filter(function(p){ return p.type==='chatbot'; }).length;
  document.getElementById('st-tools').textContent = PROJECTS.filter(function(p){ return p.type==='tool'; }).length;
  document.getElementById('msg-badge').textContent = MESSAGES.length ? ' (' + MESSAGES.length + ')' : '';
  document.getElementById('msg-count-lbl').textContent = MESSAGES.length ? '(' + MESSAGES.length + ')' : '';

  var types = ['website','chatbot','tool','landing'];
  var colors = { website:'var(--blue)', chatbot:'var(--green)', tool:'var(--yellow)', landing:'var(--purple)' };
  document.getElementById('type-grid').innerHTML = types.map(function(t) {
    var cnt = PROJECTS.filter(function(p){ return p.type===t; }).length;
    return '<div style="background:var(--card);border:1px solid var(--border);padding:1rem;text-align:center">' +
      '<div style="font-family:Bebas Neue,sans-serif;font-size:2rem;color:' + colors[t] + '">' + cnt + '</div>' +
      '<div style="font-family:Space Mono,monospace;font-size:.55rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin-top:.3rem">' + t + 's</div>' +
      '</div>';
  }).join('');

  var om = document.getElementById('ov-msgs');
  if (!MESSAGES.length) {
    om.innerHTML = '<div style="font-family:Space Mono,monospace;font-size:.62rem;color:var(--muted);padding:1rem">// No messages yet</div>';
    return;
  }
  om.innerHTML = MESSAGES.slice(0,3).map(function(m) {
    return '<div style="background:var(--card);border:1px solid var(--border);padding:1rem 1.2rem;display:flex;justify-content:space-between;align-items:center">' +
      '<div><div style="font-weight:500;font-size:.88rem;color:var(--white)">' + m.name + '</div>' +
      '<div style="font-size:.78rem;color:var(--smoke);margin-top:.2rem">' + m.msg.substring(0,60) + '...</div></div>' +
      '<div style="font-family:Space Mono,monospace;font-size:.55rem;color:var(--muted);flex-shrink:0;margin-left:1rem">' + m.time + '</div>' +
      '</div>';
  }).join('');
}

// --- PROJECT TABLE ---
function renderPTable() {
  document.getElementById('ptab-count').textContent = '(' + PROJECTS.length + ')';
  document.getElementById('ptable-body').innerHTML = PROJECTS.map(function(p) {
    return '<div class="prow">' +
      '<div class="prow-name">' + p.name + '</div>' +
      '<div class="prow-year">' + p.year + '</div>' +
      '<div><span class="tag tag-' + typeColor(p.type) + '">' + p.type + '</span></div>' +
      '<div class="prow-acts">' +
        '<button class="rbtn" onclick="openForm(' + p.id + ')">✏ Edit</button>' +
        '<button class="rbtn rbtn-del" onclick="promptDel(' + p.id + ')">✕</button>' +
      '</div>' +
      '</div>';
  }).join('');
}

// --- MESSAGES ---
function renderMsgs() {
  document.getElementById('msg-count-lbl').textContent = MESSAGES.length ? '(' + MESSAGES.length + ')' : '';
  var list = document.getElementById('msg-list');
  if (!MESSAGES.length) {
    list.innerHTML = '<div style="font-family:Space Mono,monospace;font-size:.65rem;color:var(--muted);text-align:center;padding:3rem">// No messages yet</div>';
    return;
  }
  list.innerHTML = MESSAGES.map(function(m, i) {
    return '<div class="msg-card">' +
      '<div class="msg-top">' +
        '<span class="msg-name">' + m.name + '</span>' +
        '<span class="msg-email">' + m.email + '</span>' +
        '<span class="msg-time">' + m.time + '</span>' +
      '</div>' +
      '<div class="msg-text">' + m.msg + '</div>' +
      '<div style="margin-top:.5rem"><button class="rbtn rbtn-del" onclick="delMsg(' + i + ')">Delete</button></div>' +
      '</div>';
  }).join('');
}
function delMsg(i) {
  MESSAGES.splice(i, 1);
  save();
  renderMsgs();
  renderOverview();
  toast('Message deleted', 'info', '🗑');
}
function clearMsgs() {
  MESSAGES = [];
  save();
  renderMsgs();
  renderOverview();
  toast('All messages cleared', 'info', '🗑');
}

// --- PROJECT FORM ---
function openForm(id) {
  editId = id || null;
  fTags  = [];
  document.getElementById('f-tags').innerHTML = '';
  document.getElementById('form-title').innerHTML = id ? 'EDIT <span>PROJECT</span>' : 'ADD <span>PROJECT</span>';
  document.getElementById('f-name').value = '';
  document.getElementById('f-type').value = 'website';
  document.getElementById('f-desc').value = '';
  document.getElementById('f-url').value  = '';
  document.getElementById('f-year').value = new Date().getFullYear();
  document.getElementById('f-shot').value = '';
  document.getElementById('f-tag').value  = '';
  if (id) {
    var p = PROJECTS.filter(function(x){ return x.id===id; })[0];
    if (p) {
      document.getElementById('f-name').value = p.name;
      document.getElementById('f-type').value = p.type;
      document.getElementById('f-desc').value = p.desc;
      document.getElementById('f-url').value  = p.url || '';
      document.getElementById('f-year').value = p.year || '';
      document.getElementById('f-shot').value = p.shot || '';
      fTags = p.tags.slice();
      renderFTags();
    }
  }
  document.getElementById('form-modal').classList.add('open');
}
function closeForm() {
  document.getElementById('form-modal').classList.remove('open');
  editId = null;
}
function renderFTags() {
  document.getElementById('f-tags').innerHTML = fTags.map(function(t, i) {
    return '<span class="tag ' + tagClass(t.c) + '">' + t.l +
      '<span class="tag-x" onclick="removeTag(' + i + ')">✕</span></span>';
  }).join('');
}
function removeTag(i) {
  fTags.splice(i, 1);
  renderFTags();
}
document.getElementById('f-tag').addEventListener('keydown', function(e) {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  var val = this.value.trim();
  if (!val) return;
  fTags.push({ l: val, c: 'd' });
  renderFTags();
  this.value = '';
});

function saveProject() {
  var name = document.getElementById('f-name').value.trim();
  var desc = document.getElementById('f-desc').value.trim();
  if (!name || !desc) { toast('Name and description required', 'error', '⚠'); return; }
  var proj = {
    id:   editId || Date.now(),
    name: name,
    type: document.getElementById('f-type').value,
    year: document.getElementById('f-year').value || String(new Date().getFullYear()),
    desc: desc,
    url:  document.getElementById('f-url').value.trim(),
    shot: document.getElementById('f-shot').value.trim(),
    tags: fTags.length ? fTags : [{ l: document.getElementById('f-type').value, c: typeColor(document.getElementById('f-type').value) }]
  };
  if (editId) {
    var idx = PROJECTS.findIndex(function(p){ return p.id===editId; });
    PROJECTS[idx] = proj;
    toast('"' + name + '" updated', 'success', '✓');
  } else {
    PROJECTS.unshift(proj);
    toast('"' + name + '" added', 'success', '✓');
  }
  save();
  closeForm();
  renderPTable();
  renderList();
  renderOverview();
}

// --- DELETE ---
function promptDel(id) {
  delId = id;
  document.getElementById('confirm-ov').classList.add('open');
}
function closeConfirm() {
  document.getElementById('confirm-ov').classList.remove('open');
  delId = null;
}
function doDelete() {
  PROJECTS = PROJECTS.filter(function(p){ return p.id !== delId; });
  save();
  closeConfirm();
  renderPTable();
  renderList();
  renderOverview();
  if (curProj && curProj.id === delId) {
    curProj = null;
    document.getElementById('prev-empty').style.display = 'flex';
    document.getElementById('live-frame').style.display = 'none';
    document.getElementById('shot-view').classList.remove('show');
    document.getElementById('info-drawer').style.display = 'none';
  }
  toast('Project deleted', 'info', '🗑');
  delId = null;
}

// --- SETTINGS ---
function setAccent(color, el) {
  document.documentElement.style.setProperty('--red', color);
  document.documentElement.style.setProperty('--red2', color);
  localStorage.setItem('pf_accent', color);
  document.querySelectorAll('.swatch').forEach(function(s){ s.classList.remove('selected'); });
  el.classList.add('selected');
  toast('Color updated', 'success', '🎨');
}
function toggleAvail(el) {
  el.classList.toggle('on');
  var on = el.classList.contains('on');
  document.querySelector('.sb-dot').style.display = on ? 'block' : 'none';
  localStorage.setItem('pf_avail', on ? '1' : '0');
  toast(on ? 'Showing as available' : 'Hidden as unavailable', 'info', on ? '🟢' : '⚫');
}
function changePIN() {
  var val = document.getElementById('new-pin').value.trim();
  if (!/^\d{4}$/.test(val)) { toast('PIN must be exactly 4 digits', 'error', '⚠'); return; }
  PIN_HASH = hash(val);
  localStorage.setItem('pf_pin', PIN_HASH);
  document.getElementById('new-pin').value = '';
  toast('PIN changed!', 'success', '🔐');
}

// --- PORTFOLIO LIST ---
function renderList() {
  var filtered = PROJECTS.filter(function(p) {
    var matchType   = curFilter === 'all' || p.type === curFilter;
    var matchSearch = !curSearch ||
      p.name.toLowerCase().indexOf(curSearch.toLowerCase()) !== -1 ||
      p.desc.toLowerCase().indexOf(curSearch.toLowerCase()) !== -1;
    return matchType && matchSearch;
  });
  document.getElementById('lf-count').textContent = filtered.length + ' project' + (filtered.length !== 1 ? 's' : '');
  document.getElementById('proj-list').innerHTML = filtered.map(function(p) {
    var active = curProj && curProj.id === p.id ? ' active' : '';
    return '<div class="pitem' + active + '" data-id="' + p.id + '">' +
      '<div class="pitem-top"><div class="pitem-name">' + p.name + '</div><div class="pitem-year">// ' + p.year + '</div></div>' +
      '<div class="pitem-desc">' + p.desc + '</div>' +
      '<div class="pitem-tags">' + tagHTML(p.tags) + '</div>' +
      '</div>';
  }).join('');
  document.getElementById('proj-list').querySelectorAll('.pitem').forEach(function(el) {
    el.addEventListener('click', function() { selectProj(parseInt(this.dataset.id)); });
  });
}

function setFilter(btn, type) {
  curFilter = type;
  document.querySelectorAll('.fpill').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
  renderList();
}
document.getElementById('search-box').addEventListener('input', function() {
  curSearch = this.value;
  renderList();
});

// --- SELECT & PREVIEW ---
function selectProj(id) {
  curProj = PROJECTS.filter(function(p){ return p.id===id; })[0];
  if (!curProj) return;
  renderList();
  document.getElementById('url-text').textContent = curProj.url || 'No URL set';
  document.getElementById('info-drawer').style.display = 'flex';
  document.getElementById('info-title').textContent = curProj.name;
  document.getElementById('info-tags').innerHTML = tagHTML(curProj.tags);
  loadPreview(curProj);
}

function loadPreview(p) {
  var frame = document.getElementById('live-frame');
  var empty = document.getElementById('prev-empty');
  var shot  = document.getElementById('shot-view');
  var lb    = document.getElementById('load-bar');
  empty.style.display = 'none';
  shot.classList.remove('show');
  frame.style.display = 'none';
  lb.classList.add('show');

  var blocked = !p.url || p.url.indexOf('example.com') !== -1 || p.url === 'about:blank';
  if (blocked) {
    setTimeout(function() { lb.classList.remove('show'); showShot(p); }, 600);
    return;
  }
  frame.style.display = 'block';
  frame.src = p.url;
  frame.onload = function() {
    lb.classList.remove('show');
    try {
      var doc = frame.contentDocument || frame.contentWindow.document;
      if (!doc || !doc.body || doc.body.innerHTML === '') { frame.style.display='none'; showShot(p); }
    } catch(ex) { frame.style.display='none'; showShot(p); }
  };
  frame.onerror = function() { lb.classList.remove('show'); frame.style.display='none'; showShot(p); };
  setTimeout(function() {
    if (lb.classList.contains('show')) { lb.classList.remove('show'); frame.style.display='none'; showShot(p); }
  }, 4000);
}

function showShot(p) {
  if (p.shot) {
    document.getElementById('shot-img').style.backgroundImage = "url('" + p.shot + "')";
    document.getElementById('shot-link').href = p.url || '#';
    document.getElementById('shot-view').classList.add('show');
  }
}

function setDevice(size, btn) {
  document.querySelectorAll('.dev-btn').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
  document.getElementById('iframe-wrap').className = 'iframe-wrap ' + size;
}
function reloadPreview() { if (curProj) { loadPreview(curProj); } }
function openLive()      { if (curProj && curProj.url) { window.open(curProj.url, '_blank'); } }

// --- OVERLAY PANELS ---
function openPanel(name) { document.getElementById('ov-' + name).classList.add('open'); }
function closePanel(name){ document.getElementById('ov-' + name).classList.remove('open'); }
document.querySelectorAll('.ov-panel').forEach(function(p) {
  p.addEventListener('click', function(e) { if (e.target === p) { p.classList.remove('open'); } });
});

// --- CONTACT FORM ---
function submitContact() {
  var name  = document.getElementById('c-name').value.trim();
  var email = document.getElementById('c-email').value.trim();
  var type  = document.getElementById('c-type').value;
  var msg   = document.getElementById('c-msg').value.trim();
  if (!name || !email || !msg) { toast('Please fill all fields', 'error', '⚠'); return; }
  MESSAGES.unshift({
    name:  name,
    email: email,
    type:  type || 'General',
    msg:   msg,
    time:  new Date().toLocaleDateString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })
  });
  save();
  var btn = document.querySelector('.csend');
  btn.textContent = "✓ Sent! I'll reply soon";
  btn.style.background = 'var(--green)';
  document.getElementById('contact-form').reset();
  setTimeout(function() { btn.textContent = 'Send Message'; btn.style.background = ''; }, 4000);
  toast('Message sent!', 'success', '✉');
}

function setSection(btn) {
  document.querySelectorAll('.sb-btn').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
}

// --- INIT ---
(function init() {
  // Restore accent color
  var accent = localStorage.getItem('pf_accent');
  if (accent) {
    document.documentElement.style.setProperty('--red', accent);
    document.documentElement.style.setProperty('--red2', accent);
    document.querySelectorAll('.swatch').forEach(function(s) {
      s.classList.toggle('selected', s.style.background === accent);
    });
  }

  // Restore auth
  if (authed) {
    var lk = document.getElementById('sb-lock');
    lk.textContent = '🔓';
    lk.classList.add('unlocked');
  }

  // Render list and auto-select first
  renderList();
  if (PROJECTS.length) {
    setTimeout(function() { selectProj(PROJECTS[0].id); }, 400);
  }
}());