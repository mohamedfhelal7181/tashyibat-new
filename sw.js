/* Kill switch only. The app itself registers no worker; this file exists so a
   device that still has an old worker lets go of it: it clears every saved copy
   on the origin, unregisters itself, and reloads the tab from the network. */
function wipe(){
  return caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){return caches.delete(k).catch(function(){})}));
  }).catch(function(){});
}
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(wipe());
});
self.addEventListener('activate',function(e){
  e.waitUntil(wipe().then(function(){
    return self.clients.matchAll({type:'window',includeUncontrolled:true}).catch(function(){return []});
  }).then(function(cs){
    var scope='';
    try{scope=self.registration.scope}catch(err){}
    var target=(scope||'/tashyibat/')+'?k='+Date.now();
    var nav=Promise.all(cs.map(function(c){
      try{return c.navigate(target).catch(function(){})}catch(err){return null}
    }));
    return self.registration.unregister().catch(function(){}).then(function(){return nav});
  }).catch(function(){}));
});
