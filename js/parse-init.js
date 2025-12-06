// SantaFeNights - Parse init
// Load after Parse SDK CDN
(function(){
  if (typeof Parse==='undefined') return;
  if (!Parse.applicationId) {
    Parse.initialize('YbydL4h8raIVFkQgdbGtq0d9dqENuZK8sy4i7hmt','GxoYCy72c0g11beVmWxtgicEFeWgBE7uoDsAap0j');
    Parse.serverURL = 'https://parseapi.back4app.com';
  }
})();
