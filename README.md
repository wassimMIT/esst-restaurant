# Admin setup\n\nSee [SUPABASE_SETUP.md](SUPABASE_SETUP.md) for connecting the secure menu manager and photo uploads.\n\n# ESST Restaurant

![HTML5](https://img.shields.io/badge/HTML5-structure-orange)
![CSS3](https://img.shields.io/badge/CSS3-styles-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow)

**ESST Restaurant** est une interface web de restauration destinée à présenter un service de commande pour une cantine de campus. Le projet propose une expérience simple : consulter les plats, composer un panier et préparer une commande à retirer.

> **État actuel du dépôt :** le dépôt contient une page HTML de démonstration et un fichier `index.html` vide. Le code inclut un serveur simulé directement dans la page pour la prévisualisation. Il ne s'agit pas encore d'un backend de production : les commandes et l'authentification ne sont pas envoyées à un véritable serveur.

## Sommaire

- [Présentation](#présentation)
- [Fonctionnalités](#fonctionnalités)
- [Technologies utilisées](#technologies-utilisées)
- [Organisation des fichiers](#organisation-des-fichiers)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement en local](#lancement-en-local)
- [Données et fonctionnement de la démonstration](#données-et-fonctionnement-de-la-démonstration)
- [Déploiement](#déploiement)
- [Améliorations possibles](#améliorations-possibles)
- [Auteur](#auteur)
- [Contribution](#contribution)
- [Licence](#licence)

## Présentation

ESST Restaurant est une maquette interactive de site de restauration universitaire. Son interface est conçue pour permettre aux étudiants et visiteurs de parcourir une carte, de sélectionner des produits et de visualiser le récapitulatif de leur commande.

L'objectif du projet est de proposer une interface claire, responsive et agréable à utiliser, tout en constituant une base pouvant évoluer vers une application connectée à un backend et à une base de données.

## Fonctionnalités

Les fonctionnalités présentes dans la page de démonstration comprennent :

- **Navigation par sections** : accès aux différentes parties de la page.
- **Présentation du service** : section d'accueil et informations sur le fonctionnement.
- **Menu par catégories** : affichage des plats répartis en catégories.
- **Fiches de produits** : nom, description, prix et temps de préparation.
- **Panier interactif** : ajout d'articles, modification des quantités et calcul du total.
- **Note de commande** : possibilité d'ajouter une indication destinée à la cuisine.
- **Créneau de retrait** : affichage d'une heure de retrait prévue dans la démonstration.
- **Fenêtre de connexion** : interface de connexion par e-mail ou carte étudiante.
- **Persistance du panier** : le panier est conservé dans le stockage local du navigateur.
- **Interface responsive** : mise en page adaptée aux différentes tailles d'écran.
- **Animations et interactions** : effets visuels sur la navigation et les composants.

Certaines interactions sont simulées. Voir la section [Données et fonctionnement de la démonstration](#données-et-fonctionnement-de-la-démonstration).

## Technologies utilisées

| Technologie / outil | Utilisation |
| --- | --- |
| HTML5 | Structure et contenu de la page |
| CSS3 | Mise en page, couleurs, responsive design et animations |
| JavaScript (vanilla) | Gestion du menu, du panier, des interactions et des appels API simulés |
| Google Fonts | Chargement des polices Inter et Manrope |
| Web Storage API | Conservation du panier dans le navigateur |
| Git et GitHub | Gestion de versions et hébergement du code |

Aucun framework JavaScript ni gestionnaire de dépendances n'est requis par le code actuellement présent dans le dépôt.

## Organisation des fichiers

Arborescence actuelle du dépôt :

```text
esst-restaurant/
├── ESST_Restaurant_-_Aperçu.html   # Page HTML complète de démonstration
├── index.html                       # Fichier actuellement vide
└── README.md                        # Documentation du projet
```

La page de démonstration regroupe actuellement le HTML, les styles CSS et le JavaScript dans un seul fichier. Les illustrations des plats sont principalement générées en SVG directement par JavaScript.

Le code prévoit également des images facultatives dans un dossier `images/` (par exemple `images/hero.jpg`, `images/header-bg.jpg` et `images/<id-du-plat>.jpg`). Ces fichiers ne figurent pas dans l'arborescence actuelle du dépôt ; les ajouter est facultatif pour la démonstration, car des illustrations intégrées sont prévues pour les plats.

## Prérequis

Pour consulter la démonstration, il suffit de disposer de :

- Un ordinateur (Windows, macOS ou Linux).
- Un navigateur récent : Chrome, Firefox, Edge ou Safari.
- Git, uniquement pour cloner le dépôt.
- Un éditeur de code, par exemple Visual Studio Code, si vous souhaitez modifier le projet.

**Node.js, npm et une base de données ne sont pas nécessaires** pour ouvrir la page de démonstration actuelle.

## Installation

Clonez le dépôt puis entrez dans son dossier :

```bash
git clone https://github.com/wassimMIT/esst-restaurant.git
cd esst-restaurant
```

Ouvrez ensuite le dossier dans Visual Studio Code, si vous utilisez cet éditeur :

```bash
code .
```

## Configuration

Aucune installation de dépendances n'est nécessaire pour la version actuelle.

Quelques éléments peuvent être personnalisés directement dans le fichier HTML :

- **Couleurs** : variables CSS définies dans le bloc `:root`.
- **Horaires** : constantes `OPEN` et `ENFORCE_OPEN_DAYS` dans le JavaScript.
- **Heure de retrait** : constante `PICKUP`.
- **Catégories et plats** : tableaux `CATS` et `MENU`.
- **Prix et temps de préparation** : propriétés `price` et `prep` de chaque plat.
- **Images** : chemins d'images facultatifs dans le dossier `images/`.

Les prix présents dans le code sont des **valeurs d'exemple**. Ils doivent être remplacés par les prix réels avant toute utilisation opérationnelle.

## Lancement en local

### Méthode 1 — Ouvrir directement le fichier

Ouvrez le fichier suivant dans votre navigateur :

`ESST_Restaurant_-_Aperçu.html`

Vous pouvez également faire un clic droit sur le fichier, puis choisir votre navigateur.

### Méthode 2 — Utiliser un serveur HTTP local

Depuis le dossier du projet, lancez :

**Python 3 :**

```bash
python -m http.server 8000
```

Ouvrez ensuite cette adresse dans votre navigateur :

```text
http://localhost:8000/ESST_Restaurant_-_Aperçu.html
```

Pour arrêter le serveur, revenez dans le terminal et appuyez sur `Ctrl + C`.

## Données et fonctionnement de la démonstration

La page contient un petit mécanisme JavaScript qui simule certaines réponses d'un serveur. Il remplace temporairement `window.fetch` et fournit des réponses de démonstration pour les routes suivantes :

| Route | Comportement dans la démonstration |
| --- | --- |
| `/api/me` | Renvoie l'utilisateur simulé en cours |
| `/api/login` | Renvoie un compte étudiant de démonstration |
| `/api/logout` | Réinitialise la session simulée |
| `/api/orders` | Génère une confirmation de commande simulée |
| `/api/menu` | N'est pas fournie par le serveur simulé ; le menu intégré au fichier sert de solution de repli |

Cela signifie que :

- Aucune commande n'est enregistrée dans une vraie base de données.
- La connexion n'est pas une authentification sécurisée et ne vérifie pas réellement les identifiants.
- Les informations de démonstration ne doivent pas être utilisées pour gérer de vrais comptes ou paiements.
- Le menu initial et les prix sont définis dans le code de la page.
- Le panier est stocké localement dans le navigateur, et non sur un serveur.

Pour transformer cette maquette en application réelle, il faudra développer et connecter un backend qui implémente les routes nécessaires, gérer les comptes de manière sécurisée et stocker les menus et commandes dans une base de données.

## Déploiement

Le projet peut être présenté comme une page statique, par exemple avec **GitHub Pages**, une fois qu'un véritable fichier d'entrée `index.html` est placé à la racine du dépôt.

Actuellement, le fichier `index.html` du dépôt est vide. Pour publier la page de démonstration à l'adresse principale du site, il faudra copier le contenu de `ESST_Restaurant_-_Aperçu.html` dans `index.html` ou renommer le fichier de démonstration en `index.html`.

Étapes générales sur GitHub :

1. Ouvrir le dépôt **Settings**.
2. Sélectionner **Pages** dans le menu latéral.
3. Dans **Build and deployment**, choisir **Deploy from a branch**.
4. Choisir la branche `main` et le dossier `/(root)`.
5. Enregistrer et attendre la fin du déploiement.

GitHub Pages héberge des fichiers statiques. Il ne fournit pas à lui seul le backend nécessaire à une authentification réelle, à la gestion de commandes ou à une base de données. Les fonctions simulées resteront donc des démonstrations tant qu'un backend n'est pas développé et hébergé séparément.

## Améliorations possibles

- Séparer le HTML, le CSS et le JavaScript en fichiers distincts.
- Ajouter un backend avec une API documentée.
- Connecter une base de données pour les plats, les utilisateurs et les commandes.
- Mettre en place une authentification sécurisée.
- Ajouter une interface d'administration pour gérer le menu.
- Ajouter des tests et une validation des données côté serveur.
- Remplacer les prix et horaires d'exemple par les informations réelles.

## Auteur

**Projet :** ESST Restaurant  
**Développeur :** Wassim Oudjani  
**Dépôt GitHub :** [wassimMIT/esst-restaurant](https://github.com/wassimMIT/esst-restaurant)

## Contribution

Les suggestions et améliorations sont les bienvenues.

1. Forkez le dépôt.
2. Créez une branche pour votre modification :

   ```bash
   git checkout -b feature/ma-modification
   ```

3. Effectuez vos changements et vérifiez le résultat dans un navigateur.
4. Enregistrez vos modifications :

   ```bash
   git add .
   git commit -m "Décrire la modification"
   git push origin feature/ma-modification
   ```

5. Ouvrez une Pull Request sur GitHub en décrivant clairement vos changements.

## Licence

Aucun fichier de licence n'est actuellement présent dans le dépôt. Les conditions de réutilisation et de distribution du projet restent donc à définir.