# TIME LUX

**Le temps a du style.** TIME LUX est une vitrine de haute horlogerie traditionnelle, avec une interface française/anglaise, un catalogue de 60 références et des prix affichés en euros.

- **Production Wasmer :** https://time-lux.wasmer.app/
- **Aperçu GitHub Pages :** https://tizraouichakib93-bit.github.io/TIME-LUX/
- **Dépôt :** https://github.com/tizraouichakib93-bit/TIME-LUX
- **Branche de publication :** `main`

## Fonctionnalités

- Catalogue de 60 montres réparties entre 16 maisons.
- Recherche, filtres, favoris et comparateur.
- Fiches produit et liens vers les sources des manufactures.
- Atelier visuel à dix angles pour le concept TIME LUX.
- Conseiller horloger local bilingue (français/anglais).
- Panier séparant les références à prix validé des demandes de devis.
- Authentification Supabase (création de compte, connexion et déconnexion) avec session limitée à l’onglet.
- Console Admin de commandes protégée par un rôle attribué en base, avec lecture des commandes et mise à jour contrôlée de leur statut.
- Intégration Supabase/Turnstile pour les demandes de commande, sous réserve de configuration des clés, secrets et migrations.

## Architecture actuelle

Les sources restent modulaires dans `core`, `data`, `i18n` et `features`. Le build assemble les scripts classiques dans un seul bundle minifié (`app.min.js`) afin de conserver leur portée globale historique tout en réduisant les requêtes du navigateur. Le catalogue est séparé par maison et les dictionnaires par langue.

| Fichier | Responsabilité |
|---|---|
| `index.html` | Structure, métadonnées et chargement des scripts |
| `styles.css` | Présentation responsive |
| `app.js` | Bootstrap, état de page et initialisation |
| `core/persistence.js` | Accès protégé au stockage local et validation des URL |
| `core/catalog-state.js` | Validation du panier, des favoris et des comparaisons |
| `features/translations.js` | Application des textes français/anglais |
| `features/hero.js` | Navigation du carrousel et effets du hero |
| `features/advisor.js` | Rendu et orchestration du conseiller |
| `features/catalogue.js` | Rendu du studio, timeline, catalogue et cartes |
| `features/product-details.js` | Atelier détaillé et modales produit |
| `features/commerce.js` | Panier, comparateur et tiroirs de commande |
| `features/events.js` | Délégation des clics, formulaires et événements clavier |
| `features/auth.js` | Authentification Supabase et console Admin |
| `data/catalog/brands/` | Références du catalogue, séparées par maison |
| `data/studio.js` | Données du studio TIME LUX |
| `i18n/` | Dictionnaires français et anglais séparés |
| `scripts/client-files.mjs` | Ordre unique des scripts navigateur |
| `scripts/build-client.mjs` | Bundle navigateur minifié |
| `scripts/build-public.mjs` | Paquet public isolé pour Wasmer |
| `scripts/optimize-studio-images.mjs` | Conversion WebP des images locales |
| `ai-advisor.js` | Moteur local de recommandation |
| `supabase-config.js` | URL et clés publiques uniquement |
| `supabase/functions/create-order/` | Passerelle de commande côté serveur |
| `supabase/migrations/` | Schéma, authentification et règles d’accès SQL |
| `tests/` | Tests automatisés Node.js |
| `scripts/` | Audits du catalogue et de la configuration de sécurité |

## Exécution locale

```bash
git clone https://github.com/tizraouichakib93-bit/TIME-LUX.git
cd TIME-LUX
npm install --no-save --no-package-lock terser@5.39.0 sharp@0.33.5
node scripts/migrate-data-modules.mjs
node scripts/optimize-studio-images.mjs --check
node scripts/build-client.mjs
node scripts/build-public.mjs
python -m http.server 8000
```

Ouvrir ensuite http://localhost:8000.

## Tests

Avec Node.js 24 :

```bash
node scripts/migrate-data-modules.mjs
node scripts/optimize-studio-images.mjs --check
node scripts/build-client.mjs
node scripts/build-public.mjs
node --test tests/*.test.mjs
node scripts/audit-catalogue.mjs
node scripts/check-security-headers.mjs
```

GitHub Actions exécute la vérification de syntaxe JavaScript, les tests, l'audit du catalogue, le contrôle de la configuration des en-têtes et `deno check` sur la fonction Edge.

## Comptes et administration

1. Configurer l’URL et la clé publique anon/publishable dans `supabase-config.js`. Ne jamais utiliser la clé `service_role` dans le navigateur.
2. Appliquer les migrations existantes dans l’ordre, puis `202701020008_auth_admin_roles.sql`.
3. Dans Supabase Auth, créer et confirmer l’adresse e-mail du futur administrateur. Les inscriptions ordinaires ne donnent jamais le rôle Admin.
4. Accorder le rôle uniquement depuis le SQL Editor Supabase, en remplaçant l’adresse par celle du compte confirmé :

```sql
insert into public.admin_users (user_id)
select id from auth.users
where lower(email) = lower('ADMIN_EMAIL_HERE');
```

5. Vérifier qu’une seule ligne a été insérée. Le rôle n’est jamais accepté depuis les métadonnées envoyées par le navigateur.
6. Activer les confirmations e-mail, configurer SMTP, appliquer une politique de mot de passe forte et activer MFA pour le compte administrateur.
7. Se connecter avec ce compte pour afficher le bouton Admin. Les tables `orders` et `order_items` restent protégées par RLS ; seul le rôle Admin peut lire les commandes et modifier leur statut.

La migration SQL n’est pas appliquée automatiquement par GitHub. L’accès Admin restera indisponible jusqu’à son application dans le projet Supabase.

## Sécurité

- Les scripts chargés par la page construisent les éléments DOM sans `innerHTML` ni `insertAdjacentHTML`.
- Le navigateur ne doit contenir que la clé publique Supabase anon/publishable. Ne jamais publier `service_role`, une clé secrète ou un mot de passe.
- Les commandes doivent rester validées côté serveur, avec RLS, contrôle Turnstile et limitation de débit.
- Lire [SECURITY.md](SECURITY.md) et [SECURITY-REVIEW.md](SECURITY-REVIEW.md) avant toute mise en production.

### En-têtes HTTP

Le manifeste `wasmer.toml` monte uniquement le dossier `public/` et `settings/`. Le serveur sert `/public` et lit `settings/config.toml`, qui configure les en-têtes HSTS, CSP, anti-MIME-sniffing, anti-clickjacking et Referrer-Policy. Le test HTTPS de production reste nécessaire pour confirmer les en-têtes réellement servis.

### Supabase et paiements

La clé publique Supabase et la clé publique Turnstile sont vides dans `supabase-config.js`. Les commandes ne peuvent pas fonctionner en production tant que les clés publiques, les secrets Edge, les migrations et les paramètres Turnstile ne sont pas configurés. Visa/PayPal ne sont pas activés ; le site ne doit pas être présenté comme traitant des paiements réels.

## Catalogue et images

Les 60 fiches utilisent actuellement des URL d'images externes. Les dix originaux JPEG du studio TIME LUX sont conservés dans `assets/studio/`; la production sert leurs versions WebP optimisées (maximum 300 Ko chacune). Une URL externe n'est pas une image locale et n'est pas une preuve de licence ou d'authenticité. Les galeries par montre restent à compléter avec des images exactes, autorisées et vérifiées. Ne pas remplacer une photo de montre par une image générique.

Les prix non confirmés doivent rester clairement identifiés comme estimations ou « sur demande ». TIME LUX ne prétend pas être revendeur agréé ni affilié aux manufactures citées.

© 2027 TIME LUX


### Browser delivery

The CI build concatenates the ordered classic-script sources into `app.min.js` without changing their shared global execution model. The Wasmer package publishes only `public/`, not repository-only SQL migrations, tests, or configuration.
