# TIME LUX

**Le temps a du style.** TIME LUX est une vitrine horlogère statique, en français et avec des prix affichés en euros.

## Production
- Site : https://tizraouichakib93-bit.github.io/TIME-LUX/
- Dépôt : https://github.com/tizraouichakib93-bit/TIME-LUX
- Branche de publication : `main`

## Fonctionnalités
- Catalogue de montres avec recherche et filtres.
- Présentation des maisons et fiches produits.
- Interface responsive.
- Panier local dans le navigateur.
- Intégration préparée pour les demandes de commande via Supabase.

## Structure principale
- `index.html` — page d'entrée.
- `styles.css` — styles.
- `app.js` — logique de l'application.
- `app-v3.js` — ancienne/alternative version conservée.
- `i18n.js` — traductions.
- `ai-advisor.js` — assistant catalogue.
- `data/watches.js` — données du catalogue.
- `supabase-config.js` — configuration publique Supabase.
- `supabase/` — fonction Edge et migrations SQL.
- `scripts/` — contrôles du catalogue et des en-têtes.
- `book/` — documentation du projet.
- `SECURITY.md`, `SECURITY-REVIEW.md` — notes de sécurité.
- `PAYMENTS_SETUP.md` — préparation des paiements.

## Exécution locale
Avec Python :
```bash
python -m http.server 8000
```
Puis ouvrir http://localhost:8000.

## Configuration et sécurité
La configuration Supabase et les clés publiques doivent être vérifiées avant d'activer les demandes de commande. Ne jamais placer une clé `service_role`, un secret ou un mot de passe dans le code client. Les paiements Visa/PayPal ne sont pas activés par la simple publication du site.

Les migrations SQL présentes dans le dépôt ne sont pas automatiquement appliquées à la base Supabase. Les examiner et les déployer séparément, dans l'ordre, après sauvegarde et vérification. Déployer également la fonction Edge et configurer ses secrets côté Supabase.

## Images
Les images n'ont pas été remplacées dans cette mise à jour, conformément à la demande. Si les chemins d'images référencés par le nouveau site ne correspondent pas aux fichiers déjà présents dans `assets/`, certaines images peuvent ne pas s'afficher.

## Déploiement
GitHub Pages publie le contenu de `main`. Vérifier l'état de GitHub Actions et de Pages après chaque changement. Le fichier `_headers` n'est pas appliqué par GitHub Pages ; il faut un hébergeur ou proxy compatible pour envoyer ces en-têtes HTTP.

© TIME LUX
