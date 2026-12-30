# ESST Restaurant

Site web de commande pour la cantine du campus ESST. Les étudiants peuvent parcourir le menu, ajouter des plats au panier et préparer une commande à retirer. Le projet comprend aussi une interface d'administration pour gérer les catégories, les plats et leurs photos lorsque Supabase est configuré.

## Fonctionnalités

- Menu organisé par catégories.
- Recherche et navigation parmi les plats.
- Panier avec quantités et calcul du total.
- Interface responsive pour ordinateur et mobile.
- Connexion et gestion de session via Supabase Auth (après configuration).
- Espace administrateur pour créer/supprimer des catégories et gérer les plats et leurs photos.
- PostgreSQL pour les données du menu et Supabase Storage pour les photos.

> **Important :** les prix et les plats présents dans le code sont des exemples. Le site est hébergé comme une application statique ; Supabase fournit les services d'authentification, de base de données et de stockage. Les fonctionnalités connectées ne seront opérationnelles qu'après avoir suivi le guide de configuration.

## Technologies

- HTML5
- CSS3
- JavaScript natif
- Supabase (Auth, PostgreSQL et Storage)
- GitHub Pages (hébergement statique)

Aucun gestionnaire de paquets ni étape de compilation n'est nécessaire pour le site.

## Structure du projet

```text
esst-restaurant/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── config.js
│   └── script.js
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       └── 002_menu_storage.sql
├── SUPABASE_SETUP.md
└── README.md
```

- `index.html` contient la structure de la page.
- `css/style.css` contient les styles et les règles responsive.
- `js/config.js` contient les paramètres publics de connexion Supabase.
- `js/script.js` contient le menu, le panier et les interactions de l'application.
- `supabase/migrations/` contient les migrations SQL de la base de données et du stockage.

## Lancer le site en local

Depuis la racine du dépôt, démarrez un serveur HTTP local :

```bash
python3 -m http.server 8000
```

Puis ouvrez [http://localhost:8000](http://localhost:8000).

Vous pouvez aussi utiliser l'extension Live Server de Visual Studio Code. Ouvrir directement le fichier HTML peut limiter certaines fonctionnalités du navigateur ; un serveur local est recommandé.

## Configurer Supabase

1. Créez un projet Supabase.
2. Ouvrez `js/config.js` et remplacez les deux valeurs de démonstration par l'URL du projet et sa clé **publishable** (ou l'ancienne clé **anon**).
3. Exécutez les migrations SQL dans l'ordre dans l'éditeur SQL Supabase :
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_menu_storage.sql`
4. Créez le compte administrateur dans Supabase Authentication.
5. Suivez les étapes de promotion du compte administrateur et de vérification des politiques RLS dans [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

**Sécurité :** ne placez jamais une clé `service_role`, une clé secrète ou un mot de passe dans le code du navigateur ou dans Git. La clé publishable/anon est conçue pour être utilisée côté client ; les permissions doivent être imposées par les politiques Row Level Security (RLS) et les politiques Storage. Le fichier `.gitignore` exclut les fichiers d'environnement locaux, mais ne remplace pas une bonne gestion des secrets.

## Déploiement GitHub Pages

1. Ouvrez **Settings → Pages** dans le dépôt GitHub.
2. Sous **Build and deployment**, choisissez **Deploy from a branch**.
3. Sélectionnez la branche `main` et le dossier `/(root)`.
4. Enregistrez et attendez que le déploiement GitHub Pages soit terminé.

Le fichier `index.html` est le point d'entrée du site. Après chaque modification, vérifiez l'état du déploiement dans l'onglet **Actions** et testez le site publié.

## Vérifications avant publication

- Vérifier les liens vers `css/style.css`, `js/config.js` et `js/script.js`.
- Configurer Supabase avec une clé publique adaptée et vérifier les politiques RLS.
- Tester la connexion, les rôles administrateur, les ajouts/modifications/suppressions du menu et l'envoi des photos.
- Vérifier le site sur mobile et ordinateur.
- Ne pas considérer les prix de démonstration comme des tarifs définitifs.

## Licence

Aucun fichier de licence n'est actuellement défini dans ce dépôt.