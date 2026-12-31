# Tempo TP · Gestion de tâches

Version autonome en JavaScript à partir du [cours de François Rioult](https://github.com/rioultf/react), de Tempo et des corrections GraphQL de TaskFlow. Les requêtes de client/unicaen reprennent les fichiers du TP. Le projet utilise Expo 57 et React Navigation. Ouvrir ce dossier séparément du dépôt du binôme.

## Démarrer avec Unicaen

Sur la session Linux de la fac, ouvrir un terminal dans le dossier contenant ce fichier. Prévoir Node.js 24 et npm. Exécuter la première commande à la première installation seulement.

```sh
npm ci --no-bin-links
npm test
node node_modules/expo/bin/cli start --web --clear
```

Ouvrir le lien local donné par Expo. Vérifier la mention Unicaen. Créer un compte de test avec un identifiant de 3 caractères ou plus et un mot de passe unique de 12 caractères minimum. L’adresse du cours utilise HTTP. Ne jamais utiliser un mot de passe personnel ou universitaire. Sur Android et iOS, le jeton est conservé dans SecureStore et la session est restaurée au lancement. Sur le Web, le jeton reste en mémoire : il faut se reconnecter après rechargement.

Pour vérifier réellement l’API Unicaen depuis le réseau de la faculté, utiliser un compte de test existant. Cette vérification crée une liste unique, teste son renommage, ajoute et modifie une tâche, puis supprime la liste et ses tâches. Elle ne crée ni ne supprime de compte. Dans un terminal Linux, saisir les identifiants sans les enregistrer dans le dépôt :

```sh
read -r -p "Compte Unicaen de test : " UNICAEN_USERNAME
read -r -s -p "Mot de passe du compte de test : " UNICAEN_PASSWORD
printf '\n'
export UNICAEN_USERNAME UNICAEN_PASSWORD
npm run test:unicaen
unset UNICAEN_USERNAME UNICAEN_PASSWORD
```

Le test affiche le nom de sa liste temporaire. Si la connexion est interrompue pendant le nettoyage, supprimer manuellement cette liste dans l’application.

## Comprendre le projet en partant du bouton Ajouter

1. Dans App.js, regarder la condition sur token. Sans jeton on voit les formulaires. Après connexion, les onglets donnent accès au tableau de bord, aux listes et au profil. Une pile de navigation ouvre les tâches de la liste choisie.
2. Dans screens/TodoListsScreen.js, repérer Add. Ce composant se trouve dans components/Editor.js. useState conserve la saisie entre deux affichages. save vérifie le texte puis appelle run avec createList. Le même formulaire reçoit un listId pour créer une tâche.
3. Dans context/AuthContext.js, run attend la réponse avec await. busy désactive les boutons, catch récupère les erreurs et finally libère les commandes. Le contexte rend les données accessibles aux écrans sans les passer de parent en enfant.
4. Dans client/unicaen/actions.js, la branche createList appelle createTodoList. Ouvrir todoList.js pour voir la mutation. Le champ owner relie la liste au compte. Le jeton passe dans les en-têtes HTTP via graphql.js.
5. Après une écriture, load relit les listes puis leurs tâches. Cette solution simple fait une requête supplémentaire par liste. setData actualise les écrans. Dans TodoListsScreen, map produit une carte par liste.
6. Dans screens/TodoItemsScreen.js, comparer les tâches visibles au tableau complet. model/tasks.mjs contient les deux calculs. Avec 3 tâches dont 1 faite, le filtre Faites montre 1 ligne et la progression reste à 33 %. Sans tâche, le pourcentage vaut zéro pour éviter une division par zéro.

## Démonstration à deux

- Première personne. Créer un compte de test, ajouter une liste « Révisions », la renommer et créer trois tâches. Expliquer le trajet du titre entre le champ et GraphQL.
- Deuxième personne. Modifier et cocher une tâche, rechercher son texte, filtrer, vérifier le compteur global puis changer le thème. Expliquer la différence entre les données du serveur et le filtre local.
- Ensemble. Se reconnecter pour vérifier la persistance, tester une erreur de connexion, supprimer uniquement les données créées pour la démonstration. Chacun doit pouvoir expliquer les deux parties.

## Limites et diagnostic

Sur Unicaen le thème est conservé localement sur l’appareil, mais le serveur ne le synchronise pas entre appareils. La gestion du mot de passe et la suppression du compte nécessitent le serveur Docker. La suppression des tâches puis de leur liste se fait en plusieurs appels. Une interruption peut laisser une suppression partielle. Utiliser la flèche d’actualisation avant de réessayer. Pour une erreur 400, relever le nom de l’opération et le détail affiché, sans transmettre le jeton. L’accès au réseau universitaire peut être nécessaire.

`npm test` simule les réponses et ne valide pas les droits de l’API distante. `npm run test:unicaen` effectue le parcours réel décrit plus haut et nécessite un compte de test ainsi que l’accès au réseau de la faculté. Les deux exports web ont été compilés. Vérifier les fonctionnalités sur le serveur choisi avant de compléter le rapport.

## Option Docker pour la gestion complète du compte

Le dossier api contient le serveur adapté, avec Neo4j. Il permet aussi de changer son mot de passe, de conserver le thème et de supprimer son compte. Les utilisateurs de ce serveur sont séparés de ceux de la fac. Sur un ordinateur avec Docker Compose v2 en marche et le port 4000 libre, arrêter Expo, puis lancer depuis ce dossier sous Linux ou macOS après installation des dépendances.

```sh
npm run api
docker compose -p tempo --env-file api/.env -f api/docker-compose.yml logs --tail 30 graphql
```

Attendre que le serveur soit prêt. Le test suivant crée et supprime son propre compte local. Lancer ensuite le client et vérifier la mention Docker.

```sh
npm run test:api
EXPO_PUBLIC_MODE=docker node node_modules/expo/bin/cli start --web --clear
```

Le client Docker utilise client/graphql.mjs. Le serveur renvoie directement les listes après modification. Le schéma est dans api/schema.graphql. Pour arrêter le serveur sans supprimer les données, exécuter la commande suivante.

```sh
docker compose -p tempo --env-file api/.env -f api/docker-compose.yml stop
```

## Remise

Compléter les identités et actualiser les résultats des essais dans le rapport Word séparé. Faire un seul dépôt par binôme. Si vous recréez le ZIP, exclure node_modules, .expo, les exports et tous les fichiers .env, notamment api/.env créé par Docker.
