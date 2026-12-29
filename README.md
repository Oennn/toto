# TaskFlow

Application mobile Expo/React Native de gestion de listes et tâches, connectée à une API GraphQL.

## Démarrage

```bash
npm install
npx expo start
```

L’URL par défaut est `http://graphql.unicaen.fr:4000`. Pour Docker ou un serveur local, copiez `.env.example` vers `.env` et adaptez `EXPO_PUBLIC_GRAPHQL_URL`. Sur un téléphone physique, utilisez l’adresse IP locale de la machine, pas `localhost`.

## Fonctionnalités

- inscription, connexion, session sécurisée et déconnexion ;
- création, modification et suppression des listes et tâches ;
- filtres, compteur, progression et action « tout terminer » ;
- tableau de bord avec statistiques ;
- thèmes clair, sombre ou système ;
- profil, changement de mot de passe, suppression des listes et du compte ;
- gestion des chargements, erreurs, états vides et confirmations.

## API

Toutes les opérations GraphQL sont centralisées dans `src/services/api.ts`. Les mutations d’administration (`changePassword` et `deleteUser`) doivent exister dans le schéma serveur pour que les fonctions correspondantes soient disponibles.

## Vérifications

```bash
npm run lint
npm run typecheck
npx expo-doctor
```
