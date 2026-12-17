# Pyrogest — frontend Pyro-Fêtes

Interface Angular pour piloter les spectacles pyrotechniques : tableau de bord, spectacles, catalogue de produits, bibliothèque sonore, flotte logistique et connexion sécurisée.

## Démarrer

L’API Pyro-Fêtes doit être lancée et accessible sur `http://localhost:5131`. Depuis ce dossier, démarrez le frontend :

```bash
npm start
```

Ouvrez `http://localhost:4200`. L’URL de base de l’API est configurée dans `src/app/app.config.ts` (`API_BASE_URL`). Si l’API utilise un autre port, modifiez cette valeur. L’API doit autoriser l’origine Angular (`http://localhost:4200`) avec CORS.

## Fonctionnalités

- Tableau de bord alimenté par les routes des spectacles, sons, produits et camions.
- Listes recherchables pour `/api/shows/table`, `/api/sounds`, `/api/products` et `/api/trucks`.
- Création de spectacles, de sons et de camions depuis les formulaires intégrés.
- Connexion et création du premier compte via `/api/auth/login` et `/api/auth/register`, avec saisie du code TOTP facultatif.
- Jeton d’accès transmis automatiquement en `Authorization: Bearer …` et conservé dans la session du navigateur.

Les réponses de l’API sont consommées directement avec `HttpClient` dans `src/app/api/pyro-api.ts`. Cette version n’embarque pas de client OpenAPI généré ; les routes et noms de champs des DTO doivent rester alignés avec le Swagger de l’API.

## Vérification

```bash
npm run build
npm test
```
