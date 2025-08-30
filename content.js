// Email Thread Visualizer - Content Script
class EmailThreadVisualizer {
  constructor() {
    this.currentProvider = this.detectEmailProvider();
    this.visualizerButton = null;
    this.visualizerPanel = null;
    this.init();
  }

  detectEmailProvider() {
    const url = window.location.href;
    if (url.includes('mail.google.com')) return 'gmail';
    if (url.includes('outlook.live.com') || url.includes('outlook.office.com')) return 'outlook';
    return 'unknown';
  }

  init() {
    // Wait for page to load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setupVisualizer());
    } else {
      this.setupVisualizer();
    }
  }

  setupVisualizer() {
    this.createVisualizerButton();
    this.observePageChanges();
  }

  createVisualizerButton() {
    // Create floating action button
    this.visualizerButton = document.createElement('div');
    this.visualizerButton.id = 'email-visualizer-btn';
    this.visualizerButton.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 3H21V21H3V3ZM5 5V19H19V5H5ZM7 7H17V9H7V7ZM7 11H17V13H7V11ZM7 15H13V17H7V15Z" fill="currentColor"/>
      </svg>
      <span>Visualize Thread</span>
    `;
    this.visualizerButton.addEventListener('click', () => this.showVisualizer());
    
    // Position the button
    this.visualizerButton.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #4285f4;
      color: white;
      padding: 12px 16px;
      border-radius: 24px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: 'Google Sans', Arial, sans-serif;
      font-size: 14px;
      transition: all 0.2s ease;
    `;

    // Hover effects
    this.visualizerButton.addEventListener('mouseenter', () => {
      this.visualizerButton.style.transform = 'translateY(-2px)';
      this.visualizerButton.style.boxShadow = '0 6px 16px rgba(0,0,0,0.2)';
    });

    this.visualizerButton.addEventListener('mouseleave', () => {
      this.visualizerButton.style.transform = 'translateY(0)';
      this.visualizerButton.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
    });

    document.body.appendChild(this.visualizerButton);
  }

  observePageChanges() {
    // Watch for navigation changes in single-page email apps
    const observer = new MutationObserver(() => {
      // Re-check if we're in an email thread view
      this.updateButtonVisibility();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  updateButtonVisibility() {
    if (this.visualizerButton) {
      const isInEmailThread = this.isInEmailThreadView();
      this.visualizerButton.style.display = isInEmailThread ? 'flex' : 'none';
    }
  }

  isInEmailThreadView() {
    // Check if we're viewing an email thread (not just inbox)
    if (this.currentProvider === 'gmail') {
      // Look for Gmail thread view indicators
      return document.querySelector('[role="main"] [data-thread-id]') !== null ||
             document.querySelector('.adn') !== null;
    } else if (this.currentProvider === 'outlook') {
      // Look for Outlook message view indicators
      return document.querySelector('[role="main"] .ms-ListView-row') !== null ||
             document.querySelector('.ms-ListView-row') !== null;
    }
    return false;
  }

  async showVisualizer() {
    if (this.visualizerPanel) {
      this.visualizerPanel.remove();
      this.visualizerPanel = null;
      return;
    }

    // Extract email thread data
    const threadData = await this.extractThreadData();
    
    // Create and show visualizer panel
    this.createVisualizerPanel(threadData);
  }

  async extractThreadData() {
    const threadData = {
      provider: this.currentProvider,
      emails: [],
      subject: '',
      participants: new Set(),
      timestamp: new Date().toISOString()
    };

    if (this.currentProvider === 'gmail') {
      await this.extractGmailThreadData(threadData);
    } else if (this.currentProvider === 'outlook') {
      await this.extractOutlookThreadData(threadData);
    }

    return threadData;
  }

  async extractGmailThreadData(threadData) {
    console.log('🔧 Extracting Gmail thread data...');
    
    // Try multiple selectors for thread container
    const threadContainer = 
      document.querySelector('[role="main"] [data-thread-id]') || 
      document.querySelector('.adn') ||
      document.querySelector('.h7') ||
      document.querySelector('[data-legacy-thread-id]');
      
    console.log('🔧 Thread container found:', !!threadContainer);
    
    if (threadContainer) {
      // Try multiple selectors for subject
      const subjectElement = 
        document.querySelector('h2.hP') || 
        document.querySelector('[data-thread-perm-id] h2') ||
        document.querySelector('.hP') ||
        document.querySelector('h2[data-thread-perm-id]') ||
        document.querySelector('.thread-subject') ||
        document.querySelector('[role="heading"]') ||
        document.querySelector('h1, h2, h3'); // Generic heading fallback
        
      if (subjectElement) {
        threadData.subject = subjectElement.textContent.trim();
        console.log('🔧 Subject found:', threadData.subject);
      } else {
        console.log('🔧 No subject found, trying alternative...');
        // Try to find subject in page title or other elements
        const pageTitle = document.title;
        if (pageTitle && pageTitle !== 'Gmail') {
          threadData.subject = pageTitle;
          console.log('🔧 Subject from page title:', threadData.subject);
        }
      }
  
      // Use the new Gmail selectors
      const emailSelectors = [
        '.h7',              // New Gmail email container
        '.h8',              // Alternative email container
        '.h9',              // Another alternative
        '[role="listitem"]', // Generic list item
        '.adn'              // Legacy fallback
      ];
      
      let emailElements = [];
      for (const selector of emailSelectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          console.log(`🔧 Found ${elements.length} emails with selector: ${selector}`);
          emailElements = Array.from(elements);
          break;
        }
      }
      
      console.log('🔧 Total email elements found:', emailElements.length);
      
      // Parse each email
      emailElements.forEach((emailEl, index) => {
        console.log(`🔧 Parsing email ${index + 1}:`, emailEl);
        
        const email = this.parseGmailEmail(emailEl, index);
        if (email) {
          threadData.emails.push(email);
          threadData.participants.add(email.sender);
          console.log(`�� Email ${index + 1} parsed:`, email);
        }
      });
    } else {
      console.log('🔧 No thread container found');
    }
    
    console.log('🔧 Final thread data:', threadData);
  }
  
  parseGmailEmail(emailElement, index) {
    try {
      console.log(`🔧 Parsing email element ${index}:`, emailElement);
      
      // New Gmail selectors based on your DOM structure
      const senderSelectors = [
        '.gD',              // New Gmail sender selector
        '.gD span',         // Nested span
        '[email]',          // Email attribute
        '.gFxsud .gD',      // Specific path
        '.iw .gD'           // Alternative path
      ];
      
      let senderElement = null;
      for (const selector of senderSelectors) {
        senderElement = emailElement.querySelector(selector);
        if (senderElement) {
          console.log(`🔧 Sender found with selector: ${selector}`);
          break;
        }
      }
      
      // Fallback: look for email attribute
      if (!senderElement) {
        const emailAttr = emailElement.querySelector('[email]');
        if (emailAttr) {
          senderElement = { textContent: emailAttr.getAttribute('email') };
          console.log('🔧 Sender found from email attribute');
        }
      }
      
      if (!senderElement) {
        console.log('🔧 No sender found, trying alternative approach');
        // Try to find any text that looks like an email address
        const textContent = emailElement.textContent;
        const emailMatch = textContent.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        if (emailMatch) {
          senderElement = { textContent: emailMatch[0] };
          console.log('🔧 Sender found from text content regex');
        }
      }
      
      if (!senderElement) {
        console.log('🔧 Still no sender found, skipping email');
        return null;
      }
  
      // New Gmail time selectors
      const timeSelectors = [
        '.g3',              // New Gmail time selector
        '[title*="202"]',   // Title attribute containing year
        '[alt*="202"]',     // Alt attribute containing year
        '.gK .g3'           // Specific path
      ];
      
      let timeElement = null;
      for (const selector of timeSelectors) {
        timeElement = emailElement.querySelector(selector);
        if (timeElement) {
          console.log(`🔧 Time found with selector: ${selector}`);
          break;
        }
      }
  
      // New Gmail content selectors
      const contentSelectors = [
        '.a3s',             // New Gmail content selector
        '.ii.gt',           // Alternative content
        '.a3s.aiL',         // Specific path
        '.a3s .adM',        // Content wrapper
        '[role="region"]'   // Generic region
      ];
      
      let contentElement = null;
      for (const selector of contentSelectors) {
        contentElement = emailElement.querySelector(selector);
        if (contentElement) {
          console.log(`�� Content found with selector: ${selector}`);
          break;
        }
      }
  
      const email = {
        id: index,
        sender: senderElement.textContent.trim(),
        timestamp: timeElement ? timeElement.textContent.trim() : '',
        snippet: contentElement ? contentElement.textContent.trim().substring(0, 200) + '...' : '',
        status: this.determineEmailStatus(emailElement),
        intent: this.analyzeIntent(contentElement ? contentElement.textContent.trim() : ''),
        actionItems: this.extractActionItems(contentElement ? contentElement.textContent.trim() : '')
      };
      
      console.log(`🔧 Email ${index} parsed successfully:`, email);
      return email;
      
    } catch (error) {
      console.error(`🔧 Error parsing email ${index}:`, error);
      return null;
    }
  }
  
  determineEmailStatus(emailElement) {
    // Updated status detection for new Gmail
    if (emailElement.classList.contains('h7')) {
      return 'read'; // Most emails in thread view are read
    } else if (emailElement.classList.contains('h8')) {
      return 'unread';
    } else if (emailElement.classList.contains('h9')) {
      return 'sent';
    }
    return 'unknown';
  }

  async extractOutlookThreadData(threadData) {
    // Extract Outlook thread information
    const threadContainer = document.querySelector('[role="main"] .ms-ListView-row') ||
                           document.querySelector('.ms-ListView-row');
    
    if (threadContainer) {
      // Extract subject
      const subjectElement = document.querySelector('[data-automation-id="Subject"]') ||
                            document.querySelector('.ms-ListView-row .ms-ListView-cell');
      if (subjectElement) {
        threadData.subject = subjectElement.textContent.trim();
      }

      // Extract emails in thread
      const emailElements = document.querySelectorAll('.ms-ListView-row');
      emailElements.forEach((emailEl, index) => {
        const email = this.parseOutlookEmail(emailEl, index);
        if (email) {
          threadData.emails.push(email);
          threadData.participants.add(email.sender);
          if (email.recipients) {
            email.recipients.forEach(recipient => threadData.participants.add(recipient));
          }
        }
      });
    }
  }

  parseOutlookEmail(emailElement, index) {
    try {
      const senderElement = emailElement.querySelector('[data-automation-id="Sender"]') ||
                           emailElement.querySelector('.ms-ListView-cell');
      const timeElement = emailElement.querySelector('[data-automation-id="ReceivedTime"]');
      const subjectElement = emailElement.querySelector('[data-automation-id="Subject"]');
      
      if (!senderElement) return null;

      return {
        id: index,
        sender: senderElement.textContent.trim(),
        timestamp: timeElement ? timeElement.textContent.trim() : '',
        snippet: subjectElement ? subjectElement.textContent.trim() : '',
        status: this.determineEmailStatus(emailElement),
        intent: this.analyzeIntent(subjectElement ? subjectElement.textContent.trim() : ''),
        actionItems: this.extractActionItems(subjectElement ? subjectElement.textContent.trim() : '')
      };
    } catch (error) {
      console.error('Error parsing Outlook email:', error);
      return null;
    }
  }

  determineEmailStatus(emailElement) {
    // Determine if email is read/unread, replied to, etc.
    if (emailElement.classList.contains('zF')) {
      return 'unread';
    } else if (emailElement.classList.contains('zE')) {
      return 'read';
    } else if (emailElement.classList.contains('zA')) {
      return 'sent';
    }
    return 'unknown';
  }

  analyzeIntent(text) {
    // Simple intent analysis based on keywords
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('question') || lowerText.includes('?')) return 'question';
    if (lowerText.includes('request') || lowerText.includes('please')) return 'request';
    if (lowerText.includes('update') || lowerText.includes('status')) return 'update';
    if (lowerText.includes('decision') || lowerText.includes('approve')) return 'decision';
    if (lowerText.includes('meeting') || lowerText.includes('schedule')) return 'scheduling';
    if (lowerText.includes('thank') || lowerText.includes('thanks')) return 'gratitude';
    
    return 'information';
  }

  extractActionItems(text) {
    // Simple action item extraction
    const actionItems = [];
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('please') || lowerText.includes('can you')) {
      actionItems.push('Action required');
    }
    if (lowerText.includes('deadline') || lowerText.includes('due')) {
      actionItems.push('Deadline mentioned');
    }
    if (lowerText.includes('follow up') || lowerText.includes('check')) {
      actionItems.push('Follow up needed');
    }
    
    return actionItems;
  }

  createVisualizerPanel(threadData) {
    // Create the visualizer panel
    this.visualizerPanel = document.createElement('div');
    this.visualizerPanel.id = 'email-visualizer-panel';
    this.visualizerPanel.innerHTML = this.generateVisualizerHTML(threadData);
    
    // Style the panel
    this.visualizerPanel.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 90vw;
      max-width: 800px;
      height: 80vh;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
      z-index: 10001;
      overflow: hidden;
      font-family: 'Google Sans', Arial, sans-serif;
    `;

    // Add close button functionality
    const closeBtn = this.visualizerPanel.querySelector('.close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.visualizerPanel.remove();
        this.visualizerPanel = null;
      });
    }

    // Add backdrop
    const backdrop = document.createElement('div');
    backdrop.id = 'email-visualizer-backdrop';
    backdrop.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0,0,0,0.5);
      z-index: 10000;
    `;
    backdrop.addEventListener('click', () => {
      backdrop.remove();
      this.visualizerPanel.remove();
      this.visualizerPanel = null;
    });

    document.body.appendChild(backdrop);
    document.body.appendChild(this.visualizerPanel);

    // Initialize the visualization
    this.initializeVisualization(threadData);
  }

  generateVisualizerHTML(threadData) {
    return `
      <div class="visualizer-header">
        <h2>Email Thread Visualization</h2>
        <button class="close-btn">×</button>
      </div>
      <div class="visualizer-content">
        <div class="thread-info">
          <h3>${threadData.subject || 'No Subject'}</h3>
          <p>${threadData.emails.length} emails • ${threadData.participants.size} participants</p>
        </div>
        <div class="visualization-container">
          <div id="email-flow-diagram"></div>
        </div>
        <div class="thread-details">
          <div class="participants">
            <h4>Participants</h4>
            <div class="participant-list">
              ${Array.from(threadData.participants).map(p => `<span class="participant">${p}</span>`).join('')}
            </div>
          </div>
          <div class="email-list">
            <h4>Email Details</h4>
            <div class="email-items">
              ${threadData.emails.map(email => `
                <div class="email-item ${email.status}">
                  <div class="email-header">
                    <span class="sender">${email.sender}</span>
                    <span class="timestamp">${email.timestamp}</span>
                  </div>
                  <div class="email-content">
                    <p class="snippet">${email.snippet}</p>
                    <div class="email-meta">
                      <span class="intent ${email.intent}">${email.intent}</span>
                      ${email.actionItems.map(item => `<span class="action-item">${item}</span>`).join('')}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  initializeVisualization(threadData) {
    // Simple flowchart visualization using CSS
    const diagramContainer = document.getElementById('email-flow-diagram');
    if (!diagramContainer) return;

    const flowHTML = this.createSimpleFlowchart(threadData.emails);
    diagramContainer.innerHTML = flowHTML;
  }

  createSimpleFlowchart(emails) {
    console.log('🔧 createSimpleFlowchart called with:', emails);
    console.log('🔧 Emails type:', typeof emails);
    console.log('🔧 Emails length:', emails ? emails.length : 'undefined');
  

    if (emails.length === 0) return '<p>No emails to visualize</p>';

    let flowHTML = '<div class="email-flow">';
    
    emails.forEach((email, index) => {
      const isLast = index === emails.length - 1;
      
      flowHTML += `
        <div class="flow-item">
          <div class="flow-email ${email.status}">
            <div class="flow-sender">${email.sender}</div>
            <div class="flow-intent ${email.intent}">${email.intent}</div>
            <div class="flow-time">${email.timestamp}</div>
          </div>
          ${!isLast ? '<div class="flow-arrow">↓</div>' : ''}
        </div>
      `;
    });
    
    flowHTML += '</div>';
    return flowHTML;
  }
}

// Initialize the visualizer when the script loads
const emailVisualizer = new EmailThreadVisualizer();

// Listen for messages from popup and background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'showVisualizer') {
    emailVisualizer.showVisualizer();
    sendResponse({ success: true });
  }
  return true;
});

