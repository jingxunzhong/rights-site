/**
 * app.js — 渲染与交互层 v4（全内容）
 */
(function() {
'use strict';

/* ===== 工具函数 ===== */
function ce(tag, attrs, children) {
  var el = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach(function(k) {
      var v = attrs[k];
      if (k === 'className') { el.className = v; }
      else if (k === 'dataset') { if (v) Object.assign(el.dataset, v); }
      else if (k.startsWith('on')) { el.addEventListener(k.slice(2).toLowerCase(), v); }
      else { el.setAttribute(k, v); }
    });
  }
  if (children !== undefined && children !== null) {
    var arr = Array.isArray(children) ? children : [children];
    arr.forEach(function(c) {
      if (c == null) return;
      if (typeof c === 'string' || typeof c === 'number') {
        el.appendChild(document.createTextNode(String(c)));
      } else if (c.nodeType) { el.appendChild(c); }
    });
  }
  return el;
}

/* ===== IntersectionObserver 滚动渐入 ===== */
function observeFadeIn() {
  if (!window.IntersectionObserver) {
    document.querySelectorAll('.fade-in-up').forEach(function(el) { el.classList.add('visible'); });
    return;
  }
  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.fade-in-up').forEach(function(el) { observer.observe(el); });
}

function addFadeInClasses() {
  document.querySelectorAll('.section-title, .section-desc').forEach(function(el) {
    if (!el.classList.contains('fade-in-up')) el.classList.add('fade-in-up');
  });
}

/* ===== 滚动进度条 ===== */
function initScrollProgress() {
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  var ticking = false;
  window.addEventListener('scroll', function() {
    if (!ticking) {
      requestAnimationFrame(function() {
        var scrollTop = window.scrollY;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
        ticking = false;
      });
      ticking = true;
    }
  });
}

/* ===== 波纹特效 ===== */
function injectRippleStyle() {
  var style = document.createElement('style');
  style.textContent = '@keyframes rippleAnim{to{transform:scale(8);opacity:0}}';
  document.head.appendChild(style);
}

function initRipple() {
  document.addEventListener('click', function(e) {
    var card = e.target.closest('.resource-card, .game-card, .scenario-card, .myth-card, .law-card');
    if (!card) return;
    var ripple = document.createElement('span');
    var rect = card.getBoundingClientRect();
    ripple.style.cssText =
      'position:absolute;pointer-events:none;border-radius:50%;' +
      'background:rgba(0,0,0,.06);width:20px;height:20px;' +
      'transform:scale(0);animation:rippleAnim .5s ease-out forwards;' +
      'left:' + (e.clientX - rect.left - 10) + 'px;' +
      'top:' + (e.clientY - rect.top - 10) + 'px;z-index:1';
    card.appendChild(ripple);
    setTimeout(function() { ripple.remove(); }, 500);
  });
}

/* ===== 导航 ===== */
function initNav() {
  var toggle = document.getElementById('navToggle');
  var links = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', function() { links.classList.toggle('open'); });
  Array.prototype.forEach.call(links.querySelectorAll('.nav-link'), function(a) {
    a.addEventListener('click', function() { links.classList.remove('open'); });
  });
}

/* ===== 模态框 ===== */
function openModal(title, contentEl) {
  var existing = document.getElementById('siteModal');
  if (existing) existing.remove();

  var closeBtn = ce('button', { className: 'modal-close', 'aria-label': '关闭' }, ['✕']);
  var content = ce('div', { className: 'modal-body' }, [ce('h3', { style: 'margin-bottom:16px;font-size:18px' }, [title]), contentEl]);
  var wrapper = ce('div', { className: 'modal-content' }, [closeBtn, content]);
  var overlay = ce('div', { className: 'modal-overlay', id: 'siteModal' }, [wrapper]);

  closeBtn.addEventListener('click', closeSiteModal);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) closeSiteModal(); });

  document.body.appendChild(overlay);
  requestAnimationFrame(function() { overlay.classList.add('open'); });
  document.body.style.overflow = 'hidden';
}

function closeSiteModal() {
  var modal = document.getElementById('siteModal');
  if (!modal) return;
  modal.classList.remove('open');
  var cleanup = function() {
    if (modal.parentNode) { modal.parentNode.removeChild(modal); }
    document.body.style.overflow = '';
  };
  modal.addEventListener('transitionend', cleanup, { once: true });
  setTimeout(function() { if (document.getElementById('siteModal')) cleanup(); }, 500);
}

/* ===== 场景索引渲染（Bento Grid） ===== */
function renderScenarios() {
  // 主 bento 网格
  var bento = document.getElementById('scenarioBento');
  // fallback 线性网格（备用）
  var grid = document.getElementById('scenarioGrid');
  
  if (bento) {
    bento.innerHTML = '';
    SCENARIOS.forEach(function(s, i) {
      var tags = s.suggest.map(function(n) { return ce('span', { className: 'bento-tag' }, [n]); });
      var adv = s.advice ? ce('div', { style: 'font-size:12px;color:rgba(255,255,255,.4);border-top:1px solid rgba(255,255,255,.06);padding-top:12px;margin-top:8px;line-height:1.6' }, [s.advice]) : null;
      var children = [
        ce('div', { className: 'bento-problem' }, [s.problem]),
        ce('div', { className: 'bento-desc' }, [s.desc]),
        ce('div', { style: 'margin:10px 0' }, tags)
      ];
      if (adv) children.push(adv);
      var card = ce('div', { className: 'bento-item fade-in-up' }, children);
      bento.appendChild(card);
    });
  } else if (grid) {
    grid.innerHTML = '';
    SCENARIOS.forEach(function(s) {
      var tags = s.suggest.map(function(n) { return ce('span', { className: 'tag' }, [n]); });
      var card = ce('div', { className: 'scenario-card fade-in-up' }, [
        ce('div', { className: 'scenario-problem' }, [s.problem]),
        ce('div', { className: 'scenario-desc' }, [s.desc]),
        ce('div', { style: 'margin:10px 0' }, tags),
        ce('div', { className: 'scenario-advice' }, [s.advice])
      ]);
      grid.appendChild(card);
    });
  }
}

/* ===== 流程速查表 ===== */
function renderProcess() {
  var container = document.getElementById('processFlow');
  if (!container) return;
  container.innerHTML = '';
  PROCESS_FLOW.forEach(function(p) {
    var row = ce('div', { className: 'process-row fade-in-up' }, [
      ce('div', { className: 'process-step' }, ['0' + p.step]),
      ce('div', { className: 'process-body' }, [
        ce('div', { className: 'process-action' }, [p.action]),
        ce('div', { className: 'process-desc' }, [p.desc]),
        ce('div', { className: 'process-note' }, [p.note])
      ])
    ]);
    container.appendChild(row);
  });
}

/* ===== 证据保全 ===== */
function renderEvidence() {
  var container = document.getElementById('evidenceGuide');
  if (!container) return;
  container.innerHTML = '';
  EVIDENCE_GUIDE.items.forEach(function(item) {
    var el = ce('div', { className: 'evidence-item fade-in-up' }, [
      ce('div', { className: 'evidence-type' }, [item.type]),
      ce('div', { className: 'evidence-method' }, [item.method])
    ]);
    container.appendChild(el);
  });
}

/* ===== 法律误区 ===== */
function renderMisconceptions() {
  var grid = document.getElementById('mythGrid');
  if (!grid) return;
  grid.innerHTML = '';
  MISCONCEPTIONS.forEach(function(m) {
    var card = ce('div', { className: 'myth-card fade-in-up' }, [
      ce('div', { className: 'myth-myth' }, ['❌ ' + m.myth]),
      ce('div', { className: 'myth-fact' }, ['✅ ' + m.fact]),
      ce('div', { className: 'myth-law' }, [m.law])
    ]);
    grid.appendChild(card);
  });
}

/* ===== 法条索引 ===== */
function renderLaws() {
  var container = document.getElementById('lawIndex');
  if (!container) return;
  container.innerHTML = '';
  LAWS.forEach(function(l) {
    var row = ce('div', { className: 'law-row fade-in-up' }, [
      ce('div', { className: 'law-scenario' }, [l.scenario]),
      ce('div', { className: 'law-cite' }, [l.law]),
      ce('div', { className: 'law-content' }, [l.content])
    ]);
    container.appendChild(row);
  });
}

/* ===== 维权话术 ===== */
function renderScripts() {
  var container = document.getElementById('scriptList');
  if (!container) return;
  container.innerHTML = '';
  SCRIPTS.forEach(function(s) {
    var copyBtn = ce('button', { className: 'script-copy-btn', onclick: function(e) {
      e.stopPropagation();
      copyScript(s.text, s.title);
    }}, ['📋 复制']);
    var details = ce('details', { className: 'script-details' }, [
      ce('summary', {}, [s.title]),
      ce('pre', { className: 'script-text' }, [s.text]),
      copyBtn
    ]);
    var wrapper = ce('div', { className: 'script-card fade-in-up' }, [details]);
    container.appendChild(wrapper);
  });
}

function copyScript(text, title) {
  if (!navigator.clipboard) { alert('浏览器不支持自动复制，请手动选择复制'); return; }
  navigator.clipboard.writeText(text).then(function() {
    var btn = document.activeElement;
    if (btn) { var orig = btn.textContent; btn.textContent = '✅ 已复制'; setTimeout(function() { btn.textContent = orig; }, 1500); }
  }).catch(function() { alert('复制失败，请手动选择复制'); });
}

/* ===== 一键复制所有热线 ===== */
function copyAllHotlines() {
  var text = '【大学生维权热线清单】\n\n' +
    '📞 12315 - 消费投诉（网购假货、商家欺诈）\n' +
    '📞 12333 - 劳动权益（欠薪、社保、辞退）\n' +
    '📞 12348 - 免费法律咨询\n' +
    '📞 12345 - 政务服务（物业、噪音、综合）\n' +
    '📞 12389 - 公安投诉（执法不公）\n' +
    '📞 12377 - 网信办举报（网暴、隐私泄露）\n' +
    '📞 12309 - 检察院（申诉、监督）\n\n' +
    '更多信息请访问：' + window.location.href;
  if (!navigator.clipboard) { prompt('复制以下内容到剪贴板：', text); return; }
  navigator.clipboard.writeText(text).then(function() {
    var btn = document.querySelector('.hotline-copy-btn');
    if (btn) { btn.textContent = '✅ 已复制'; setTimeout(function() { btn.textContent = '📋 一键复制所有热线'; }, 2000); }
  });
}

/* ===== 渲染维权资源卡片 ===== */
function renderResources() {
  var grid = document.getElementById('resourceGrid');
  if (!grid) return;
  grid.innerHTML = '';
  RESOURCES.forEach(function(r) {
    var useBtn = ce('button', { className: 'use-btn' }, ['🔗 ' + (r.url.startsWith('tel:') ? '拨打电话' : '访问网站')]);
    var tags = r.tags.map(function(t) { return ce('span', { className: 'tag' }, [t]); });
    var howtoDetails = ce('details', { style: 'margin-top:8px' }, [
      ce('summary', {}, ['📖 使用方法']),
      ce('p', { className: 'howto-text' }, [r.howto])
    ]);
    var card = ce('div', { className: 'resource-card fade-in-up' }, [
      ce('h3', {}, [r.name]),
      ce('div', { className: 'url' }, [r.url]),
      ce('div', { className: 'desc' }, [r.desc]),
      ce('div', { style: 'margin-bottom:8px' }, tags),
      ce('div', { style: 'display:flex;align-items:center;gap:8px;flex-wrap:wrap' }, [useBtn, howtoDetails])
    ]);
    grid.appendChild(card);
    useBtn.addEventListener('click', (function(url) {
      return function(e) {
        e.stopPropagation();
        if (url.startsWith('tel:')) { window.location.href = url; }
        else { window.open(url, '_blank', 'noopener,noreferrer'); }
      };
    })(r.url));
  });
}

/* ===== 渲染游戏卡片 ===== */
function renderGames() {
  var grid = document.getElementById('gamesGrid');
  if (!grid) return;
  grid.innerHTML = '';
  GAMES.forEach(function(g) {
    var playBtn = ce('button', { className: 'play-btn' }, ['🎮 开始游戏']);
    var tags = g.tags.map(function(t) { return ce('span', { className: 'tag' }, [t]); });
    var card = ce('div', { className: 'game-card fade-in-up' }, [
      ce('h3', {}, [g.title]),
      ce('p', {}, [g.desc]),
      ce('div', { style: 'margin-bottom:12px' }, tags),
      playBtn
    ]);
    grid.appendChild(card);
    playBtn.addEventListener('click', (function(gRef) {
      return function(e) {
        e.stopPropagation();
        openGame(gRef);
      };
    })(g));
  });
}

/* ===== 游戏模态框 ===== */
function openGame(game) {
  if (document.getElementById('gameModal')) return;
  var iframe = ce('iframe', {
    className: 'modal-iframe',
    src: game.file,
    allow: 'fullscreen',
    sandbox: 'allow-scripts allow-same-origin allow-popups allow-forms'
  });
  var closeBtn = ce('button', { className: 'modal-close', 'aria-label': '关闭' }, ['✕']);
  var content = ce('div', { className: 'modal-content' }, [closeBtn, iframe]);
  var overlay = ce('div', { className: 'modal-overlay', id: 'gameModal' }, [content]);
  closeBtn.addEventListener('click', closeGame);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) closeGame(); });
  document.body.appendChild(overlay);
  requestAnimationFrame(function() { overlay.classList.add('open'); });
  document.body.style.overflow = 'hidden';
}

function closeGame() {
  var modal = document.getElementById('gameModal');
  if (!modal) return;
  modal.classList.remove('open');
  var cleanup = function() {
    if (modal.parentNode) modal.parentNode.removeChild(modal);
    document.body.style.overflow = '';
  };
  modal.addEventListener('transitionend', cleanup, { once: true });
  setTimeout(function() { if (document.getElementById('gameModal')) cleanup(); }, 500);
}

/* ===== 处理所有内容的交错渐入时序 ===== */
function staggerFadeIn(container) {
  if (!container) return;
  var items = container.querySelectorAll('.fade-in-up');
  items.forEach(function(el, i) {
    el.style.transitionDelay = (i * 0.04) + 's';
  });
}

/* ===== 初始化 ===== */
function init() {
  // 清理孤儿模态框
  ['gameModal', 'siteModal'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  });
  document.body.style.overflow = '';

  renderScenarios();
  renderProcess();
  renderEvidence();
  renderMisconceptions();
  renderLaws();
  renderScripts();
  renderResources();
  renderGames();

  addFadeInClasses();
  injectRippleStyle();

  initNav();
  initScrollProgress();

  // 交错渐入
  ['scenarioBento', 'scenarioGrid', 'processFlow', 'evidenceGuide', 'mythGrid', 'lawIndex', 'scriptList', 'resourceGrid', 'gamesGrid'].forEach(function(id) {
    staggerFadeIn(document.getElementById(id));
  });

  // 加载 Spline 3D 背景（仅桌面端）
  if (window.innerWidth > 768) {
    var splineContainer = document.getElementById('heroSpline');
    if (splineContainer) {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://app.spline.design/ui/6ba30fe6-2b47-40c7-af43-c311c79c7cba?embed=1&controls=0&autoplay=1';
      iframe.setAttribute('frameborder', '0');
      iframe.setAttribute('allow', 'autoplay; fullscreen');
      iframe.setAttribute('allowfullscreen', '');
      iframe.title = '3D 背景';
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframe.style.display = 'block';
      // 不显示加载中的 iframe（等渲染好再显示）
      iframe.style.opacity = '0';
      iframe.onload = function() { this.style.opacity = '1'; };
      splineContainer.appendChild(iframe);
    }
  }

  requestAnimationFrame(function() {
    observeFadeIn();
    initRipple();
  });

  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') { closeGame(); closeSiteModal(); }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();
