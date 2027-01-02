# TIME LUX

<p align="center">
  <strong>TIME LUX — Atelier de Haute Horlogerie</strong><br>
  Une expérience éditoriale consacrée à l'horlogerie de prestige.
</p>

<p align="center">
  <a href="https://tizraouichakib93-bit.github.io/TIME-LUX/">Site public</a> ·
  <a href="https://github.com/tizraouichakib93-bit/TIME-LUX/actions">CI / GitHub Actions</a> ·
  <a href="SECURITY.md">Politique de sécurité</a>
</p>

## Présentation

TIME LUX est une vitrine horlogère statique conçue autour d'une expérience premium : catalogue de montres, fiches techniques, recherche et filtres, comparaison, favoris, panier local, assistant de recommandation et interface bilingue français / anglais.

Le dépôt contient la version du site publiée depuis la branche `main`. Le projet est un frontend statique ; les fonctionnalités de commande dépendent d'une configuration Supabase distincte et ne sont pas activées par la seule publication GitHub Pages.

## Expérience et fonctionnalités

- **Collection horlogère** : catalogue centralisé de 60 références et 16 maisons.
- **Recherche et découverte** : navigation, filtres et exploration des fiches.
- **Fiches détaillées** : références, caractéristiques, descriptions et liens vers les fabricants.
- **Studio** : présentation éditoriale et galerie multi-vues lorsqu'assets requis sont présents.
- **Conseiller** : recommandations locales déterministes, sans appel à un service d'IA externe.
- **Bilingue** : français et anglais via le dictionnaire de traduction.
- **Favoris, comparaison et panier** : interactions conservées côté navigateur.
- **Responsive** : mise en page adaptée aux écrans mobiles et ordinateurs.

> Les prix et disponibilités affichés doivent être considérés selon les mentions propres à chaque fiche. Une référence indiquée comme estimation ou non commandable ne constitue pas une offre de vente.

## Stack technique

| Couche | Technologie |
|---|---|
| Interface | HTML5, CSS3 |
| Application | JavaScript natif, sans framework de build |
| Catalogue | Données JavaScript centralisées |
| Backend optionnel | Supabase / PostgreSQL |
| Protection anti-robot | Cloudflare Turnstile (si configuré) |
| Hébergement actuel | GitHub Pages |
| Automatisation | GitHub Actions, CodeQL, Dependabot |

Aucune compilation frontend n'est nécessaire.

## Arborescence

```text
TIME-LUX/
├── index.html                 # Entrée du site
├── styles.css                 # Design system et responsive UI
├── app.js                     # Application et interactions
├── app-v3.js                  # Version éditoriale précédente conservée
├── i18n.js                    # Dictionnaire FR / EN
├── ai-advisor.js              # Moteur local de recommandation
├── supabase-config.js         # Configuration publique du client
├── data/
│   └── watches.js             # Catalogue : 60 références / 16 maisons
├── book/
│   └── TIMELUXE-BOOK.md       # Documentation éditoriale
├── scripts/
│   ├── audit-catalogue.mjs    # Audit des données catalogue
│   └── check-security-headers.mjs
├── supabase/
│   ├── config.toml
│   ├── functions/create-order/index.ts
│   └── migrations/            # Migrations SQL versionnées
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── codeql.yml
│       └── quality.yml
├── _headers                   # Modèle d'en-têtes pour hôte compatible
├── .nojekyll
├── SECURITY.md
├── SECURITY-REVIEW.md
└── PAYMENTS_SETUP.md
```

Les visuels existants sont conservés séparément. Certains éléments du nouveau design font référence à des chemins locaux sous `assets/` ; si les fichiers correspondants ne sont pas présents dans la version publiée, les emplacements concernés peuvent rester sans image. Aucun visuel n'est inclus ou remplacé par cette mise à jour documentaire.

## Lancer en local

Prérequis : Python 3 ou un serveur HTTP statique équivalent.

```bash
git clone https://github.com/tizraouichakib93-bit/TIME-LUX.git
cd TIME-LUX
python -m http.server 8000
```

Ouvrir ensuite [http://localhost:8000](http://localhost:8000).

Éviter d'ouvrir directement `index.html` en `file://` : certains comportements du navigateur et le chargement des ressources sont conçus pour fonctionner via HTTP.

## Configuration Supabase

Le fichier `supabase-config.js` contient l'URL du projet et les champs publics du navigateur. Dans l'état actuel du dépôt, `anonKey` et `turnstileSiteKey` sont vides : les demandes de commande ne peuvent donc pas être considérées comme opérationnelles.

Avant activation :

1. Renseigner uniquement la clé Supabase **anon / publishable** destinée au navigateur.
2. Renseigner la clé publique du site Cloudflare Turnstile.
3. Examiner puis appliquer les migrations SQL de `supabase/migrations/` dans l'ordre chronologique, sur le bon projet Supabase et après sauvegarde.
4. Déployer la fonction Edge `create-order`.
5. Configurer côté serveur les secrets requis : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `ALLOWED_ORIGIN` et `ALLOWED_HOSTNAME`.
6. Vérifier les politiques RLS, les droits RPC, le contrôle d'origine, Turnstile et la limitation de débit.
7. Effectuer des tests positifs et négatifs avant d'accepter de vraies demandes.

**Ne jamais placer une clé `service_role`, une clé secrète, un mot de passe ou un secret de paiement dans un fichier frontend, dans Git ou dans un message public.** Les migrations du dépôt ne sont pas appliquées automatiquement à la base de données.

## Paiements

Visa et PayPal ne sont pas activés par la publication du site. Le formulaire de demande et le panier ne prouvent pas qu'un paiement réel est traité. Toute intégration de paiement doit passer par un prestataire marchand et un flux serveur sécurisé, avec vérification des webhooks signés. Ne jamais collecter ou stocker les numéros de carte ou CVV dans cette application statique.

## Qualité, sécurité et déploiement

Les workflows GitHub Actions valident la syntaxe, le catalogue, la fonction Edge et les invariants de sécurité. CodeQL analyse le JavaScript ; Dependabot surveille les dépendances configurées.

Commandes locales utiles :

```bash
node --check app.js
node --check i18n.js
node --check ai-advisor.js
node --check data/watches.js
node scripts/audit-catalogue.mjs
node scripts/check-security-headers.mjs
```

Le workflow vert confirme uniquement les contrôles automatisés présents. Il ne certifie ni le contenu des données externes, ni les droits d'utilisation des images, ni la configuration de Supabase, ni l'activation des paiements.

### Limite des en-têtes HTTP

`_headers` décrit une politique prévue pour un hébergeur compatible. **GitHub Pages ne traite pas ce fichier** : sa présence dans le dépôt ne signifie pas que les en-têtes sont envoyés par le serveur. Pour les activer, utiliser un hébergeur ou proxy qui prend en charge cette configuration et vérifier la réponse HTTPS réelle.

## Catalogue et propriété intellectuelle

Les noms de marques, modèles, références, prix, caractéristiques et images doivent être vérifiés auprès de sources fiables et des fabricants avant tout usage commercial. TIME LUX ne prétend pas être revendeur agréé ni affilié aux maisons mentionnées. Les marques et contenus restent la propriété de leurs titulaires. Vérifier les droits d'utilisation avant de publier ou commercialiser des photographies.

## Contribution

- Travailler sur une branche dédiée.
- Garder les changements ciblés et documentés.
- Ne jamais committer de secrets ou de données clients.
- Exécuter les contrôles locaux et vérifier GitHub Actions.
- Ne pas déclarer une fonctionnalité active tant que son service externe n'a pas été configuré et testé.

## Licence

Aucune licence open-source n'est accordée implicitement par la présence de ce dépôt. Demander l'autorisation du propriétaire avant toute réutilisation du code, du design ou des contenus.

---

© TIME LUX · 2026–2027
