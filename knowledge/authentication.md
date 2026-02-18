<!-- cspell:disable -->

# Guide sur l'authentification dans le projet

La librairie que l'on utilise pour gérer l'authentification est [Auth.js](https://authjs.dev/).
Nous utilisons la version 5 de la librarie, nommée précédemment **next auth**.

> [!WARNING]
> Il y a eu beaucoup de changements entre les versions 4 et 5, et ce qui était valable en V4 ne l'est plus forcément en V5. J'avais pas mal galéré à cause de ça puisqu'au moment où je me suis mis sur l'authentification, la V5 était toute fraiche et tous les tutos étaient sur la V4.

## Les providers

La librairie est avant tout pensée pour gérer l'**OAuth**, c'est à dire permettre aux utilisateurs de se connecter avec leur compte d'un autre site (google, apple..) sur le notre.
Pour cela, dans `/auth.config.ts`, on déclare une série de providers dans un tableau, lui-même contenu dans un objet que l'on exporte comme une NextAuthConfig, qui sera utilisée dans `/auth.ts` pour créer l'instance de Next-Auth qui fournit toutes les fonctionnalités d'authentification de l'application.

Ainsi, pour rajouter un provider, il faut explorer la documentation de Auth.js et regarder s'il est déjà enregistré dessus (j'espère que ça sera le cas pour Enedis). Il faudra l'ajouter dans ce tableau avec sa configuration.

Chaque personne identifiée par **OAuth** est connectée à _Devisun_, il faudra donc gérer leur session, tout comme celles de nos utilisateurs qui se connectent grâce au `CredentialsProvider`.

## Les api-routes

Puisque nous utilisons le App Router de nextJs, il est possible de déclarer des routes d'API (endpoints) directement dans un dossier `api` dans le dossier `app`. Next-auth utilise des routes d'api pour gérer les sessions, c'est pourquoi j'ai créé un dossier `[...nextAuth]` (syntaxe NextJs pour un catch All) à l'intérieur de `app/auth`. Autrement dit, toutes les requêtes commençant par /api/auth/ seront traitées par NextAuth.

## Le middleware

Pour l'instant, Next-Auth est capable de créer une session et stocker un cookie dans le navigateur, il fournit aussi différentes fonctions (comme auth()) qui permettent d'interragir avec la session.

> [!IMPORTANT]
> Cependant, NextAuth ne protège pas du tout les routes !

C'est pourquoi j'ai créé à la racine du projet un fichier `middleware.ts` (nom spécial interprété par NextJs) qui intercepte toutes les requêtes qui sont envoyées à l'application.

Ce middleware peut éventuellement return NextReponse.next(), ce qui signifie qu'il laisse la requête passer et être traitée. Il peut au contraire faire des redirections ou renvoyer des erreurs.
La logique de ce middleware ne devrait pas être changée souvent, il puise sa configuration dans un fichier séparé `/routes.ts` qui déclare tous les types de routes. Par défaut, toute route est protégée par une authentification simple (peu importe le rôle de l'utilisateur).
La logique est telle que les pages admin doivent avoir une route qui commence par `/admin`, et celles des superUser par `/superUser`. Cependant, ce sont des tableaux de prefixes, donc tu peux ajouter les tiens à ta guise.

Actuellement, j'utilise ce middleware uniquement pour protéger les routes correspondant à des pages dans l'application. Les procédures trpc, elles, sont protégées différemment (prochaine section) donc le middleware les laisse passer par défaut.

## Les procédures trpc

J'ai créé 5 types de procédures différentes :

- publicProcedure
- userProcedure
- superUserProcedure
- adminProcedure
- authProcedure

L'idée est que chacune est protégée par un middleware trpc différent.
Pour les 4 premières, le middleware vérifie si le rôle de l'utilisateur est supérieur ou égal en privilèges à celui demandé par la procédure.
Pour la dernière, le middleware vérifie que l'utilisateur est déconnecté.

## Plus de détails sur la génération de la session et des JWT

Dans `auth.ts` tu trouveras l'initialisation de NextAuth, avec un paramètre callBacks qui est un array de fonctions au comportement bien défini. NextAuth possède des fonctions par défaut qu'il utilise si aucune nouvelle version n'est définie ici.
L'idée est que nextAuth appelle ces fonctions lors de son fonctionnement, donc si tu modifies le comportement de ses fonctions, NextAuth fonctionnera différement.
En l'occurence, j'ai pour le moment seulement touché aux fonctions JWT et session, afin de rajouter des informations comme le rôle dans la session (et donc par conséquent dans le JWT puisqu'il sert de base à la construction de la session). Pour rappel, quand un utilisateur envoie une requête, le JWT est envoyé avec, décodé par NextAuth qui remplit la session pour cet appel.

Tu peux ajouter d'autres callbacks ici, notamment lorsque l'on changera la date d'expiration du JWT et voudra faire un système de renouvellement automatique de celui-ci.
L'idéal pour la gestion du jwt serait d'avoir une expiration de 5 minutes et un renouvellement automatique à chaque requête.
