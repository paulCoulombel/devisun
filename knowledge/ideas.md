<!-- cspell:disable -->

# Idées pour la première version

- Pour connaître la production de panneaux, utiliser l'API Pvgis
- Prendre en compte les obstacles dès la réalisation du devis rapide, utiliser l'API Google Static Maps avec la formule suivante :
  > meters*per_pixel = 156543.03392 * Math.cos(latLng.lat() \_ Math.PI / 180) / Math.pow(2, zoom)

# Idées pour le futur

- Ajouter une prévisualisation du plan de calepinage activable avec un clic sur un bouton (pour chaque panneau)
- Prendre en compte l'ombrage
- Mettre en place une IA capable de détecter les surfaces et obstacles et de les préselectionner
- Mettre en place une plateforme de paiement directement sur la plateforme
