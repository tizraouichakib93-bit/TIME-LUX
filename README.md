# TIME LUX

**Le temps a du style.** TIME LUX est une vitrine de haute horlogerie traditionnelle, avec une interface française/anglaise, un catalogue de 60 références et des prix affichés en euros.

- **Site GitHub Pages :** https://tizraouichakib93-bit.github.io/TIME-LUX/
- **Dépôt :** https://github.com/tizraouichakib93-bit/TIME-LUX
- **Branche de publication :** `main`

## Fonctionnalités

- Catalogue de 60 montres réparties entre 16 maisons.
- Recherche, filtres, favoris et comparateur.
- Fiches produit et liens vers les sources des manufactures.
- Atelier visuel à dix angles pour le concept TIME LUX.
- Conseiller horloger local bilingue (français/anglais).
- Panier séparant les références à prix validé des demandes de devis.
- Authentification Supabase (création de compte, connexion et déconnexion) avec session limitée à l’onglet et messages d’erreur utilisateur contrôlés.
- Chargement différé des scripts first-party (`defer` en ordre de dépendance), des images non prioritaires (`loading=lazy`) et du script Turnstile uniquement lorsqu’un checkout vérifié est configuré.
- Console Admin de commandes protégée par un rôle attribué en base, avec lecture des commandes et mise à jour contrôlée de leur statut.
- Intégration Supabase/Turnstile pour les demandes de commande, sous réserve de configuration des clés, secrets et migrations.

## Architecture actuelle

Le site reste statique au déploiement. Les sources sont séparées en couches `core`, `data` et `features`, puis assemblées de façon déterministe dans un unique bundle navigateur (`assets/app.bundle.js`) pour limiter les requêtes. Le bundle est vérifié par CI avec `node scripts/build-bundle.mjs --check`.

| Fichier | Responsabilité |
|---|---|
| `index.html` | Structure, métadonnées et chargement du bundle unique |
| `scripts/build-bundle.mjs` | Génération déterministe du bundle depuis les modules sources |
| `assets/app.bundle.js` | Bundle first-party servi au navigateur (source générée) |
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
| `data/studio.js` | Données du studio local à dix vues |
| `data/watches-core.js` | Références catalogue 1 à 30 |
| `data/watches-extended.js` | Références catalogue 31 à 60 |
| `data/watches.js` | Composition ordonnée des deux blocs catalogue |
| `i18n/fr.js` | Dictionnaire français |
| `i18n/en.js` | Dictionnaire anglais |
| `i18n.js` | Composition des deux dictionnaires, API publique inchangée |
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
python -m http.server 8000
```

Ouvrir ensuite http://localhost:8000.

## Tests

Avec Node.js 24 :

```bash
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

Le fichier `_headers` documente la politique HSTS, CSP, anti-MIME-sniffing, anti-clickjacking et Referrer-Policy. **GitHub Pages n'applique pas le fichier `_headers`**. Les contrôles CI vérifient la configuration du fichier, pas les en-têtes réellement servis. Il faut utiliser un hébergeur ou un proxy qui applique ces règles, puis vérifier la réponse HTTPS de production.

### Supabase et paiements

La clé publique Supabase et la clé publique Turnstile sont vides dans `supabase-config.js`. Les commandes ne peuvent pas fonctionner en production tant que les clés publiques, les secrets Edge, les migrations et les paramètres Turnstile ne sont pas configurés. Visa/PayPal ne sont pas activés ; le site ne doit pas être présenté comme traitant des paiements réels.

## Catalogue et images

Les 60 fiches utilisent actuellement des URL d'images externes. Les dix images locales du studio TIME LUX sont conservées dans `assets/studio/`. Une URL externe n'est pas une image locale et n'est pas une preuve de licence ou d'authenticité. Les galeries par montre restent à compléter avec des images exactes, autorisées et vérifiées. Ne pas remplacer une photo de montre par une image générique.

Les prix non confirmés doivent rester clairement identifiés comme estimations ou « sur demande ». TIME LUX ne prétend pas être revendeur agréé ni affilié aux manufactures citées.

© 2027 TIME LUX
