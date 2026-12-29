# TIME LUX

**Le temps a du style.** TIME LUX est une vitrine e-commerce de haute horlogerie traditionnelle, avec une interface en français et des prix affichés en euros (EUR).

- **Site :** https://tizraouichakib93-bit.github.io/TIME-LUX/
- **Dépôt :** https://github.com/tizraouichakib93-bit/TIME-LUX
- **Branche de production :** `main`
- **Devise :** EUR (€)

## Fonctionnalités

- Présentation de la maison TIME LUX et de sa sélection horlogère.
- Catalogue avec recherche et filtres.
- Fiches produit avec référence, caractéristiques et lien vers la manufacture.
- Panier local dans le navigateur.
- Enregistrement d'une demande de commande via Supabase lorsque la base est configurée.
- Mise en page responsive pour mobile et ordinateur.

Le catalogue front-end contient actuellement **25 fiches réparties entre 10 maisons**. Il ne répond pas encore à l'objectif demandé : au moins 10 maisons, 10 montres par maison (100 montres minimum) et 10 photographies différentes, exactes et stockées localement pour chaque montre (1 000 fichiers image minimum). Les galeries actuelles sont incomplètes et reposent encore sur des URL externes ; elles ne doivent pas être considérées comme conformes à cet objectif.

## Technologies

- HTML5, CSS3 et JavaScript natif
- Supabase / PostgreSQL pour les demandes de commande
- GitHub Pages pour l'hébergement statique
- GitHub Actions pour les contrôles automatiques

Aucune compilation n'est nécessaire pour le site statique.

## Structure

```text
TIME-LUX/
├── index.html
├── styles.css
├── app.js
├── supabase-config.js
├── SECURITY.md
├── SECURITY-REVIEW.md
├── supabase/
│   ├── config.toml
│   ├── functions/
│   │   └── create-order/
│   │       └── index.ts
│   └── migrations/
│       ├── 202612290001_timelux.sql
│       ├── 202612290002_verified_catalogue.sql
│       ├── 202612290003_disable_legacy_demo_products.sql
│       ├── 202612290004_security_hardening.sql
│       ├── 202612290005_server_only_order_rpc.sql
│       └── 202612290006_order_rate_limit.sql
└── .github/
    └── workflows/
        └── quality.yml
```

## Exécution locale

```bash
git clone https://github.com/tizraouichakib93-bit/TIME-LUX.git
cd TIME-LUX
python -m http.server 8000
```

Ouvrir ensuite http://localhost:8000.

## Configuration Supabase

Le fichier `supabase-config.js` contient l'URL du projet. La clé publique `anonKey` est actuellement vide : le site ne peut donc pas encore enregistrer les commandes dans Supabase.

1. Dans Supabase, ouvrir **Project Settings → API Keys**.
2. Copier l'URL du projet et la clé publique **anon/publishable**.
3. Les renseigner dans `supabase-config.js`.
4. Dans **SQL Editor**, examiner et exécuter les migrations dans l'ordre :
   - `202612290001_timelux.sql`
   - `202612290002_verified_catalogue.sql`
   - `202612290003_disable_legacy_demo_products.sql`
   - `202612290004_security_hardening.sql`
   - `202612290005_server_only_order_rpc.sql`
   - `202612290006_order_rate_limit.sql`
5. Vérifier que les tables `products`, `orders`, `order_items` et la fonction RPC `place_order` existent.

La migration 003 désactive les anciennes entrées de démonstration. Elle ne rend actifs que les produits dont le prix avait été renseigné dans la migration du catalogue vérifié. Les références dont le prix est « sur demande » ne sont pas disponibles au panier.

**Sécurité :** ne jamais publier une clé `service_role`, une clé secrète ou un mot de passe. Seule la clé publique prévue pour le navigateur peut être utilisée, avec les règles RLS et les contrôles SQL adaptés.

## Paiements : état réel

**Visa et PayPal ne sont pas activés.** Le formulaire actuel enregistre une demande de commande ; il ne prélève aucun paiement. Avant toute vente réelle, il faudra :

- connecter et tester Supabase ;
- disposer d'un compte marchand accepté par le prestataire choisi ;
- intégrer le paiement côté serveur ou via une fonction sécurisée ;
- vérifier les signatures des webhooks côté serveur ;
- recalculer les prix côté serveur et tester les paiements acceptés, refusés, annulés et remboursés.

Ne jamais collecter ni stocker les numéros de carte ou le CVV dans le site.

## En-têtes HTTP de sécurité

Le fichier `_headers` prépare les cinq en-têtes de réponse demandés : `Strict-Transport-Security`, `Content-Security-Policy` (avec `frame-ancestors 'none'`), `X-Content-Type-Options`, `X-Frame-Options` et `Referrer-Policy`. **GitHub Pages ignore ce fichier** : ces en-têtes ne seront donc pas envoyés tant que le site reste hébergé directement sur GitHub Pages. Pour les activer, il faut publier le dépôt via Cloudflare Pages (ou un autre hébergeur/proxy compatible), puis vérifier les vrais en-têtes HTTP de l'URL de production. Les balises HTML ne remplacent pas HSTS, `X-Content-Type-Options` ou `X-Frame-Options`.

## Tests et déploiement

Le workflow **TIME LUX quality checks** s'exécute lors des pushes sur `main` et des pull requests. Il vérifie la syntaxe JavaScript et quelques règles de base du dépôt. Un contrôle réussi ne signifie pas à lui seul que Supabase ou les paiements sont configurés.

Le site est publié via GitHub Pages. Vérifier l'état de Pages et des Actions dans GitHub après chaque modification avant de considérer la nouvelle version comme en ligne.

## Audit du catalogue

Le contrôle `node scripts/audit-catalogue.mjs` mesure les fiches, les maisons, les entrées de galerie, les URL uniques et les chemins d’images locaux. Il est exécuté dans GitHub Actions à titre informatif tant que les 1 000 photographies exactes et autorisées ne sont pas réunies ; il ne transforme pas un lien distant en fichier local et ne certifie pas à lui seul l’authenticité ni les droits d’utilisation.

## Catalogue, prix et images

Les fiches affichées par le site sont actuellement définies dans `app.js`. L'objectif de catalogue est de 100 montres minimum, réparties sur au moins 10 maisons, avec 10 photographies distinctes par montre, soit au moins 1 000 images locales sous `assets/watches/`. Chaque image doit correspondre réellement à la référence affichée et être utilisable légalement ; ne pas compter les PDF, doublons, images génériques ou liens distants comme photos locales. Ajouter une montre seulement après vérification de son nom exact, de sa référence et de ses caractéristiques auprès de la manufacture. Si le prix n'est pas confirmé, l'indiquer comme estimation ou « Prix sur demande » sans le présenter comme prix officiel.

Les marques, photographies et contenus restent la propriété de leurs titulaires. TIME LUX n'affirme pas être revendeur agréé et ne prétend pas être affilié aux manufactures citées. Obtenir les autorisations nécessaires avant tout usage commercial des visuels.

---

© 2026 TIME LUX


## Sécurité
Appliquer également `supabase/migrations/202612290004_security_hardening.sql` après les migrations 001–003. Cette migration durcit les droits RLS, interdit l'accès public direct aux commandes et lignes de commande, et valide strictement les demandes de commande côté base de données. Lire [SECURITY.md](SECURITY.md) avant toute mise en production : déployer la fonction Edge create-order, configurer les secrets (dont ALLOWED_HOSTNAME), renseigner la clé publique Turnstile dans supabase-config.js, puis activer les protections du tableau de bord Supabase et de GitHub. La passerelle exige Turnstile et limite à cinq demandes par adresse IP sur quinze minutes. Les migrations 005 et 006 interdisent l'exécution de la RPC par les rôles navigateur et ajoutent une limite de débit par IP ; le formulaire ne sera fonctionnel qu'après raccordement à la fonction Edge. La clé publique anon est visible par conception ; ne jamais publier de clé service_role ou secrète.
