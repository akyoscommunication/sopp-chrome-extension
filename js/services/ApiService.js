class ApiService {
  constructor() {
    this.baseUrl = Constants.BASE_URL;
  }

  async fetchSiteInfo(siteName) {
    try {
      const response = await fetch(`${this.baseUrl}/app/projects/find/${siteName}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erreur lors de la récupération des informations du site:', error);
      throw error;
    }
  }

  async fetchMaintenanceData(company, customer) {
    try {
      const response = await fetch(`${this.baseUrl}/api/getMaintenance/${company}/${customer}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erreur lors de la récupération des données de maintenance:', error);
      throw error;
    }
  }

  async fetchSiteInfoViaBackground(siteBaseUrl) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { action: Constants.MESSAGE_ACTIONS.FETCH_SITE_INFO, siteName: siteBaseUrl },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
            return;
          }

          if (response && response.success) {
            resolve(response.data);
          } else {
            reject(new Error(response ? response.error : 'Erreur inconnue'));
          }
        }
      );
    });
  }

  async fetchMaintenanceDataViaBackground(company, customer) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { action: Constants.MESSAGE_ACTIONS.FETCH_MAINTENANCE_DATA, company: company, customer: customer },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
            return;
          }

          if (response && response.success) {
            resolve(response.data);
          } else {
            reject(new Error(response ? response.error : 'Erreur inconnue'));
          }
        }
      );
    });
  }
}
