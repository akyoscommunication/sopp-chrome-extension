class TooltipManager {
  constructor(wordPressService, prestaShopService, symfonyService) {
    this.wordPressService = wordPressService;
    this.prestaShopService = prestaShopService;
    this.symfonyService = symfonyService;
    this.observer = null;
    this.observerTimeout = null;
    
    // Injecter le CSS des tooltips
    this.injectTooltipCSS();
  }

  async checkAndShowTooltips(projectsData) {
    try {
      // Vérifier PrestaShop en premier
      await this.prestaShopService.checkAndShowTooltip(projectsData);

      // Vérifier WordPress ensuite
      await this.wordPressService.checkAndShowTooltip(projectsData);

      // Vérifier Symfony en dernier
      await this.symfonyService.checkAndShowTooltip(projectsData);
    } catch (error) {
      console.error('Erreur lors de la vérification des tooltips:', error);
    }
  }

  startDOMObservation() {
    if (this.observer) {
      this.observer.disconnect();
    }

    this.observer = new MutationObserver((mutations) => {
      // Annuler le timeout précédent pour éviter les appels multiples
      if (this.observerTimeout) {
        clearTimeout(this.observerTimeout);
      }

      // Vérifier si un formulaire WordPress ou PrestaShop a été ajouté
      this.observerTimeout = setTimeout(async () => {
        const result = await this.wordPressService.storageService.getProjectsData();
        if (result.projectsData && result.projectsData.length > 0) {
          this.checkAndShowTooltips(result.projectsData);
        }
      }, Constants.DELAYS.DOM_OBSERVER_DELAY);
    });

    // Démarrer l'observation
    this.observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  stopDOMObservation() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }

    if (this.observerTimeout) {
      clearTimeout(this.observerTimeout);
      this.observerTimeout = null;
    }
  }

  removeAllTooltips() {
    this.wordPressService.removeExistingTooltip();
    this.prestaShopService.removeExistingTooltip();
    this.symfonyService.removeExistingTooltip();
  }

  isAnyTooltipVisible() {
    return !!(
      document.getElementById(this.wordPressService.tooltipId) ||
      document.getElementById(this.prestaShopService.tooltipId) ||
      document.getElementById(this.symfonyService.tooltipId)
    );
  }

  injectTooltipCSS() {
    // Vérifier si le CSS est déjà injecté
    if (document.getElementById('sopp-tooltip-css')) {
      return;
    }

    // CSS des tooltips
    const tooltipCSS = `
      /* Styles généraux pour tous les tooltips */
      .sopp-tooltip {
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2c3e50;
        color: white;
        padding: 15px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        font-family: Arial, sans-serif;
        font-size: 14px;
        width: 300px;
        animation: slideInRight 0.3s ease-out;
      }

      /* Animation d'entrée */
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }

      /* Header du tooltip */
      .tooltip-header {
        margin-bottom: 10px;
        font-weight: bold;
        color: #3498db;
        font-size: 16px;
      }

      /* Contenu du tooltip */
      .tooltip-content {
        margin-bottom: 15px;
      }

      .credential-row {
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .credential-row:last-child {
        margin-bottom: 0;
      }

      /* Nouveaux éléments pour la liste des identifiants */
      .credential-item {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 6px;
        padding: 12px;
        margin-bottom: 12px;
        border-left: 3px solid #3498db;
      }

      .credential-item:last-child {
        margin-bottom: 0;
      }

      .credential-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
        padding-bottom: 6px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      }

      .project-name {
        font-weight: bold;
        color: #3498db;
        font-size: 13px;
      }

      .credential-url {
        font-size: 11px;
        color: #bdc3c7;
        font-family: monospace;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .credential-actions {
        margin-top: 8px;
        display: flex;
        justify-content: flex-end;
      }

      .fill-credentials-btn {
        font-size: 11px;
        padding: 6px 12px;
        min-width: auto;
      }

      .no-credentials {
        text-align: center;
        color: #95a5a6;
        font-style: italic;
        padding: 20px;
      }

      .credential-value {
        color: #e74c3c;
        font-weight: bold;
      }

      /* Bouton pour afficher/masquer le mot de passe */
      .toggle-password-btn {
        background: none;
        border: none;
        color: #3498db;
        cursor: pointer;
        font-size: 16px;
        padding: 2px;
        border-radius: 3px;
        transition: all 0.2s ease;
      }

      .toggle-password-btn:hover {
        background: rgba(52, 152, 219, 0.1);
        transform: scale(1.1);
      }

      /* Actions du tooltip */
      .tooltip-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .action-btn {
        border: none;
        padding: 8px 16px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 13px;
        font-weight: 500;
        transition: all 0.2s ease;
        min-width: 120px;
      }

      .action-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      }

      .primary-btn {
        background: #3498db;
        color: white;
      }

      .primary-btn:hover {
        background: #2980b9;
      }

      .secondary-btn {
        background: #e74c3c;
        color: white;
      }

      .secondary-btn:hover {
        background: #c0392b;
      }

      /* Styles spécifiques WordPress */
      .sopp-wp-tooltip {
        background: #2c3e50;
      }

      .sopp-wp-tooltip .tooltip-header {
        color: #3498db;
      }

      /* Styles spécifiques PrestaShop */
      .sopp-ps-tooltip {
        background: #000;
      }

      .sopp-ps-tooltip .tooltip-header {
        color: white;
        padding: 8px;
      }

      .sopp-ps-tooltip .credential-value.ps-email {
        color: #F8E08E;
      }

      .sopp-ps-tooltip .credential-value.ps-password {
        color: #F8E08E;
      }

      .sopp-ps-tooltip .toggle-password-btn.ps-toggle {
        background: black;
        color: #000;
        padding: 4px 6px;
        border-radius: 4px;
        font-weight: bold;
      }

      .sopp-ps-tooltip .action-btn.ps-primary {
        background: #a4dbe8;
        color: #000;
      }

      .sopp-ps-tooltip .action-btn.ps-secondary {
        background: #F8E08E;
        color: #000;
      }

      /* Styles spécifiques Symfony */
      .sopp-symfony-tooltip {
        background: #2c3e50;
      }

      .sopp-symfony-tooltip .tooltip-header {
        color: #e9ecef;
      }

      .sopp-symfony-tooltip .credential-value.symfony-email {
        color: #ffc107;
      }

      .sopp-symfony-tooltip .credential-value.symfony-password {
        color: #ffc107;
      }

      .sopp-symfony-tooltip .toggle-password-btn.symfony-toggle {
        background: #2c3e50;
        color: #ffc107;
        padding: 4px 6px;
        border-radius: 4px;
        font-weight: bold;
      }

      .sopp-symfony-tooltip .action-btn.symfony-primary {
        background: #ffc107;
        color: #000;
      }

      /* Responsive design */
      @media (max-width: 768px) {
        .sopp-tooltip {
          top: 10px;
          right: 10px;
          left: 10px;
          max-width: none;
          font-size: 13px;
        }

        .tooltip-actions {
          flex-direction: column;
        }

        .action-btn {
          width: 100%;
          min-width: auto;
        }
      }

      @media (max-width: 480px) {
        .sopp-tooltip {
          padding: 12px;
          font-size: 12px;
        }

        .tooltip-header {
          font-size: 14px;
          margin-bottom: 8px;
        }

        .credential-row {
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
        }
      }

      /* États de focus pour l'accessibilité */
      .action-btn:focus,
      .toggle-password-btn:focus {
        outline: 2px solid #3498db;
        outline-offset: 2px;
      }

      /* Transitions fluides */
      .sopp-tooltip * {
        transition: all 0.2s ease;
      }
    `;

    // Créer et injecter le style
    const styleElement = document.createElement('style');
    styleElement.id = 'sopp-tooltip-css';
    styleElement.textContent = tooltipCSS;
    document.head.appendChild(styleElement);
  }
}
