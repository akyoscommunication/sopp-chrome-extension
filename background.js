// Background Script - Les services sont chargés via le manifest.json
// Ce fichier est maintenant un service worker qui charge les scripts nécessaires

// Import des services via le manifest
importScripts('js/config/Constants.js');
importScripts('js/services/UtilsService.js');
importScripts('js/services/ApiService.js');
importScripts('js/BackgroundManager.js');

// La classe BackgroundManager se charge automatiquement 