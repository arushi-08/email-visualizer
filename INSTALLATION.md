# Installation Guide - Email Thread Visualizer

## Quick Start

### 1. Download/Clone the Project
```bash
git clone <repository-url>
cd visual_minutes_of_emails
```

### 2. Install in Chrome
1. **Open Chrome** and navigate to `chrome://extensions/`
2. **Enable Developer Mode** (toggle in top right corner)
3. **Click "Load unpacked"** and select the project folder
4. **Pin the extension** to your toolbar for easy access

### 3. Test the Extension
1. **Open the demo page**: `demo.html` in your browser
2. **Click "Simulate Extension"** to see the visualization button
3. **Click the floating button** to view the email thread visualization

## File Structure

```
visual_minutes_of_emails/
├── manifest.json          # Extension configuration
├── content.js            # Main content script (injects into email pages)
├── background.js         # Service worker (background tasks)
├── popup.html           # Extension popup interface
├── popup.js             # Popup functionality
├── options.html         # Settings page
├── options.js           # Settings functionality
├── styles.css           # Styling for visualizer
├── demo.html            # Demo page for testing
├── README.md            # Project documentation
└── INSTALLATION.md      # This file
```

## How It Works

### 1. Email Detection
- **Gmail**: Detects thread view using DOM selectors
- **Outlook**: Identifies message view elements
- **Auto-detection**: Shows visualization button only on email threads

### 2. Content Extraction
- **Email parsing**: Extracts sender, timestamp, content, status
- **Intent analysis**: Classifies email purposes (question, request, update, etc.)
- **Action detection**: Identifies tasks, deadlines, follow-ups

### 3. Visualization
- **Flow diagrams**: Shows conversation flow with arrows
- **Status indicators**: Color-coded email states (read/unread/sent)
- **Intent badges**: Visual tags for email purposes
- **Participant list**: Shows all conversation participants

## Testing

### Local Testing
1. **Load the extension** in Chrome (Developer Mode)
2. **Open `demo.html`** in a new tab
3. **Click "Simulate Extension"** to activate the demo
4. **Test the visualization** by clicking the floating button

### Gmail Testing
1. **Navigate to Gmail** (mail.google.com)
2. **Open an email thread** (not just the inbox)
3. **Look for the floating button** in bottom-right corner
4. **Click to visualize** the email thread

### Outlook Testing
1. **Navigate to Outlook** (outlook.live.com or outlook.office.com)
2. **Open an email conversation**
3. **Use the extension popup** or context menu
4. **Generate visualization** of the thread

## Troubleshooting

### Extension Not Loading
- **Check Developer Mode**: Ensure it's enabled in chrome://extensions/
- **Verify file paths**: All files should be in the same directory
- **Check console errors**: Open Developer Tools (F12) for error messages

### No Visualization Button
- **Email thread view**: Must be viewing a conversation, not just inbox
- **Supported providers**: Currently works with Gmail and Outlook
- **Page refresh**: Try refreshing the page after loading the extension

### Parsing Errors
- **DOM changes**: Email providers update their interfaces
- **Selector updates**: May need to update CSS selectors in content.js
- **Console debugging**: Check for JavaScript errors in Developer Tools

## Development

### Making Changes
1. **Edit files** as needed
2. **Reload extension** in chrome://extensions/
3. **Refresh email page** to see changes
4. **Test thoroughly** on different email providers

### Adding New Email Providers
1. **Update `manifest.json`** with new host permissions
2. **Add detection logic** in `detectEmailProvider()`
3. **Create parsing functions** for the new provider
4. **Test thoroughly** before deployment

### Customizing Visualizations
1. **Modify `styles.css`** for different themes
2. **Update diagram generation** in `createSimpleFlowchart()`
3. **Add new diagram types** in the visualization engine
4. **Test responsive design** on different screen sizes

## Deployment

### Chrome Web Store
1. **Package the extension** using Chrome's developer tools
2. **Create developer account** on Chrome Web Store
3. **Upload and submit** for review
4. **Wait for approval** (typically 1-3 business days)

### Manual Distribution
1. **Zip the project folder**
2. **Share with users** who have Developer Mode enabled
3. **Provide installation instructions**
4. **Offer support** for installation issues

## Support

### Common Issues
- **Permission denied**: Check extension permissions in Chrome
- **Content script errors**: Verify file paths and syntax
- **Styling issues**: Check CSS conflicts with email providers
- **Performance problems**: Optimize DOM queries and event handlers

### Getting Help
- **Check console logs** for error messages
- **Review manifest.json** for configuration issues
- **Test on different browsers** to isolate problems
- **Consult Chrome extension documentation**

## Next Steps

### Phase 2 Features
- **Multi-email selection**: Choose which emails to visualize
- **Advanced diagrams**: Timeline, mind map, dependency views
- **Export options**: Save as image, PDF, or shareable link

### Phase 3 Enhancements
- **AI integration**: Better intent detection and summarization
- **Collaboration tools**: Share visualizations with team members
- **Integration APIs**: Connect with project management tools

---

**Happy visualizing! 🚀**
