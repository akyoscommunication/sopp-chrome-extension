class StorageService {
  constructor() {
    this.storage = chrome.storage.local;
  }

  async storeProjectsData(data, maintenanceData = null) {
    const storageData = {
      projectsData: data,
      maintenanceData: maintenanceData,
      lastUpdate: new Date().toISOString()
    };

    try {
      await this.storage.set(storageData);
      return true;
    } catch (error) {
      console.error('Erreur lors du stockage des données:', error);
      return false;
    }
  }

  async getProjectsData() {
    try {
      const result = await this.storage.get(['projectsData', 'maintenanceData', 'lastUpdate']);
      return {
        projectsData: result.projectsData || [],
        maintenanceData: result.maintenanceData || {},
        lastUpdate: result.lastUpdate || null
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
      return {
        projectsData: [],
        maintenanceData: {},
        lastUpdate: null
      };
    }
  }

  async clearData() {
    try {
      await this.storage.clear();
      return true;
    } catch (error) {
      console.error('Erreur lors de la suppression des données:', error);
      return false;
    }
  }

  async getLastUpdate() {
    try {
      const result = await this.storage.get(['lastUpdate']);
      return result.lastUpdate || null;
    } catch (error) {
      console.error('Erreur lors de la récupération de la date de mise à jour:', error);
      return null;
    }
  }
}
