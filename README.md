# TIME LUX

**Le temps a du style.** TIME LUX est une vitrine e-commerce de haute horlogerie traditionnelle, conçue avec une direction artistique sobre et premium.

- **Site en ligne :** https://tizraouichakib93-bit.github.io/TIME-LUX/
- **Dépôt :** https://github.com/tizraouichakib93-bit/TIME-LUX
- **Langue de l’interface :** français
- **Devise d’affichage :** euro (EUR)

## Présentation

Le site présente une sélection de montres mécaniques, automatiques et à quartz issues de grandes manufactures. Il ne propose pas de montres connectées.

Fonctionnalités présentes dans l’interface :
- page d’accueil et présentation de la maison TIME LUX ;
- catalogue avec filtres par catégorie et recherche ;
- fiches détaillées : marque, modèle, référence, caractéristiques et lien vers la manufacture ;
- panier côté navigateur ;
- formulaire de commande prévu pour être relié à Supabase.

> **État du projet :** le catalogue actuellement intégré au front-end contient six références documentées. Les informations de prix, de disponibilité, les visuels et l’authenticité commerciale doivent être reconfirmés auprès des vendeurs/manufactures avant toute vente. Une fiche affichant « Prix sur demande » ne constitue pas une offre de vente.

## Technologies

- HTML5
- CSS3 (mise en page responsive)
- JavaScript vanilla
- Supabase / PostgreSQL (intégration prévue pour les commandes)
- GitHub Pages (hébergement statique)

Aucun framework JavaScript ni étape de compilation n’est nécessaire pour la version statique actuelle.

## Structure du dépôt

```text
TIME-LUX/
├── index.html
├── styles.css
├── app.js
├── supabase-config.js
└── supabase/
    └── migrations/
        ├── 202612290001_timelux.sql
        └── 202612290002_verified_catalogue.sql
```

## Lancer le site en local

1. Clonez le dépôt :
   ```bash
   git clone https://github.com/tizraouichakib93-bit/TIME-LUX.git
   cd TIME-LUX
   ```
2. Lancez un serveur HTTP local depuis le dossier :
   ```bash
   python -m http.server 8000
   ```
3. Ouvrez http://localhost:8000 dans votre navigateur.

Vous pouvez aussi utiliser l’extension Live Server de Visual Studio Code. L’ouverture directe de `index.html` peut limiter certaines fonctionnalités du navigateur.

## Configuration Supabase

Le fichier `supabase-config.js` contient l’URL du projet Supabase et une clé publique à renseigner. Le projet ne sera connecté depuis le navigateur que lorsque les deux valeurs seront correctement configurées.

1. Ouvrez votre projet dans Supabase.
2. Dans **Project Settings → API Keys**, copiez l’URL du projet et la clé **anon/publicable**.
3. Renseignez ces valeurs dans `supabase-config.js` :
   ```js
   window.TIME_LUX_DB = {
     url: "https://VOTRE-PROJET.supabase.co",
     anonKey: "VOTRE_CLE_PUBLIQUE"
   };
   ```
4. Dans **SQL Editor**, examinez puis exécutez les migrations du dossier `supabase/migrations/`, dans l’ordre chronologique.
5. Vérifiez dans Supabase que les tables et la fonction RPC attendues ont bien été créées.

**Sécurité :** ne placez jamais une clé `service_role`, une clé secrète ou un mot de passe dans le code front-end ou dans Git. La clé publique doit être utilisée avec des politiques RLS correctement configurées. Vérifiez les migrations et les règles d’accès avant d’accepter des commandes réelles.

## Paiements et commandes

Le parcours de commande affiché sur le site ne signifie pas que l’encaissement est opérationnel. **Visa et PayPal ne sont pas activés par ce dépôt seul.** Avant d’accepter des paiements, il faut notamment :

- connecter et tester la base Supabase ;
- configurer un prestataire de paiement et un compte marchand vérifié ;
- créer le traitement de paiement côté serveur (ou via une fonction sécurisée), avec vérification des webhooks ;
- ne jamais faire confiance à un total ou à un prix envoyé uniquement par le navigateur ;
- tester les scénarios de paiement accepté, refusé, annulé et remboursé.

Ne demandez et ne stockez jamais les numéros de carte bancaire ou le CVV dans les formulaires du site.

## Déploiement

Le dépôt est destiné à être publié avec **GitHub Pages** depuis la branche `main`. Après un changement, vérifiez l’exécution du workflow GitHub Actions et l’état du déploiement Pages. Le navigateur peut conserver d’anciens fichiers en cache ; actualisez la page ou utilisez un rechargement forcé si nécessaire.

## Catalogue et sources

Les fiches produits sont actuellement définies dans `app.js`. Pour ajouter une référence, renseignez uniquement des données vérifiables : marque, nom exact, référence, catégorie, caractéristiques, prix (ou `null` si non confirmé), image pertinente et URL officielle de la manufacture. Ne remplacez pas une image manquante par une photo générique présentée comme le modèle exact.

## Licence et marques

Les marques, noms de modèles, photographies et contenus des manufactures appartiennent à leurs titulaires respectifs. Leur présence dans ce projet sert à identifier les références horlogères présentées. Elle ne signifie pas que TIME LUX est un revendeur agréé, ni que les marques sponsorisent ou approuvent le site. Vérifiez les autorisations nécessaires avant tout usage commercial des visuels et contenus.

---

© 2026 TIME LUX.