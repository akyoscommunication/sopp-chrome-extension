class UtilsService {
  static extractBaseUrl(url) {
    try {
      const urlObj = new URL(url);
      const encodedUrl = encodeURIComponent(urlObj.origin);
      return encodedUrl;
    } catch (error) {
      console.error('Erreur lors de l\'extraction de l\'URL de base:', error);
      return null;
    }
  }

  static showSuccessMessage(message, duration = Constants.DELAYS.TOOLTIP_AUTO_CLOSE / 10) {
    const successMsg = document.createElement('div');
    successMsg.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
              background: ${Constants.COLORS.SUCCESS};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: ${Constants.Z_INDEX.SUCCESS_MESSAGE};
      font-family: Arial, sans-serif;
      font-size: 14px;
      font-weight: bold;
    `;
    successMsg.textContent = message;
    
    document.body.appendChild(successMsg);
    
    setTimeout(() => {
      if (successMsg.parentNode) {
        successMsg.remove();
      }
    }, duration);
  }

  static showErrorMessage(message, duration = Constants.DELAYS.TOOLTIP_AUTO_CLOSE / 6) {
    const errorMsg = document.createElement('div');
    errorMsg.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
              background: ${Constants.COLORS.ERROR};
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: ${Constants.Z_INDEX.ERROR_MESSAGE};
      font-family: Arial, sans-serif;
      font-size: 14px;
      font-weight: bold;
    `;
    errorMsg.textContent = message;
    
    document.body.appendChild(errorMsg);
    
    setTimeout(() => {
      if (errorMsg.parentNode) {
        errorMsg.remove();
      }
    }, duration);
  }

  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  static throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  static isElementVisible(element) {
    if (!element) return false;
    
    const rect = element.getBoundingClientRect();
    const windowHeight = window.innerHeight || document.documentElement.clientHeight;
    const windowWidth = window.innerWidth || document.documentElement.clientWidth;
    
    return (
      rect.top >= 0 &&
      rect.left >= 0 &&
      rect.bottom <= windowHeight &&
      rect.right <= windowWidth
    );
  }

  static waitForElement(selector, timeout = 10000) {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver((mutations, obs) => {
        const element = document.querySelector(selector);
        if (element) {
          obs.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Élément ${selector} non trouvé dans le délai imparti`));
      }, timeout);
    });
  }
}
