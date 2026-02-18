<!-- cspell:disable -->

# Initier un GlobalDR

- Utiliser la fonction statique build. Elle possède les props nécessaires à la création du GlobalDR. Ces props sont décomposées en 2 parties :

      -Props à conserver dans des variables à la base de la racine comme le nom du client, son adresse...

      -Props utilisé par les autres objets comme par exemple la distance de cable AC, les wantedCoefs... qui eux sont stockés directement dans les objets où ils sont utilisés (une variable peut être stockée plusieurs fois)

- Les props du premier type sont sauvegardés avec le constructor alors que les 2ème sont utilisés dans la fonction init (qui est async car tous les build d'objets sont appelés avec des await).
- Cette fonction return l'objet globalDR

- /!\ Le build possède des props non obligatoires permettant d'intégrer ou non le modèle des panneaux et des onduleurs que le client souhaite. Si ces props ne sont pas présentent, alors le GlobalDR sera initialisé avec les modèles et onduleurs les plus pertinents pour le client (en fonction des WantedCoefs).

# Fonctions d'un GlobalDR

- Pour chaque objet calculator (objets ayant calculatorTemplate en parent = section mineure d'un devis), GlobalDR possède 3 fonctions :

        → calculate<nom du calculator object>EquipmentPrice(). Cette fonction return un number correspondant au prix de l'équipement pour cette section mineure (exemple: prix des câbles DC).

        → calculate<nom du calculator object>TimeSpentOnSite(). Cette fonction return un number correspondant au temps en minute (estimé) passé par un ouvrier sur le chantier pour faire le travail de cette section mineure (exemple: temps passé à installer les câbles DC).

      → calculate<nom du calculator object>TimeSpentOnWorkShop(). Cette fonction return un number du temps en minute (estimé) passé par un ouvrier à l'atelier de l'entreprise pour faire le travail de cette section mineure (exemple: le temps passé à préparer le câble DC à l'atelier (beaucoup de ces fonctions return 0)).

- calculateRoutePrice() est une fonction qui renvoie le prix du déplacement (usure camion, gazoile...)
  -calculateRouteTimeSpent() est une fonction qui renvoie le temps passé sur la route en fonction du nombre de jours que va durer le chantier...
- Il y a 3 fonctions calculateTotal<Price/TimeSpentOnSite/WorkShop> qui appellent les fonctions précédemments citées et return leur total.

  > /!\ Il y a besoin du temps total passé sur le site et dans l'atelier pour connaïtre le prix total du devis.

- calculate<Excess/Total>ResellingPaybackPerYear() est une fonction renvoyant le gain annuel estimé apporté par l'installation (sur 20 ans) si on l'utilise avec un contrat de revente de surplus/vente totale.

- calculate<Excess/Total>ResellingRentabilityPaybackPeriod() est une fonction qui return un objet {years, months} de la rentabilité de l'installation (au bout de combien de temps les gains cumulés équivalent à l'investissement) si on l'utilise avec un contrat de revente de surplus/vente totale.

- calculateStateSubsidiesTotalReselling() est une fonction calculant le montant approximatif des primes accordés par l'état pour cette installation.
