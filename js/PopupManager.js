class PopupManager {
  constructor() {
    this.actionLinks = [
      {
        url: 'https://mon-agence-web.io/app/projects',
        icon: '🏢',
        title: 'Aller sur SOPP'
      },
      {
        url: 'https://support.akyos.com/',
        icon: '📋',
        title: 'Créer un ticket'
      }
    ];

    this.elements = {
      content: null,
      lastUpdate: null,
      actionBar: null,
      refreshBtn: null
    };

    this.init();
  }

  init() {
    this.setupElements();
    this.setupEventListeners();
    this.autoRefreshAndLoad();
    this.createActionBar();
  }

  setupElements() {
    this.elements.content = document.getElementById('content');
    this.elements.lastUpdate = document.getElementById('lastUpdate');
    this.elements.actionBar = document.getElementById('actionBar');
    this.elements.refreshBtn = document.getElementById('refreshBtn');
  }

  setupEventListeners() {
    if (this.elements.refreshBtn) {
      this.elements.refreshBtn.addEventListener('click', () => {
        this.autoRefreshAndLoad();
      });
    }
  }

  createActionBar() {
    if (!this.elements.actionBar) return;

    this.actionLinks.forEach(link => {
      const actionLink = document.createElement('a');
      actionLink.href = link.url;
      actionLink.className = 'action-link';
      actionLink.title = link.title;
      actionLink.textContent = link.title;

      actionLink.addEventListener('click', (e) => {
        e.preventDefault();
        chrome.tabs.create({ url: link.url });
      });

      this.elements.actionBar.appendChild(actionLink);
    });
  }

  async autoRefreshAndLoad() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (tab && tab.id) {
        await this.refreshTabContent(tab.id);
      } else {
        this.loadProjects();
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement:', error);
      this.loadProjects();
    }
  }

  async refreshTabContent(tabId) {
    try {
      const response = await this.sendMessageToTab(tabId, { action: 'refreshSoppFinder' });
      
      if (response) {
        setTimeout(() => {
          this.loadProjects();
        }, 700);
      } else {
        await this.injectScriptAndRefresh(tabId);
      }
    } catch (error) {
      await this.injectScriptAndRefresh(tabId);
    }
  }

  async sendMessageToTab(tabId, message) {
    return new Promise((resolve) => {
      chrome.tabs.sendMessage(tabId, message, (response) => {
        if (chrome.runtime.lastError) {
          resolve(null);
        } else {
          resolve(response);
        }
      });
    });
  }

  async injectScriptAndRefresh(tabId) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ['content.js']
      });

      chrome.tabs.sendMessage(tabId, { action: 'refreshSoppFinder' }, () => {
        setTimeout(() => {
          this.loadProjects();
        }, 700);
      });
    } catch (error) {
      console.error('Erreur lors de l\'injection du script:', error);
      this.loadProjects();
    }
  }

  async loadProjects() {
    this.showLoading();

    try {
      const result = await chrome.storage.local.get(['projectsData', 'maintenanceData', 'lastUpdate']);
      
      if (!result.projectsData) {
        this.showNoDataMessage();
        return;
      }

      const projects = result.projectsData;
      const maintenanceData = result.maintenanceData || {};
      const lastUpdate = result.lastUpdate;

      if (!Array.isArray(projects) || projects.length === 0) {
        this.showNoProjectsMessage();
        return;
      }

      this.displayProjects(projects, maintenanceData, lastUpdate);

    } catch (error) {
      this.showErrorMessage(error.message);
    }
  }

  showLoading() {
    if (this.elements.content) {
      this.elements.content.innerHTML = '<div class="loading">Chargement des données...</div>';
    }
    if (this.elements.lastUpdate) {
      this.elements.lastUpdate.textContent = '';
    }
  }

  showNoDataMessage() {
    if (this.elements.content) {
      this.elements.content.innerHTML = `
        <div class="no-data">
          Aucune donnée trouvée. Visitez un site web pour charger les informations.
        </div>
      `;
    }
    if (this.elements.lastUpdate) {
      this.elements.lastUpdate.textContent = '';
    }
  }

  showNoProjectsMessage() {
    if (this.elements.content) {
      this.elements.content.innerHTML = `
        <div class="no-data">
          <p>Aucun projet trouvé pour ce site.</p>
          <p>Pour l'afficher, il faut un accès avec l'url complète du site sur la fiche SOPP.</p>
        </div>
      `;
    }
    if (this.elements.lastUpdate) {
      this.elements.lastUpdate.textContent = '';
    }
  }

  showErrorMessage(message) {
    if (this.elements.content) {
      this.elements.content.innerHTML = `
        <div class="error">
          Erreur lors du chargement des données: ${message}
        </div>
      `;
    }
    if (this.elements.lastUpdate) {
      this.elements.lastUpdate.textContent = '';
    }
  }

  displayProjects(projects, maintenanceData, lastUpdate) {
    if (!this.elements.content) return;

    const projectList = document.createElement('div');
    projectList.className = 'project-list';

    projects.forEach(project => {
      const projectItem = this.createProjectItem(project, maintenanceData);
      projectList.appendChild(projectItem);
    });

    this.elements.content.innerHTML = '';
    this.elements.content.appendChild(projectList);

    if (this.elements.lastUpdate && lastUpdate) {
      this.elements.lastUpdate.textContent = `Dernière mise à jour: ${new Date(lastUpdate).toLocaleString('fr-FR')}`;
    }
  }

  createProjectItem(project, maintenanceData) {
    const projectItem = document.createElement('div');
    projectItem.className = 'project-item';

    const projectInfo = document.createElement('div');
    projectInfo.className = 'project-info';

    // Nom du projet
    const projectName = document.createElement('div');
    projectName.className = 'project-name';
    projectName.textContent = project.name || 'Nom inconnu';

    // Description du projet
    const projectId = document.createElement('div');
    projectId.className = 'project-id';
    projectId.textContent = project.shortDescription || '';

    projectInfo.appendChild(projectName);
    projectInfo.appendChild(projectId);

    // Lien vers la fiche SOPP
    const projectLink = this.createProjectLink(project);
    projectItem.appendChild(projectInfo);
    projectItem.appendChild(projectLink);

    // Informations de maintenance
    if (maintenanceData[project._id] && maintenanceData[project._id].remaining_time) {
      const maintenanceInfo = document.createElement('div');
      maintenanceInfo.className = 'maintenance-info';
      maintenanceInfo.textContent = `Maintenance: ${maintenanceData[project._id].remaining_time}`;
      projectInfo.appendChild(maintenanceInfo);
    }

    // Lien admin si disponible
    const adminAccess = project.accesses?.find(access => access.url.includes('admin'));
    if (adminAccess) {
      const adminLink = this.createAdminLink(adminAccess.url);
      projectItem.appendChild(adminLink);
    }

    return projectItem;
  }

  createProjectLink(project) {
    const projectLink = document.createElement('a');
    projectLink.className = 'google-link';
    projectLink.href = `https://mon-agence-web.io/app/projects/profile/${project._id}`;
    projectLink.target = '_blank';
    projectLink.textContent = 'Voir fiche';
    return projectLink;
  }

  createAdminLink(adminUrl) {
    const adminLink = document.createElement('a');
    adminLink.className = 'admin-link';
    adminLink.href = adminUrl;
    adminLink.target = '_blank';
    adminLink.textContent = 'Admin';
    return adminLink;
  }
}

// Initialisation automatique
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});
