# cooperative-sdh-app — Supabase setup

Ce commit initialise le dépôt avec :

- scripts SQL pour créer les tables et les policies RLS (sql/schema.sql et sql/rls_policies.sql)
- une fonction serverless d'exemple pour générer des décharges (functions/generate_discharge/index.js et package.json)
- un README pas-à-pas pour démarrer (README.md)

But: vous devez connecter ce repo à votre projet Supabase et exécuter les scripts SQL depuis Supabase SQL Editor, puis déployer la fonction serverless (Vercel ou Supabase Functions) en suivant le README.

Voir les fichiers SQL dans le dossier `sql/` et la fonction d'exemple dans `functions/generate_discharge/`.
