var DB="https://match-rotation-default-rtdb.firebaseio.com/m/notify.json";
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
self.addEventListener("push",function(e){
  var p=null;try{p=e.data&&e.data.json()}catch(x){}
  e.waitUntil((p?Promise.resolve(p):fetch(DB,{cache:"no-store"}).then(function(r){return r.json()}).catch(function(){return null})).then(function(n){
    n=n||{title:"Match update",body:"Open the page for details"};
    return self.registration.showNotification(n.title||"Match update",{body:n.body||"",tag:"match-"+(n.id||Date.now()),icon:"icon-192.png",badge:"icon-192.png",vibrate:[300,150,300],requireInteraction:false});
  }));
});
self.addEventListener("notificationclick",function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:"window"}).then(function(cs){for(var i=0;i<cs.length;i++){if("focus" in cs[i])return cs[i].focus()}return self.clients.openWindow("./")}))});
