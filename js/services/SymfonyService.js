class SymfonyService {
  constructor() {
    this.tooltipId = Constants.ELEMENT_IDS.SYMFONY_TOOLTIP;
    this.selectors = {
      loginForm: Constants.SELECTORS.SYMFONY.LOGIN_FORM,
      emailField: Constants.SELECTORS.SYMFONY.EMAIL_FIELD,
      passwordField: Constants.SELECTORS.SYMFONY.PASSWORD_FIELD,
      tokenField: Constants.SELECTORS.SYMFONY.TOKEN_FIELD
    };
  }

  isLoginForm() {
    // Vérifier s'il existe un input hidden avec name="login[_token]"
    const tokenField = document.querySelector(this.selectors.tokenField);
    return !!tokenField;
  }

  async findAdminAccesses(projectsData) {
    if (!projectsData || !Array.isArray(projectsData) || projectsData.length === 0) {
      return [];
    }

    const allAdminAccesses = [];

    for (const project of projectsData) {
      if (project.accesses && Array.isArray(project.accesses)) {
        const projectAdminAccesses = project.accesses.filter(access =>
          access.url && access.user && access.password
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

  removeExistingTooltip() {
    const existingTooltip = document.getElementById(this.tooltipId);
    if (existingTooltip) {
      existingTooltip.remove();
    }
  }

  createTooltip(adminAccesses) {
    this.removeExistingTooltip();

    const tooltip = document.createElement('div');
    tooltip.id = this.tooltipId;
    tooltip.className = 'sopp-tooltip sopp-symfony-tooltip';
    
    tooltip.innerHTML = this.getTooltipTemplate(adminAccesses);
    document.body.appendChild(tooltip);

    this.setupTooltipEventListeners(tooltip, adminAccesses);

    return tooltip;
  }

  getTooltipTemplate(adminAccesses) {
    if (!adminAccesses || adminAccesses.length === 0) {
      return `
        <div class="${Constants.CSS_CLASSES.TOOLTIP_HEADER}">
          Identifiants Symfony
        </div>
        <div class="${Constants.CSS_CLASSES.TOOLTIP_CONTENT}">
          <div class="no-credentials">
            Aucun identifiant admin disponible
          </div>
        </div>
        <div class="${Constants.CSS_CLASSES.TOOLTIP_ACTIONS}">
          <button id="sopp-symfony-close-tooltip" class="${Constants.CSS_CLASSES.ACTION_BTN} ${Constants.CSS_CLASSES.SECONDARY_BTN}">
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
            <span class="${Constants.CSS_CLASSES.CREDENTIAL_VALUE} symfony-email">${access.user}</span>
          </div>
          <div class="${Constants.CSS_CLASSES.CREDENTIAL_ROW} password-row">
            <strong>Mot de passe:</strong> 
            <span id="sopp-symfony-password-display-${index}" class="${Constants.CSS_CLASSES.CREDENTIAL_VALUE} symfony-password">••••••••</span>
            <button class="${Constants.CSS_CLASSES.TOGGLE_PASSWORD_BTN} symfony-toggle" 
                    data-index="${index}" 
                    title="Voir/Masquer le mot de passe">
              👁️
            </button>
          </div>
          <div class="credential-actions">
            <button class="fill-credentials-btn ${Constants.CSS_CLASSES.ACTION_BTN} ${Constants.CSS_CLASSES.PRIMARY_BTN} symfony-primary" 
                    data-index="${index}">
              Remplir automatiquement
            </button>
          </div>
        </div>
      `;
    });

    return `
      <div class="${Constants.CSS_CLASSES.TOOLTIP_HEADER}">
        🐘 Identifiants Symfony (${adminAccesses.length})
      </div>
      <div class="${Constants.CSS_CLASSES.TOOLTIP_CONTENT}">
        ${credentialsList}
      </div>
      <div class="${Constants.CSS_CLASSES.TOOLTIP_ACTIONS}">
        <button id="sopp-symfony-close-tooltip" class="${Constants.CSS_CLASSES.ACTION_BTN} ${Constants.CSS_CLASSES.SECONDARY_BTN}">
          Fermer
        </button>
      </div>
    `;
  }

  setupTooltipEventListeners(tooltip, adminAccesses) {
    const closeButton = tooltip.querySelector('#sopp-symfony-close-tooltip');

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
      const passwordDisplay = tooltip.querySelector(`#sopp-symfony-password-display-${index}`);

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
      UtilsService.showErrorMessage(Constants.MESSAGES.ERROR.SYMFONY_LOGIN_FIELDS_NOT_FOUND);
    }
  }

  triggerInputEvents(field) {
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }

  setupAutoClose(tooltip) {
    setTimeout(() => {
      if (tooltip.parentNode) {
        tooltip.remove();
      }
    }, Constants.DELAYS.TOOLTIP_AUTO_CLOSE);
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
