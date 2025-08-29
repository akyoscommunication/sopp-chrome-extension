// Configuration des constantes de l'extension
const Constants = {
  // URLs
  BASE_URL: 'https://mon-agence-web.io',
  SOPP_PROJECTS_URL: 'https://mon-agence-web.io/app/projects',
  SUPPORT_URL: 'https://support.akyos.com/',
  
  // Sélecteurs CSS
  SELECTORS: {
    WORDPRESS: {
      LOGIN_FORM: '.login #loginform',
      USER_FIELD: '#user_login, #username, input[name="log"], input[name="username"]',
      PASSWORD_FIELD: '#user_pass, #password, input[name="pwd"], input[name="password"]'
    },
    PRESTASHOP: {
      LOGIN_FORM: 'body.ps_back-office #login_form',
      EMAIL_FIELD: 'input[name="email"]',
      PASSWORD_FIELD: 'input[name="passwd"]'
    },
    SYMFONY: {
      LOGIN_FORM: 'form[action*="login"]',
      EMAIL_FIELD: 'input[name="login[email]"]',
      PASSWORD_FIELD: 'input[name="login[password]"]',
      TOKEN_FIELD: 'input[name="login[_token]"]'
    }
  },
  
  // IDs des éléments
  ELEMENT_IDS: {
    WORDPRESS_TOOLTIP: 'sopp-wp-tooltip',
    PRESTASHOP_TOOLTIP: 'sopp-ps-tooltip',
    SYMFONY_TOOLTIP: 'sopp-symfony-tooltip',
    PASSWORD_DISPLAY: 'sopp-password-display',
    PS_PASSWORD_DISPLAY: 'sopp-ps-password-display'
  },
  
  // Classes CSS
  CSS_CLASSES: {
    TOOLTIP: 'sopp-tooltip',
    WORDPRESS_TOOLTIP: 'sopp-wp-tooltip',
    PRESTASHOP_TOOLTIP: 'sopp-ps-tooltip',
    TOOLTIP_HEADER: 'tooltip-header',
    TOOLTIP_CONTENT: 'tooltip-content',
    CREDENTIAL_ROW: 'credential-row',
    CREDENTIAL_VALUE: 'credential-value',
    TOOLTIP_ACTIONS: 'tooltip-actions',
    ACTION_BTN: 'action-btn',
    PRIMARY_BTN: 'primary-btn',
    SECONDARY_BTN: 'secondary-btn',
    TOGGLE_PASSWORD_BTN: 'toggle-password-btn',
    CREDENTIAL_ITEM: 'credential-item',
    CREDENTIAL_HEADER: 'credential-header',
    PROJECT_NAME: 'project-name',
    CREDENTIAL_URL: 'credential-url',
    CREDENTIAL_ACTIONS: 'credential-actions',
    FILL_CREDENTIALS_BTN: 'fill-credentials-btn',
    NO_CREDENTIALS: 'no-credentials'
  },
  
  // Messages
  MESSAGES: {
    SUCCESS: {
      CREDENTIALS_FILLED: 'Identifiants remplis avec succès !',
      PS_CREDENTIALS_FILLED: 'Identifiants PrestaShop remplis avec succès !',
      SYMFONY_CREDENTIALS_FILLED: 'Identifiants Symfony remplis avec succès !'
    },
    ERROR: {
      LOGIN_FIELDS_NOT_FOUND: 'Impossible de trouver les champs de connexion',
      PS_LOGIN_FIELDS_NOT_FOUND: 'Impossible de trouver les champs de connexion PrestaShop',
      SYMFONY_LOGIN_FIELDS_NOT_FOUND: 'Impossible de trouver les champs de connexion Symfony'
    }
  },
  
  // Délais (en millisecondes)
  DELAYS: {
    TOOLTIP_AUTO_CLOSE: 30000,
    TOOLTIP_SHOW_DELAY: 500,
    TOOLTIP_CHECK_DELAY: 500,
    DOM_OBSERVER_DELAY: 500,
    POPUP_REFRESH_DELAY: 700
  },
  
  // Z-index
  Z_INDEX: {
    TOOLTIP: 10000,
    SUCCESS_MESSAGE: 10001,
    ERROR_MESSAGE: 10001
  },
  
  // Couleurs
  COLORS: {
    WORDPRESS: {
      PRIMARY: '#3498db',
      SECONDARY: '#e74c3c',
      BACKGROUND: '#2c3e50'
    },
    PRESTASHOP: {
      PRIMARY: '#a4dbe8',
      SECONDARY: '#F8E08E',
      BACKGROUND: '#000',
      TEXT: '#fff'
    },
    SUCCESS: '#27ae60',
    ERROR: '#e74c3c'
  },
  
  // Actions des messages
  MESSAGE_ACTIONS: {
    FETCH_SITE_INFO: 'fetchSiteInfo',
    FETCH_MAINTENANCE_DATA: 'fetchMaintenanceData',
    REFRESH_SOPP_FINDER: 'refreshSoppFinder'
  }
};

// Export pour utilisation dans les modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Constants;
}
