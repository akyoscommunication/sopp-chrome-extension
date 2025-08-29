class MainContentScript {
  constructor() {
    this.apiService = new ApiService();
    this.storageService = new StorageService();
    this.wordPressService = new WordPressService();
    this.prestaShopService = new PrestaShopService();
    this.symfonyService = new SymfonyService();
    this.tooltipManager = new TooltipManager(this.wordPressService, this.prestaShopService, this.symfonyService);
    
    this.isInitialized = false;
    
    this.init();
  }

  init() {
    if (this.isInitialized) return;
    
    this.setupMessageListener();
    this.isInitialized = true;
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === 'refreshSoppFinder') {
        this.main();
        sendResponse({ success: true });
      }
    });
  }

  async main() {
    try {
      const currentUrl = window.location.href;
      const siteBaseUrl = UtilsService.extractBaseUrl(currentUrl);

      if (!siteBaseUrl) {
        console.log('URL de base non valide, arrêt du script');
        return;
      }

      await this.fetchAndProcessSiteData(siteBaseUrl);
      await this.checkAndShowTooltips();
      this.startDOMObservation();

    } catch (error) {
      console.error('Erreur dans la fonction principale:', error);
    }
  }

  async fetchAndProcessSiteData(siteBaseUrl) {
    try {
      const result = await this.apiService.fetchSiteInfoViaBackground(siteBaseUrl);

      if (result && Array.isArray(result) && result.length > 0) {
        await this.processProjectsWithMaintenance(result);
      } else if (result) {
        await this.storageService.storeProjectsData(result);
      }

    } catch (error) {
      console.error('Erreur lors de la récupération des données du site:', error);
    }
  }

  async processProjectsWithMaintenance(projects) {
    try {
      const maintenancePromises = projects.map(async (project) => {
        if (project._company && project._customer) {
          try {
            const maintenanceData = await this.apiService.fetchMaintenanceDataViaBackground(
              project._company, 
              project._customer
            );
            return {
              projectId: project._id,
              maintenanceData: maintenanceData
            };
          } catch (error) {
            console.error('Erreur lors de la récupération des données de maintenance:', error);
            return {
              projectId: project._id,
              maintenanceData: null
            };
          }
        }
        return {
          projectId: project._id,
          maintenanceData: null
        };
      });

      const maintenanceResults = await Promise.all(maintenancePromises);

      // Créer un objet avec les données de maintenance indexées par projectId
      const maintenanceDataMap = {};
      maintenanceResults.forEach(item => {
        if (item.maintenanceData) {
          maintenanceDataMap[item.projectId] = item.maintenanceData;
        }
      });

      // Stocker les données
      await this.storageService.storeProjectsData(projects, maintenanceDataMap);

    } catch (error) {
      console.error('Erreur lors du traitement des projets avec maintenance:', error);
    }
  }

  async checkAndShowTooltips() {
    try {
      const result = await this.storageService.getProjectsData();
      
      if (result.projectsData && result.projectsData.length > 0) {
              setTimeout(() => {
        this.tooltipManager.checkAndShowTooltips(result.projectsData);
      }, Constants.DELAYS.TOOLTIP_CHECK_DELAY);
      }
    } catch (error) {
      console.error('Erreur lors de la vérification des tooltips:', error);
    }
  }

  startDOMObservation() {
    this.tooltipManager.startDOMObservation();
  }

  stopDOMObservation() {
    this.tooltipManager.stopDOMObservation();
  }

  destroy() {
    this.stopDOMObservation();
    this.tooltipManager.removeAllTooltips();
    this.isInitialized = false;
  }
}

// Initialisation automatique
let mainContentScript = null;

function initializeContentScript() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      mainContentScript = new MainContentScript();
      mainContentScript.main();
    });
  } else {
    mainContentScript = new MainContentScript();
    mainContentScript.main();
  }
}

// Démarrer le script
initializeContentScript();
