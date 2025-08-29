class PrestaShopService {
  constructor() {
    this.tooltipId = Constants.ELEMENT_IDS.PRESTASHOP_TOOLTIP;
    this.selectors = {
      loginForm: Constants.SELECTORS.PRESTASHOP.LOGIN_FORM,
      emailField: Constants.SELECTORS.PRESTASHOP.EMAIL_FIELD,
      passwordField: Constants.SELECTORS.PRESTASHOP.PASSWORD_FIELD
    };
  }

  isLoginForm() {
    const psLoginForms = document.querySelectorAll(this.selectors.loginForm);
    return psLoginForms.length > 0;
  }

  async findAdminAccesses(projectsData) {
    if (!projectsData || !Array.isArray(projectsData) || projectsData.length === 0) {
      return [];
    }

    const allAdminAccesses = [];

    for (const project of projectsData) {
      if (project.accesses && Array.isArray(project.accesses)) {
        const projectAdminAccesses = project.accesses.filter(access =>
          access.url && (access.url.includes('admin') || access.url.includes('back-office')) && 
          access.user && access.password
        );

        // Ajouter le nom du projet à chaque accès
        projectAdminAccesses.forEach(access => {
          allAdminAccesses.push({
            ...access,
            projectName: project.name || 'Projet inconnu',
            projectId: project._id
          });
        });
      }
    }

    return allAdminAccesses;
  }

  createTooltip(adminAccesses) {
    this.removeExistingTooltip();

    const tooltip = document.createElement('div');
    tooltip.id = this.tooltipId;
    tooltip.className = 'sopp-tooltip sopp-ps-tooltip';
    
    tooltip.innerHTML = this.getTooltipTemplate(adminAccesses);
    document.body.appendChild(tooltip);

    this.setupTooltipEventListeners(tooltip, adminAccesses);

    return tooltip;
  }

  removeExistingTooltip() {
    const existingTooltip = document.getElementById(this.tooltipId);
    if (existingTooltip) {
      existingTooltip.remove();
    }
  }

  getTooltipTemplate(adminAccesses) {
    if (!adminAccesses || adminAccesses.length === 0) {
      return `
        <div class="${Constants.CSS_CLASSES.TOOLTIP_HEADER} ps-header">
          🛒 Identifiants PrestaShop
        </div>
        <div class="${Constants.CSS_CLASSES.TOOLTIP_CONTENT}">
          <div class="no-credentials">
            Aucun identifiant admin disponible
          </div>
        </div>
        <div class="${Constants.CSS_CLASSES.TOOLTIP_ACTIONS}">
          <button id="sopp-ps-close-tooltip" class="${Constants.CSS_CLASSES.ACTION_BTN} ${Constants.CSS_CLASSES.SECONDARY_BTN} ps-secondary">
            Fermer
          </button>
        </div>
      `;
    }

    let credentialsList = '';
    adminAccesses.forEach((access, index) => {
      credentialsList += `
        <div class="credential-item" data-index="${index}">
          <div class="credential-header">
            <span class="credential-url">${access.url}</span>
          </div>
          <div class="${Constants.CSS_CLASSES.CREDENTIAL_ROW}">
            <strong>Email:</strong> 
            <span class="${Constants.CSS_CLASSES.CREDENTIAL_VALUE} ps-email">${access.user}</span>
          </div>
          <div class="${Constants.CSS_CLASSES.CREDENTIAL_ROW} password-row">
            <strong>Mot de passe:</strong> 
            <span id="sopp-ps-password-display-${index}" class="${Constants.CSS_CLASSES.CREDENTIAL_VALUE} ps-password">••••••••</span>
            <button class="${Constants.CSS_CLASSES.TOGGLE_PASSWORD_BTN} ps-toggle" 
                    data-index="${index}" 
                    title="Voir/Masquer le mot de passe">
              👁️
            </button>
          </div>
          <div class="credential-actions">
            <button class="fill-credentials-btn ${Constants.CSS_CLASSES.ACTION_BTN} ${Constants.CSS_CLASSES.PRIMARY_BTN} ps-primary" 
                    data-index="${index}">
              Remplir automatiquement
            </button>
          </div>
        </div>
      `;
    });

    return `
      <div class="${Constants.CSS_CLASSES.TOOLTIP_HEADER} ps-header">
        🛒 Identifiants PrestaShop (${adminAccesses.length})
      </div>
      <div class="${Constants.CSS_CLASSES.TOOLTIP_CONTENT}">
        ${credentialsList}
      </div>
      <div class="${Constants.CSS_CLASSES.TOOLTIP_ACTIONS}">
        <button id="sopp-ps-close-tooltip" class="${Constants.CSS_CLASSES.ACTION_BTN} ${Constants.CSS_CLASSES.SECONDARY_BTN} ps-secondary">
          Fermer
        </button>
      </div>
    `;
  }

  setupTooltipEventListeners(tooltip, adminAccesses) {
    const closeButton = tooltip.querySelector('#sopp-ps-close-tooltip');

    // Gestionnaire pour fermer le tooltip
    closeButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      tooltip.remove();
    });

    // Gestionnaires pour chaque accès
    adminAccesses.forEach((access, index) => {
      const toggleButton = tooltip.querySelector(`[data-index="${index}"].${Constants.CSS_CLASSES.TOGGLE_PASSWORD_BTN}`);
      const fillButton = tooltip.querySelector(`[data-index="${index}"].fill-credentials-btn`);
      const passwordDisplay = tooltip.querySelector(`#sopp-ps-password-display-${index}`);

      if (toggleButton) {
        let passwordVisible = false;
        toggleButton.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.togglePasswordVisibility(passwordDisplay, toggleButton, passwordVisible, access.password);
          passwordVisible = !passwordVisible;
        });
      }

      if (fillButton) {
        fillButton.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.fillCredentials(access);
        });
      }
    });
  }

  togglePasswordVisibility(passwordDisplay, toggleButton, passwordVisible, password) {
    if (passwordVisible) {
      passwordDisplay.textContent = '••••••••';
      toggleButton.textContent = '👁️';
      toggleButton.title = 'Voir le mot de passe';
    } else {
      passwordDisplay.textContent = password;
      toggleButton.textContent = '🙈';
      toggleButton.title = 'Masquer le mot de passe';
    }
  }

  fillCredentials(adminAccess) {
    const emailField = document.querySelector(this.selectors.emailField);
    const passwordField = document.querySelector(this.selectors.passwordField);

    if (emailField && passwordField) {
      emailField.value = adminAccess.user;
      passwordField.value = adminAccess.password;

      this.triggerInputEvents(emailField);
      this.triggerInputEvents(passwordField);

      emailField.focus();

    } else {
      UtilsService.showErrorMessage(Constants.MESSAGES.ERROR.PS_LOGIN_FIELDS_NOT_FOUND);
    }
  }

  triggerInputEvents(field) {
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async checkAndShowTooltip(projectsData) {
    if (!this.isLoginForm()) {
      return false;
    }

    if (document.getElementById(this.tooltipId)) {
      return false;
    }

    const adminAccesses = await this.findAdminAccesses(projectsData);
    if (adminAccesses && adminAccesses.length > 0) {
      setTimeout(() => {
        this.createTooltip(adminAccesses);
      }, Constants.DELAYS.TOOLTIP_SHOW_DELAY);
      return true;
    }

    return false;
  }
}
