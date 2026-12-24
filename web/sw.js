self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Sword × Staff',{body:e.data.text(),tag:'sxs'})))
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'))})
