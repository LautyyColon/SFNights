// SantaFeNights - Roles helpers
(function(w){
  async function getMyRoles(){
    const user = Parse.User.current();
    if (!user) return [];
    const where = encodeURIComponent(JSON.stringify({ users:{ __type:'Pointer', className:'_User', objectId:user.id } }));
    const res = await fetch('https://parseapi.back4app.com/roles?where='+where, {
      headers:{
        'X-Parse-Application-Id':'YbydL4h8raIVFkQgdbGtq0d9dqENuZK8sy4i7hmt',
        'X-Parse-JavaScript-Key':'GxoYCy72c0g11beVmWxtgicEFeWgBE7uoDsAap0j',
        'X-Parse-Session-Token': user.getSessionToken()
      }
    });
    const data = await res.json().catch(()=>({results:[]}));
    return (data.results||[]).map(r=>r.name);
  }
  async function isOrganizador(){ return (await getMyRoles()).includes('Organizador'); }
  async function protectOrganizador(loginURL, noRoleURL){
    const u = Parse.User.current();
    if (!u){ location.href = loginURL||'login.html'; return; }
    try{ await u.fetch(); }catch{ location.href = loginURL||'login.html'; return; }
    if (!(await isOrganizador())){ if (noRoleURL) location.href = noRoleURL; }
  }
  async function redirectAfterLogin(organizerURL, fallbackURL){
    const u = Parse.User.current();
    if (!u) return;
    try{ await u.fetch(); }catch{ return; }
    if (await isOrganizador()) location.href = organizerURL||'organizador.html';
    else if (fallbackURL) location.href = fallbackURL;
  }
  w.SFN = w.SFN || {};
  w.SFN.getMyRoles = getMyRoles;
  w.SFN.isOrganizador = isOrganizador;
  w.SFN.protectOrganizador = protectOrganizador;
  w.SFN.redirectAfterLogin = redirectAfterLogin;
})(window);
