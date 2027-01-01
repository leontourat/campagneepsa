# Ensemble pour San Andreas — EPSA

Site GTA RP : Cloudflare Workers + Assets + D1. Aucun framework ni dépendance npm.

## Installation GitHub et Cloudflare
1. Crée un dépôt GitHub et ajoute le contenu de cette archive à sa racine (wrangler.jsonc, schema.sql, public/, src/).
2. Dans Cloudflare > Workers & Pages, crée une base D1 nommée `epsa`. Copie son ID et remplace `REMPLACER_PAR_ID_D1` dans wrangler.jsonc.
3. Dans la console de la base D1, exécute le contenu de schema.sql.
4. Crée un Worker depuis GitHub (Workers Builds), sélectionne le dépôt et déploie avec la commande `npx wrangler deploy` (aucune commande de build nécessaire). Si le Worker existe déjà, adapte son nom dans wrangler.jsonc.
5. Dans les paramètres du Worker > Variables et secrets, ajoute un secret `ADMIN_PASSWORD` avec un mot de passe long et unique. Redéploie si nécessaire. Vérifie que le binding D1 `DB` pointe sur la bonne base.
6. Ouvre l'URL workers.dev du Worker. L'administration est accessible à `/admin.html`.

Alternative en local : `npx wrangler login`, puis `npx wrangler d1 execute epsa --remote --file=schema.sql`, `npx wrangler secret put ADMIN_PASSWORD`, `npx wrangler deploy` (après avoir renseigné l'ID D1).

## Utilisation
Dans l'administration, connecte-toi puis publie dans une catégorie. Les publications apparaissent automatiquement dans la section correspondante. Tu peux les supprimer, consulter les demandes d'adhésion, les accepter, les refuser ou les supprimer. Pour corriger une publication, supprime-la puis republie-la.

Les champs d'adhésion sont destinés aux informations RP. Le mot de passe reste en mémoire dans la page d'administration et est envoyé au Worker via HTTPS. Ne le mets jamais dans GitHub. Pour une ouverture publique, ajoute une protection anti-spam (par exemple Turnstile et limitation de débit), une politique de confidentialité et une protection d'accès administrateur adaptée. Aucun contenu de programme ou de candidat n'est prérempli.
