// Email Thread Visualizer - Popup Script
document.addEventListener('DOMContentLoaded', function() {
  const visualizeBtn = document.getElementById('visualize-btn');
  const settingsBtn = document.getElementById('settings-btn');

  // Check if we're on a supported email provider
  checkCurrentTab();

  // Event listeners
  visualizeBtn.addEventListener('click', handleVisualizeClick);
  settingsBtn.addEventListener('click', handleSettingsClick);

  async function checkCurrentTab() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (isSupportedEmailProvider(tab.url)) {
        visualizeBtn.disabled = false;
        visualizeBtn.textContent = 'Visualize Current Thread';
        updateStatus('Ready to visualize email threads', 'success');
      } else {
        visualizeBtn.disabled = true;
        visualizeBtn.textContent = 'Navigate to Gmail or Outlook';
        updateStatus('Please navigate to Gmail or Outlook to use this extension', 'warning');
      }
    } catch (error) {
      console.error('Error checking current tab:', error);
      updateStatus('Error checking current tab', 'error');
    }
  }

  function isSupportedEmailProvider(url) {
    return url && (
      url.includes('mail.google.com') ||
      url.includes('outlook.live.com') ||
      url.includes('outlook.office.com')
    );
  }

  async function handleVisualizeClick() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!isSupportedEmailProvider(tab.url)) {
        updateStatus('Please navigate to Gmail or Outlook first', 'warning');
        return;
      }

      // Send message to content script to trigger visualization
      await chrome.tabs.sendMessage(tab.id, { action: 'showVisualizer' });
      
      // Close popup after triggering visualization
      window.close();
    } catch (error) {
      console.error('Error triggering visualization:', error);
      updateStatus('Error triggering visualization', 'error');
    }
  }

  function handleSettingsClick() {
    // Open settings page or show settings modal
    chrome.runtime.openOptionsPage();
  }

  function updateStatus(message, type = 'info') {
    const statusText = document.querySelector('.status-text');
    const statusIcon = document.querySelector('.status-icon');
    
    if (statusText) {
      statusText.textContent = message;
    }

    // Update icon based on status type
    if (statusIcon) {
      statusIcon.innerHTML = getStatusIcon(type);
      statusIcon.className = `status-icon ${type}`;
    }
  }

  function getStatusIcon(type) {
    switch (type) {
      case 'success':
        return `<svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>`;
      case 'warning':
        return `<svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
        </svg>`;
      case 'error':
        return `<svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>`;
    }
  }
});

