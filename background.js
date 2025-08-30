// Email Thread Visualizer - Background Service Worker

// Extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Email Thread Visualizer installed successfully');
    
    // Set default settings
    chrome.storage.sync.set({
      enabled: true,
      autoDetect: true,
      theme: 'light',
      notifications: true
    });
  } else if (details.reason === 'update') {
    console.log('Email Thread Visualizer updated');
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // This will open the popup, but we can also handle direct actions here
  console.log('Extension icon clicked on tab:', tab.id);
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request, 'from:', sender.tab?.url);
  
  if (request.action === 'extractThreadData') {
    // Handle thread data extraction request
    handleThreadDataExtraction(request, sender, sendResponse);
    return true; // Keep message channel open for async response
  }
  
  if (request.action === 'saveThreadData') {
    // Handle saving thread data
    handleSaveThreadData(request, sender, sendResponse);
    return true;
  }
  
  if (request.action === 'getSettings') {
    // Return current settings
    chrome.storage.sync.get(null, (settings) => {
      sendResponse({ success: true, settings });
    });
    return true;
  }
});

// Handle thread data extraction
async function handleThreadDataExtraction(request, sender, sendResponse) {
  try {
    const tab = sender.tab;
    if (!tab) {
      sendResponse({ success: false, error: 'No tab information' });
      return;
    }

    // Execute content script to extract data
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: extractThreadDataFromPage
    });

    if (results && results[0] && results[0].result) {
      const threadData = results[0].result;
      
      // Save to storage
      await saveThreadDataToStorage(threadData);
      
      sendResponse({ success: true, data: threadData });
    } else {
      sendResponse({ success: false, error: 'Failed to extract thread data' });
    }
  } catch (error) {
    console.error('Error extracting thread data:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Function to extract thread data (executed in content script context)
function extractThreadDataFromPage() {
  // This function runs in the context of the web page
  try {
    const url = window.location.href;
    let provider = 'unknown';
    
    if (url.includes('mail.google.com')) provider = 'gmail';
    else if (url.includes('outlook.live.com') || url.includes('outlook.office.com')) provider = 'outlook';
    
    const threadData = {
      provider,
      url: window.location.href,
      title: document.title,
      timestamp: new Date().toISOString(),
      emails: [],
      subject: '',
      participants: new Set()
    };

    // Extract Gmail data
    if (provider === 'gmail') {
      // Extract subject
      const subjectElement = document.querySelector('h2.hP') || 
                            document.querySelector('[data-thread-perm-id] h2');
      if (subjectElement) {
        threadData.subject = subjectElement.textContent.trim();
      }

      // Extract emails
      const emailElements = document.querySelectorAll('.zA, .zF, .zE');
      emailElements.forEach((emailEl, index) => {
        const senderElement = emailEl.querySelector('.zF .yW');
        const timeElement = emailEl.querySelector('.xY .xS');
        const snippetElement = emailEl.querySelector('.y2');
        
        if (senderElement) {
          const email = {
            id: index,
            sender: senderElement.textContent.trim(),
            timestamp: timeElement ? timeElement.textContent.trim() : '',
            snippet: snippetElement ? snippetElement.textContent.trim() : '',
            status: emailEl.classList.contains('zF') ? 'unread' : 
                   emailEl.classList.contains('zE') ? 'read' : 'sent'
          };
          
          threadData.emails.push(email);
          threadData.participants.add(email.sender);
        }
      });
    }
    
    // Extract Outlook data
    else if (provider === 'outlook') {
      const subjectElement = document.querySelector('[data-automation-id="Subject"]');
      if (subjectElement) {
        threadData.subject = subjectElement.textContent.trim();
      }

      const emailElements = document.querySelectorAll('.ms-ListView-row');
      emailElements.forEach((emailEl, index) => {
        const senderElement = emailEl.querySelector('[data-automation-id="Sender"]');
        const timeElement = emailEl.querySelector('[data-automation-id="ReceivedTime"]');
        
        if (senderElement) {
          const email = {
            id: index,
            sender: senderElement.textContent.trim(),
            timestamp: timeElement ? timeElement.textContent.trim() : '',
            snippet: subjectElement ? subjectElement.textContent.trim() : '',
            status: 'read'
          };
          
          threadData.emails.push(email);
          threadData.participants.add(email.sender);
        }
      });
    }

    // Convert Set to Array for JSON serialization
    threadData.participants = Array.from(threadData.participants);
    
    return threadData;
  } catch (error) {
    console.error('Error extracting thread data:', error);
    return { error: error.message };
  }
}

// Handle saving thread data
async function handleSaveThreadData(request, sender, sendResponse) {
  try {
    const saved = await saveThreadDataToStorage(request.data);
    sendResponse({ success: true, saved });
  } catch (error) {
    console.error('Error saving thread data:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Save thread data to storage
async function saveThreadDataToStorage(threadData) {
  try {
    // Get existing data
    const result = await chrome.storage.local.get(['threadHistory']);
    const threadHistory = result.threadHistory || [];
    
    // Add new thread data
    threadHistory.push({
      ...threadData,
      savedAt: new Date().toISOString()
    });
    
    // Keep only last 100 threads
    if (threadHistory.length > 100) {
      threadHistory.splice(0, threadHistory.length - 100);
    }
    
    // Save back to storage
    await chrome.storage.local.set({ threadHistory });
    
    return true;
  } catch (error) {
    console.error('Error saving to storage:', error);
    throw error;
  }
}

// Context menu for right-click actions
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'visualizeEmailThread',
    title: 'Visualize Email Thread',
    contexts: ['page'],
    documentUrlPatterns: [
      'https://mail.google.com/*',
      'https://outlook.live.com/*',
      'https://outlook.office.com/*'
    ]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'visualizeEmailThread') {
    // Send message to content script to show visualizer
    chrome.tabs.sendMessage(tab.id, { action: 'showVisualizer' });
  }
});

// Handle storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync') {
    console.log('Settings changed:', changes);
  } else if (namespace === 'local') {
    console.log('Local storage changed:', changes);
  }
});

// Handle extension updates
chrome.runtime.onUpdateAvailable.addListener(() => {
  console.log('Update available for Email Thread Visualizer');
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
  console.log('Email Thread Visualizer started');
});

