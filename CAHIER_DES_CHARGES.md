# Application mobile de gestion de tâches

## Objectif du projet

Réaliser en binôme une application mobile Expo/React Native permettant à un utilisateur de créer un compte, de se connecter et de gérer ses listes de tâches.

Les données doivent être persistées avec l'API GraphQL fournie à l'adresse `http://graphql.unicaen.fr:4000` ou avec sa version Docker.

## État actuel du code

Le projet contient déjà :

- une application Expo avec une navigation par onglets (`Home`, `Todos`, `About`) ;
- une liste de trois tâches enregistrées uniquement en mémoire ;
- l'affichage du nombre de tâches terminées sur le nombre total ;
- la possibilité de marquer une tâche comme terminée ou non terminée ;
- la suppression locale d'une tâche ;
- un bouton permettant de marquer toutes les tâches comme terminées ;
- un reducer React pour gérer ces actions localement.

À ce stade, les modifications sont perdues au redémarrage de l'application. Aucune communication avec l'API GraphQL ni aucun système d'authentification ne sont présents.

## Fonctionnalités obligatoires à réaliser

### 1. Authentification

- Créer un écran d'inscription (`signUp`).
- Créer un écran de connexion.
- Valider les champs des formulaires et afficher des messages compréhensibles.
- Conserver la session ou le jeton d'authentification de manière sécurisée.
- Protéger les écrans de gestion des tâches lorsqu'aucun utilisateur n'est connecté.
- Permettre à l'utilisateur de se déconnecter.

### 2. Connexion à l'API GraphQL

- Configurer un client GraphQL pour l'API distante ou Docker.
- Remplacer les données statiques de `model/todos.js` par les données de l'utilisateur connecté.
- Ajouter le jeton d'authentification aux requêtes qui le nécessitent.
- Implémenter les requêtes et mutations nécessaires aux comptes, listes et tâches.
- Gérer les états de chargement, les erreurs réseau, les erreurs GraphQL et les réponses vides.
- Prévoir une configuration claire de l'URL de l'API selon l'environnement.

### 3. Gestion des listes

L'utilisateur connecté doit pouvoir :

- afficher toutes ses listes ;
- ajouter une liste ;
- modifier le nom d'une liste ;
- supprimer une liste et ses tâches après confirmation ;
- ouvrir une liste pour afficher ses tâches.

### 4. Gestion des tâches

Dans chaque liste, l'utilisateur doit pouvoir :

- afficher les tâches ;
- ajouter une tâche ;
- modifier une tâche ;
- supprimer une tâche après confirmation ;
- marquer une tâche comme réalisée ou non réalisée ;
- éventuellement marquer toutes les tâches comme réalisées.

### 5. Affichage et interactions

- Afficher le compteur `tâches réalisées / tâches totales`.
- Ajouter un filtre pour afficher toutes les tâches, uniquement celles réalisées ou uniquement celles restant à faire.
- Ajouter une barre de progression représentant la proportion de tâches réalisées.
- Prévoir un état vide lorsqu'une liste ne contient aucune tâche.
- Donner un retour visuel après chaque action importante.

## Fonctionnalités valorisées par le barème

### Administration du compte

- Ajouter une zone de profil.
- Permettre le changement du mot de passe.
- Permettre la suppression de toutes les listes et de leurs tâches.
- Permettre la suppression définitive du compte avec une confirmation explicite.

### Tableau de bord

Créer un écran de statistiques affichant, par exemple :

- le nombre total de listes ;
- le nombre total de tâches ;
- le nombre et le pourcentage de tâches réalisées ;
- le nombre de tâches restantes ;
- la progression par liste.

### Apparence

- Ajouter un thème clair et un thème sombre.
- Permettre à l'utilisateur de choisir son thème ou de suivre celui du système.
- Conserver ce choix entre deux lancements.
- Soigner la cohérence des couleurs, espacements, boutons, formulaires et états interactifs.

### Fonctionnalités supplémentaires possibles

Pour aller au-delà des travaux pratiques et améliorer la note :

- ajouter une date d'échéance et un niveau de priorité ;
- permettre la recherche et le tri des tâches ;
- ajouter des catégories ou étiquettes ;
- permettre de réordonner les tâches ;
- ajouter des rappels ou notifications ;
- proposer un mode hors connexion avec synchronisation ultérieure.

Certaines de ces fonctionnalités peuvent nécessiter une modification du schéma ou des resolvers de l'API GraphQL.

## Qualité attendue

- Interface pensée en priorité pour mobile et utilisable sur Android et iOS.
- Navigation claire entre authentification, listes, tâches, tableau de bord et profil.
- Composants réutilisables et code séparé par responsabilité.
- Messages d'erreur utiles sans afficher de détails techniques à l'utilisateur.
- Confirmations avant les suppressions importantes.
- Indicateurs de chargement et blocage des doubles validations.
- Accessibilité minimale : libellés, contrastes, zones tactiles suffisantes et prise en charge du clavier.
- Correction du texte mal encodé `Ã€ propos` dans l'écran About.

## Ordre de réalisation conseillé

1. Définir les écrans et mettre en place la navigation attendue avec Expo Router.
2. Configurer le client GraphQL et tester une première requête.
3. Réaliser l'inscription, la connexion, la persistance de session et la déconnexion.
4. Réaliser le CRUD des listes.
5. Réaliser le CRUD des tâches et leur changement d'état.
6. Ajouter les filtres, le compteur et la barre de progression.
7. Ajouter le profil, le changement de mot de passe et les suppressions administratives.
8. Ajouter le tableau de bord et les statistiques.
9. Ajouter les thèmes clair et sombre.
10. Finaliser le design, les erreurs, les états vides et l'accessibilité.
11. Tester les parcours complets sur Android, iOS et, si demandé, sur le Web.
12. Exécuter le lint et la vérification TypeScript avant la livraison.

## Définition de fin de projet

Le projet peut être considéré comme terminé lorsqu'un nouvel utilisateur peut s'inscrire, se connecter, créer plusieurs listes, gérer leurs tâches, suivre leur progression, filtrer l'affichage, consulter ses statistiques, modifier son profil et supprimer ses données, avec une gestion correcte des chargements et erreurs de l'API.
