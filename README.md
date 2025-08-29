# SOPP Chrome Extension - Architecture Refactorisée

## Vue d'ensemble

Cette extension Chrome a été refactorisée pour utiliser une architecture orientée objet moderne et maintenable. L'ancien code procédural a été remplacé par des classes bien organisées et des services spécialisés.

## Architecture

### Structure des dossiers

```
sopp-chrome-extension/
├── js/
│   ├── config/
│   │   └── Constants.js          # Configuration centralisée
│   ├── services/
│   │   ├── ApiService.js         # Gestion des appels API
│   │   ├── StorageService.js     # Gestion du stockage Chrome
│   │   ├── UtilsService.js       # Fonctions utilitaires
│   │   ├── WordPressService.js   # Actions spécifiques WordPress
│   │   ├── PrestaShopService.js  # Actions spécifiques PrestaShop
│   │   └── TooltipManager.js     # Orchestration des tooltips
│   ├── MainContentScript.js      # Script principal du content script
│   ├── PopupManager.js           # Gestion de la popup
│   └── BackgroundManager.js      # Gestion du background script
├── css/
│   └── tooltips.css              # Styles des tooltips
├── content.js                    # Point d'entrée du content script
├── popup.js                      # Point d'entrée de la popup
├── background.js                 # Point d'entrée du background script
├── popup.html                    # Interface de la popup
├── manifest.json                 # Configuration de l'extension
└── test/
    └── simple-test.html          # Page de test simple
```

### Classes principales

#### 1. ApiService
- Gère tous les appels API vers l'API SOPP
- Supporte les appels directs et via le background script
- Gestion centralisée des erreurs et des headers

#### 2. StorageService
- Interface avec le stockage local Chrome
- Méthodes pour stocker/récupérer les données des projets
- Gestion des erreurs de stockage

#### 3. UtilsService
- Fonctions utilitaires statiques
- Extraction d'URL, gestion des messages, utilitaires DOM
- Fonctions de debounce et throttle

#### 4. WordPressService
- Détection des formulaires de connexion WordPress
- Création et gestion des tooltips WordPress
- Remplissage automatique des identifiants

#### 5. PrestaShopService
- Détection des formulaires de connexion PrestaShop
- Création et gestion des tooltips PrestaShop
- Remplissage automatique des identifiants

#### 6. TooltipManager
- Orchestration des services WordPress et PrestaShop
- Observation des changements DOM
- Gestion centralisée des tooltips

#### 7. MainContentScript
- Point d'entrée principal du content script
- Orchestration de tous les services
- Gestion du cycle de vie de l'extension

#### 8. PopupManager
- Gestion de l'interface de la popup
- Affichage des projets et données de maintenance
- Communication avec le content script

#### 9. BackgroundManager
- Gestion du background script
- Traitement des messages entre content script et popup
- Gestion des requêtes CORS

## Chargement des Scripts

### Approche sans importScripts()

L'extension n'utilise plus `importScripts()` qui n'est pas approprié pour les extensions Chrome. À la place :

#### 1. Content Scripts
- Les scripts sont chargés via le `manifest.json` dans l'ordre de dépendance
- Le CSS est également chargé via le manifest
- Les ressources sont accessibles via `web_accessible_resources`

#### 2. Popup
- Les scripts sont chargés via des balises `<script>` dans `popup.html`
- L'ordre de chargement respecte les dépendances

#### 3. Background Script
- Les scripts sont chargés via `importScripts()` dans le service worker (c'est approprié ici)

### Manifest.json Configuration

```json
{
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": [
        "js/config/Constants.js",
        "js/services/UtilsService.js",
        "js/services/ApiService.js",
        "js/services/StorageService.js",
        "js/services/WordPressService.js",
        "js/services/PrestaShopService.js",
        "js/services/TooltipManager.js",
        "js/MainContentScript.js"
      ],
      "css": ["css/tooltips.css"],
      "run_at": "document_end"
    }
  ],
  "web_accessible_resources": [
    {
      "resources": ["js/**/*", "css/**/*"],
      "matches": ["<all_urls>"]
    }
  ]
}
```

## Avantages de la nouvelle architecture

### 1. Séparation des responsabilités
- Chaque classe a une responsabilité unique et bien définie
- Code plus facile à maintenir et à tester

### 2. Réutilisabilité
- Les services peuvent être réutilisés dans différents contextes
- Interface claire entre les composants

### 3. Maintenabilité
- Code organisé et structuré
- Facile d'ajouter de nouvelles fonctionnalités
- Debugging simplifié

### 4. Extensibilité
- Architecture modulaire permettant d'ajouter facilement de nouveaux services
- Support facile pour de nouvelles plateformes (Magento, Drupal, etc.)

### 5. Gestion des erreurs
- Gestion centralisée et cohérente des erreurs
- Logging et debugging améliorés

## Utilisation des templates

L'extension utilise maintenant des templates HTML dans les classes de service plutôt que de générer du HTML directement dans le JavaScript :

```javascript
getTooltipTemplate(adminAccess) {
  return `
    <div class="tooltip-header">
      🔑 Identifiants WordPress
    </div>
    <div class="credential-row">
      <strong>Utilisateur:</strong> 
      <span class="credential-value">${adminAccess.user}</span>
    </div>
    <!-- ... -->
  `;
}
```

## Configuration

Les constantes sont centralisées dans `js/config/Constants.js` :
- URLs des API
- Sélecteurs CSS
- Messages d'erreur et de succès
- Délais et z-index
- Couleurs et classes CSS

## Installation et développement

1. Cloner le repository
2. Ouvrir Chrome et aller dans `chrome://extensions/`
3. Activer le "Mode développeur"
4. Cliquer sur "Charger l'extension non empaquetée"
5. Sélectionner le dossier `sopp-chrome-extension`

## Tests

### Test Simple
Ouvrir `test/simple-test.html` dans un navigateur pour tester :
- Disponibilité des classes
- Détection des formulaires WordPress et PrestaShop
- Fonctionnement des services

### Tests dans l'Extension
1. Charger l'extension dans Chrome
2. Visiter un site web
3. Vérifier que les tooltips apparaissent sur les formulaires de connexion
4. Tester la popup de l'extension

## Développement

Pour ajouter une nouvelle fonctionnalité :

1. Créer une nouvelle classe de service si nécessaire
2. Implémenter l'interface appropriée
3. L'intégrer dans la classe appropriée (MainContentScript, PopupManager, etc.)
4. Mettre à jour les constantes si nécessaire
5. Ajouter le script dans le manifest.json dans le bon ordre

## Support des navigateurs

- Chrome 88+
- Edge 88+ (basé sur Chromium)
- Autres navigateurs basés sur Chromium

## Licence

Propriétaire - Tous droits réservés 