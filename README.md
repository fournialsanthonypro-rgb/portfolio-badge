# portfolio-badge

Badge 3D « Contact » du portfolio d'Anthony Fournials (Readymag).

- `badge.js` : module autonome (Three.js + cannon-es inclus). Crée son propre calque et expose `openBadge()`.
- `badge.glb` : modèle 3D du badge (pochette, carte, mousqueton), optimisé (~1,2 Mo).

Servi via jsDelivr (épinglé sur une révision précise, pour un cache stable) :

```
https://cdn.jsdelivr.net/gh/fournialsanthonypro-rgb/portfolio-badge@106254ecb69732dc9c03b7a08127576d84f91900/badge.js
```

Le snippet Readymag charge `badge.js` uniquement au survol / clic sur le bouton CONTACT.
