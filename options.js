// Email Thread Visualizer - Options Page Script
document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('settings-form');
  const saveButton = document.getElementById('save-button');
  const resetButton = document.getElementById('reset-button');
  const statusDiv = document.getElementById('status');

  // Default settings
  const defaultSettings = {
    enabled: true,
    autoDetect: true,
    theme: 'light',
    notifications: true,
    defaultDiagramType: 'flowchart',
    intentSensitivity: 'medium',
    actionItemDetection: true
  };

  // Load current settings
  loadSettings();

  // Event listeners
  form.addEventListener('submit', handleSave);
  resetButton.addEventListener('click', handleReset);

  // Load settings from storage
  async function loadSettings() {
    try {
      const result = await chrome.storage.sync.get(null);
      const settings = { ...defaultSettings, ...result };
      
      // Update form fields
      document.getElementById('enabled').checked = settings.enabled;
      document.getElementById('autoDetect').checked = settings.autoDetect;
      document.getElementById('theme').value = settings.theme;
      document.getElementById('notifications').checked = settings.notifications;
      document.getElementById('defaultDiagramType').value = settings.defaultDiagramType;
      document.getElementById('intentSensitivity').value = settings.intentSensitivity;
      document.getElementById('actionItemDetection').checked = settings.actionItemDetection;
      
      // Apply theme immediately
      applyTheme(settings.theme);
      
    } catch (error) {
      console.error('Error loading settings:', error);
      showStatus('Error loading settings', 'error');
    }
  }

  // Handle form submission
  async function handleSave(event) {
    event.preventDefault();
    
    try {
      saveButton.disabled = true;
      saveButton.textContent = 'Saving...';
      
      // Collect form data
      const settings = {
        enabled: document.getElementById('enabled').checked,
        autoDetect: document.getElementById('autoDetect').checked,
        theme: document.getElementById('theme').value,
        notifications: document.getElementById('notifications').checked,
        defaultDiagramType: document.getElementById('defaultDiagramType').value,
        intentSensitivity: document.getElementById('intentSensitivity').value,
        actionItemDetection: document.getElementById('actionItemDetection').checked
      };

      // Save to storage
      await chrome.storage.sync.set(settings);
      
      // Apply theme immediately
      applyTheme(settings.theme);
      
      // Show success message
      showStatus('Settings saved successfully!', 'success');
      
      // Reset button state
      setTimeout(() => {
        saveButton.disabled = false;
        saveButton.textContent = 'Save Settings';
      }, 1000);
      
    } catch (error) {
      console.error('Error saving settings:', error);
      showStatus('Error saving settings', 'error');
      
      saveButton.disabled = false;
      saveButton.textContent = 'Save Settings';
    }
  }

  // Handle reset to defaults
  async function handleReset() {
    try {
      if (confirm('Are you sure you want to reset all settings to default values?')) {
        // Reset form to defaults
        document.getElementById('enabled').checked = defaultSettings.enabled;
        document.getElementById('autoDetect').checked = defaultSettings.autoDetect;
        document.getElementById('theme').value = defaultSettings.theme;
        document.getElementById('notifications').checked = defaultSettings.notifications;
        document.getElementById('defaultDiagramType').value = defaultSettings.defaultDiagramType;
        document.getElementById('intentSensitivity').value = defaultSettings.intentSensitivity;
        document.getElementById('actionItemDetection').checked = defaultSettings.actionItemDetection;
        
        // Save defaults to storage
        await chrome.storage.sync.set(defaultSettings);
        
        // Apply default theme
        applyTheme(defaultSettings.theme);
        
        showStatus('Settings reset to defaults', 'success');
      }
    } catch (error) {
      console.error('Error resetting settings:', error);
      showStatus('Error resetting settings', 'error');
    }
  }

  // Apply theme to the page
  function applyTheme(theme) {
    const body = document.body;
    const container = document.querySelector('.container');
    
    // Remove existing theme classes
    body.classList.remove('theme-light', 'theme-dark');
    container.classList.remove('theme-light', 'theme-dark');
    
    if (theme === 'dark') {
      body.classList.add('theme-dark');
      container.classList.add('theme-dark');
    } else if (theme === 'light') {
      body.classList.add('theme-light');
      container.classList.add('theme-light');
    } else if (theme === 'auto') {
      // Check system preference
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        body.classList.add('theme-dark');
        container.classList.add('theme-dark');
      } else {
        body.classList.add('theme-light');
        container.classList.add('theme-light');
      }
    }
  }

  // Show status message
  function showStatus(message, type = 'info') {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }

  // Listen for system theme changes
  if (window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addListener((e) => {
      const currentTheme = document.getElementById('theme').value;
      if (currentTheme === 'auto') {
        applyTheme('auto');
      }
    });
  }

  // Add some additional functionality
  addAdvancedFeatures();
});

// Additional advanced features
function addAdvancedFeatures() {
  // Export settings
  const exportButton = document.createElement('button');
  exportButton.textContent = 'Export Settings';
  exportButton.className = 'reset-button';
  exportButton.style.marginLeft = '8px';
  exportButton.addEventListener('click', exportSettings);
  
  const buttonContainer = document.querySelector('.reset-button').parentNode;
  buttonContainer.appendChild(exportButton);

  // Import settings
  const importButton = document.createElement('button');
  importButton.textContent = 'Import Settings';
  importButton.className = 'reset-button';
  importButton.style.marginLeft = '8px';
  importButton.addEventListener('click', importSettings);
  
  buttonContainer.appendChild(importButton);
}

// Export settings to JSON file
async function exportSettings() {
  try {
    const result = await chrome.storage.sync.get(null);
    const dataStr = JSON.stringify(result, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'email-visualizer-settings.json';
    link.click();
    
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error('Error exporting settings:', error);
    alert('Error exporting settings');
  }
}

// Import settings from JSON file
async function importSettings() {
  try {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      
      try {
        const text = await file.text();
        const settings = JSON.parse(text);
        
        // Validate settings
        if (typeof settings !== 'object') {
          throw new Error('Invalid settings format');
        }
        
        // Save imported settings
        await chrome.storage.sync.set(settings);
        
        // Reload the page to show new settings
        window.location.reload();
        
      } catch (error) {
        console.error('Error importing settings:', error);
        alert('Error importing settings: ' + error.message);
      }
    };
    
    input.click();
  } catch (error) {
    console.error('Error setting up import:', error);
    alert('Error setting up import');
  }
}
