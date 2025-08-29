class BackgroundManager {
  constructor() {
    this.apiService = new ApiService();
    this.init();
  }

  init() {
    this.setupMessageListener();
  }

  setupMessageListener() {
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request.action === Constants.MESSAGE_ACTIONS.FETCH_SITE_INFO) {
        this.handleFetchSiteInfo(request.siteName, sendResponse);
        return true; // Indique que la réponse sera asynchrone
      }

      if (request.action === Constants.MESSAGE_ACTIONS.FETCH_MAINTENANCE_DATA) {
        this.handleFetchMaintenanceData(request.company, request.customer, sendResponse);
        return true; // Indique que la réponse sera asynchrone
      }
    });
  }

  async handleFetchSiteInfo(siteName, sendResponse) {
    try {
      const data = await this.apiService.fetchSiteInfo(siteName);
      sendResponse({ success: true, data: data });
    } catch (error) {
      console.error('Erreur lors de la récupération des informations du site:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async handleFetchMaintenanceData(company, customer, sendResponse) {
    try {
      const data = await this.apiService.fetchMaintenanceData(company, customer);
      sendResponse({ success: true, data: data });
    } catch (error) {
      console.error('Erreur lors de la récupération des données de maintenance:', error);
      sendResponse({ success: false, error: error.message });
    }
  }
}

// Initialisation automatique
new BackgroundManager();
