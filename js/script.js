// ========================================================
// Inicialización de Parse (por si falta en el HTML)
// ========================================================
if (typeof Parse !== 'undefined' && !Parse.applicationId) {
  Parse.initialize('02EWmwMuCCDiQCTIcngPXfBp67ZPltH6Jf0JvrJI','jYuArBV5Czd98ekDoqB9PMoDsyNJdjw1Jyka2Fvz');
  Parse.serverURL='https://parseapi.back4app.com';
}

// ========================================================
// Helpers de rol organizador (sin depender de SFN/roles.js)
// ========================================================
async function esOrganizadorActual() {
  const user = Parse.User.current();
  if (!user) return false;
  try {
    const Role = Parse.Object.extend('_Role');
    const roleQuery = new Parse.Query(Role);
    roleQuery.equalTo('name', 'organizador');
    roleQuery.equalTo('users', user);
    const rol = await roleQuery.first();
    return !!rol;
  } catch (e) {
    console.error('Error verificando rol organizador', e);
    return false;
  }
}

// ========================================================
// Sesión con Parse + visibilidad UI + avatar usuario
// ========================================================

function setupUserMenu() {
  const user = Parse.User.current();
  const authButtons = document.getElementById('auth-buttons');
  const userMenu = document.getElementById('user-menu');
  const userAvatar = document.getElementById('user-avatar');
  const userNameEl = document.getElementById('user-name');
  const dropdown = document.getElementById('user-menu-dropdown');
  const panelItem = document.getElementById('user-menu-panel');
  const logoutItem = document.getElementById('user-menu-logout');

  if (!userMenu || !userAvatar || !userNameEl || !dropdown || !logoutItem) return;

  if (!user) {
    userMenu.style.display = 'none';
    if (authButtons) authButtons.style.display = 'flex';
    return;
  }

  if (authButtons) authButtons.style.display = 'none';
  userMenu.style.display = 'flex';

  const username = user.get('username') || user.get('email') || 'Usuario';
  const initials = username.substring(0, 2).toUpperCase();
  userAvatar.textContent = initials;
  userNameEl.textContent = username;

  userAvatar.onclick = () => {
    dropdown.classList.toggle('open');
  };

  if (panelItem) {
    esOrganizadorActual().then(isOrg => {
      panelItem.style.display = isOrg ? 'block' : 'none';
    }).catch(() => { panelItem.style.display = 'none'; });
    panelItem.onclick = () => { window.location.href = 'panel-organizadores.html'; };
  }

  logoutItem.onclick = async () => {
    try { await Parse.User.logOut(); } catch (e) { console.error(e); }
    window.location.href = 'index.html';
  };

  document.addEventListener('click', (e) => {
    if (!userMenu.contains(e.target)) dropdown.classList.remove('open');
  });
}

async function controlPanelLinkVisibility() {
  try {
    const panelLink = document.getElementById('panel-link');
    const user = Parse.User.current();

    if (!panelLink) return;

    if (!user) {
      panelLink.style.display = 'none';
      return;
    }

    const isOrg = await esOrganizadorActual();
    panelLink.style.display = isOrg ? 'list-item' : 'none';
  } catch (e) {
    console.error(e);
  }
}

// ========================================================
// Login, contacto y modales (index.html)
// ========================================================
if (document.getElementById('login-modal')) {
  const loginModal = document.getElementById('login-modal');
  const userRegisterModal = document.getElementById('user-register-modal');
  const contactModal = document.getElementById('contact-modal');
  const loginForm = document.getElementById('login-form');
  const openLoginBtn = document.getElementById('open-login-btn');
  const openUserRegisterBtn = document.getElementById('open-user-register-btn');
  const openContactBtn = document.getElementById('open-contact-modal-btn');
  const showRegisterLink = document.getElementById('show-register');
  const showLoginLink = document.getElementById('show-login');

  function openAuthModal(modal) {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('is-active'));
    if (modal) modal.classList.add('is-active');
  }
  function closeAuthModal(modal) { if (modal) modal.classList.remove('is-active'); }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const identifier = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      try {
        try {
          await Parse.User.logIn(identifier, password);
        } catch (err) {
          if (err && err.code === 101) {
            const q = new Parse.Query(Parse.User);
            q.equalTo('email', identifier);
            const u = await q.first();
            if (!u) throw err;
            await Parse.User.logIn(u.get('username'), password);
          } else {
            throw err;
          }
        }
        closeAuthModal(loginModal);
        setupUserMenu();
        await controlPanelLinkVisibility();
        const isOrg = await esOrganizadorActual();
        if (isOrg) {
          window.location.href = 'panel-organizadores.html';
        } else {
          // se queda en index pero logueado
        }
      } catch (error) {
        console.error(error);
        alert(error.message || 'Error de inicio de sesión');
      }
    });
  }

  if (openLoginBtn) openLoginBtn.addEventListener('click', (e) => { e.preventDefault(); openAuthModal(loginModal); });
  if (openUserRegisterBtn) openUserRegisterBtn.addEventListener('click', (e) => { e.preventDefault(); openAuthModal(userRegisterModal); });
  if (openContactBtn) openContactBtn.addEventListener('click', (e) => { e.preventDefault(); openAuthModal(contactModal); });

  const closeButtons = document.querySelectorAll('.modal-close');
  closeButtons.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); closeAuthModal(e.target.closest('.modal')); }));

  if (showRegisterLink) showRegisterLink.addEventListener('click', (e) => { e.preventDefault(); closeAuthModal(loginModal); openAuthModal(userRegisterModal); });
  if (showLoginLink) showLoginLink.addEventListener('click', (e) => { e.preventDefault(); closeAuthModal(userRegisterModal); openAuthModal(loginModal); });

  window.addEventListener('click', (e) => {
    if (e.target === loginModal) closeAuthModal(loginModal);
    if (e.target === userRegisterModal) closeAuthModal(userRegisterModal);
    if (e.target === contactModal) closeAuthModal(contactModal);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeAuthModal(loginModal); closeAuthModal(userRegisterModal); closeAuthModal(contactModal); } });
}

// ========================================================
// Eventos especiales en el index (listado público)
// ========================================================
function claseCategoria(categoriaRaw) {
  const c = (categoriaRaw || '').toLowerCase();
  if (c.includes('música')) return 'evento-musica';
  if (c.includes('fiesta')) return 'evento-fiesta';
  if (c.includes('stand') || c.includes('comedy') || c.includes('humor')) return 'evento-comedia';
  if (c.includes('karaoke')) return 'evento-karaoke';
  if (c.includes('baile')) return 'evento-baile';
  if (c.includes('cena')) return 'evento-cena';
  if (c.includes('privado')) return 'evento-privado';
  return 'evento-otro';
}

function formatearFechaHora(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha);
  return d.toLocaleString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false
  });
}

async function cargarEventosEspeciales() {
  try {
    const contenedor = document.getElementById('eventos-especiales-grid');
    const titulo = document.getElementById('eventos-especiales-titulo');
    if (!contenedor) return;
    if (titulo) titulo.textContent = 'Eventos especiales';

    const Evento = Parse.Object.extend('Evento');
    const query = new Parse.Query(Evento);
    const now = new Date();
    const q1 = new Parse.Query(Evento);
    q1.greaterThan('horarioFin', now);
    const q2 = new Parse.Query(Evento);
    q2.doesNotExist('horarioFin');
    q2.greaterThan('horario', now);
    query._orQuery([q1, q2]);
    query.ascending('horario');
    query.limit(6);
    const results = await query.find();

    if (!results.length) {
      contenedor.innerHTML = `
        <div class="empty-state-index">
          <p>Aún no hay eventos especiales cargados.</p>
        </div>
      `;
      return;
    }

    const cards = results.map(ev => {
      const nombre = ev.get('nombre') || '';
      const categoria = ev.get('categoria') || '';
      const precio = ev.get('precio') || '';
      const descripcion = ev.get('descripcion') || '';
      const direccion = ev.get('direccion') || '';
      const horario = ev.get('horario');
      const horarioFin = ev.get('horarioFin');

      const inicioDate = horario ? new Date(horario) : null;
      const finDate = horarioFin ? new Date(horarioFin) : null;
      const esAhora = inicioDate && finDate && now >= inicioDate && now <= finDate;

      let rangoFecha = '';
      if (inicioDate && finDate) {
        rangoFecha = `${formatearFechaHora(inicioDate)} - ${formatearFechaHora(finDate)}`;
      } else if (inicioDate) {
        rangoFecha = formatearFechaHora(inicioDate);
      }

      const descCorta = descripcion.length > 90 ? descripcion.slice(0, 87) + '...' : descripcion;
      const clase = claseCategoria(categoria);

      return `
        <div class="categoria-card ${clase}">
          <div class="categoria-content">
            <h3>${nombre}</h3>
            <p>${categoria}</p>
            <span class="categoria-count">${precio}</span>
            <p class="evento-fecha">${rangoFecha}</p>
            ${esAhora ? '<span class="event-now-badge">AHORA</span>' : ''}
            ${direccion ? `<p class="evento-direccion">📍 ${direccion}</p>` : ''}
            <p class="evento-descripcion">${descCorta}</p>
          </div>
        </div>
      `;
    }).join('');

    contenedor.innerHTML = cards;
  } catch (error) {
    console.error('Error cargando eventos especiales', error);
  }
}

// Run on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setupUserMenu();
    controlPanelLinkVisibility();
    cargarEventosEspeciales();
  });
} else {
  setupUserMenu();
  controlPanelLinkVisibility();
  cargarEventosEspeciales();
}
