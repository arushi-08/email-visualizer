# Email Thread Visualizer

A browser extension that transforms email chains into visual diagrams, automatically detecting intent, action items, and conversation flow.

## Features

- **Automatic Email Parsing**: Extracts email content from Gmail and Outlook
- **Intent Detection**: Identifies email purposes (question, request, update, decision, etc.)
- **Action Item Extraction**: Finds tasks, deadlines, and follow-ups
- **Visual Flow Diagrams**: Creates interactive conversation flowcharts
- **Multi-Email Support**: Handles both single threads and grouped conversations
- **Cross-Platform**: Works with Gmail, Outlook, and other major email providers

## How It Works

1. **Email Detection**: Automatically detects when you're viewing an email thread
2. **Content Analysis**: Parses email content to extract key information
3. **Intent Classification**: Uses NLP techniques to categorize email purposes
4. **Visual Generation**: Creates interactive diagrams showing conversation flow
5. **Action Tracking**: Highlights tasks, deadlines, and required actions

## Installation

### For Development/Testing

1. **Clone or download** this repository
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in top right)
4. **Click "Load unpacked"** and select the project folder
5. **Pin the extension** to your toolbar for easy access

### For Production

1. **Package the extension** using Chrome's developer tools
2. **Upload to Chrome Web Store** (requires developer account)
3. **Install from store** like any other extension

## Usage

### Basic Visualization

1. **Navigate to an email thread** in Gmail or Outlook
2. **Click the extension icon** or use the floating "Visualize Thread" button
3. **View the generated diagram** showing conversation flow
4. **Analyze intent and action items** for each email

### Advanced Features

- **Email Selection**: Choose which emails to include in visualization
- **Custom Views**: Switch between different diagram types
- **Export Options**: Save diagrams as images or PDFs
- **Settings**: Customize intent detection and visualization preferences

## Supported Email Providers

- ✅ **Gmail** (mail.google.com)
- ✅ **Outlook** (outlook.live.com, outlook.office.com)
- 🔄 **Yahoo Mail** (coming soon)
- 🔄 **ProtonMail** (coming soon)

## Technical Architecture

### Core Components

- **Content Script** (`content.js`): Injects into email pages and handles DOM interaction
- **Background Service Worker** (`background.js`): Manages extension lifecycle and data storage
- **Popup Interface** (`popup.html/js`): Extension toolbar popup
- **Visualization Engine**: Generates interactive diagrams

### Data Flow

1. **Content Script** detects email thread view
2. **Email Parser** extracts structured data from DOM
3. **Intent Analyzer** classifies email purposes
4. **Action Extractor** identifies tasks and deadlines
5. **Visual Generator** creates interactive diagrams
6. **Storage Manager** saves thread data locally

### Technologies Used

- **Vanilla JavaScript**: Core extension functionality
- **CSS3**: Styling and animations
- **Chrome Extension APIs**: Browser integration
- **DOM Manipulation**: Email content extraction
- **Local Storage**: Data persistence

## Development

### Project Structure

```
email-thread-visualizer/
├── manifest.json          # Extension configuration
├── content.js            # Main content script
├── background.js         # Service worker
├── popup.html           # Extension popup
├── popup.js             # Popup functionality
├── styles.css           # Styling
└── README.md            # This file
```

### Key Functions

- `EmailThreadVisualizer`: Main class for email visualization
- `extractThreadData()`: Parses email content from DOM
- `analyzeIntent()`: Classifies email purposes
- `extractActionItems()`: Finds tasks and deadlines
- `createVisualizerPanel()`: Generates visualization interface

### Customization

- **Intent Detection**: Modify `analyzeIntent()` function for custom classification
- **Visual Styles**: Update `styles.css` for different themes
- **Email Parsing**: Extend parsing functions for new email providers
- **Diagram Types**: Add new visualization layouts

## Future Enhancements

### Phase 2: Multi-Email Support
- **Email Selection Interface**: Review screen for choosing emails
- **Subject Grouping**: Group emails by conversation topic
- **Advanced Visualizations**: Hierarchical diagrams, dependency maps

### Phase 3: AI Integration
- **Natural Language Processing**: Better intent and action detection
- **Smart Summarization**: Automatic email thread summaries
- **Predictive Analytics**: Suggest follow-up actions

### Phase 4: Collaboration Features
- **Team Sharing**: Share visualizations with colleagues
- **Comment System**: Add notes and annotations
- **Integration APIs**: Connect with project management tools

## Troubleshooting

### Common Issues

1. **Extension not working**: Ensure you're on a supported email provider
2. **No visualization button**: Check if you're viewing an email thread (not inbox)
3. **Parsing errors**: Refresh the page and try again
4. **Permission issues**: Check extension permissions in browser settings

### Debug Mode

1. **Open Developer Tools** (F12)
2. **Check Console** for error messages
3. **Inspect Elements** to verify DOM selectors
4. **Test selectors** in console for email detection

## Contributing

### Development Setup

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Test thoroughly** on Gmail and Outlook
5. **Submit a pull request**

### Testing Checklist

- [ ] Works on Gmail threads
- [ ] Works on Outlook threads
- [ ] Handles various email formats
- [ ] Responsive design on different screen sizes
- [ ] No console errors
- [ ] Proper error handling

## License

This project is open source and available under the MIT License.

## Support

- **Issues**: Report bugs and feature requests via GitHub Issues
- **Documentation**: Check this README and inline code comments
- **Community**: Join discussions in the project repository

---

**Built with ❤️ for better email productivity**

