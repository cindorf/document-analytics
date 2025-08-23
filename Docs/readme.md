# Document Analytics Platform

A comprehensive Node.js MVC web application for automated document analysis, featuring text processing, sentiment analysis, document categorization, and interactive visualizations.

## 🚀 Features

### Core Functionality
- **User Authentication System** - Registration, login, profile management with Passport.js
- **Document Upload** - Support for PDF, DOCX, and TXT files with drag-and-drop interface
- **Automated Text Processing** - Extract text from various document formats
- **Advanced Analytics Engine** - Comprehensive text analysis including:
  - Word frequency analysis with stemming
  - Sentiment analysis with emotion detection
  - Document categorization using keyword matching
  - Named entity recognition (people, organizations, locations)
  - Key phrase extraction using TF-IDF
  - Document similarity comparisons
  - Readability scoring (Flesch-Kincaid)

### Interactive Dashboard
- Real-time analytics visualizations with Chart.js
- Document processing status tracking
- Storage usage monitoring
- Recent activity timeline
- Intelligent insights and recommendations

### Advanced Features
- **Batch Processing** - Upload and analyze multiple documents
- **Export Functionality** - Generate PDF reports and CSV data exports
- **Search & Filter** - Full-text search across uploaded documents
- **Document Comparison** - Side-by-side similarity analysis
- **Email Notifications** - Processing completion alerts
- **API Endpoints** - RESTful API for integrations

## 🛠 Technical Stack

- **Framework**: Express.js with EJS templating
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Passport.js with local strategy
- **File Processing**: PDF-parse, Mammoth (DOCX), native TXT
- **NLP Libraries**: Natural, Sentiment, Compromise
- **Frontend**: Bootstrap 5, Chart.js
- **Security**: Helmet, Rate limiting, Input validation
- **Logging**: Winston with file and console transports

## 📋 Prerequisites

- Node.js 16.x or higher
- MongoDB 4.4 or higher
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/document-analytics-platform.git
cd document-analytics-platform
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/document-analytics
SESSION_SECRET=your-super-secret-session-key-change-in-production
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# macOS with Homebrew
brew services start mongodb/brew/mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
net start MongoDB
```

### 5. Create Required Directories
```bash
mkdir -p uploads/documents uploads/exports uploads/temp logs
```

### 6. Run the Application
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

### 7. Access the Application
Open your browser and navigate to:
```
http://localhost:3000
```

## 📁 Project Structure

```
document-analytics-platform/
├── app.js                     # Main application entry point
├── package.json              # Dependencies and scripts
├── .env.example              # Environment variables template
├── 
├── config/                   # Configuration files
│   ├── database.js          # MongoDB connection
│   ├── passport.js          # Authentication strategy
│   └── logger.js            # Winston logging setup
├── 
├── models/                  # Mongoose data models
│   ├── User.js             # User schema and methods
│   ├── Document.js         # Document metadata schema
│   └── Analytics.js        # Analysis results schema
├── 
├── controllers/            # Business logic controllers
│   ├── AuthController.js   # Authentication handling
│   ├── DashboardController.js # Dashboard logic
│   ├── DocumentController.js  # Document management
│   └── AnalyticsController.js # Analytics processing
├── 
├── middleware/             # Custom middleware
│   ├── auth.js            # Authentication checks
│   ├── rateLimiter.js     # Rate limiting configuration
│   └── errorHandler.js    # Global error handling
├── 
├── routes/                # Express route definitions
│   ├── index.js          # Landing page routes
│   ├── auth.js           # Authentication routes
│   ├── dashboard.js      # Dashboard routes
│   ├── documents.js      # Document management routes
│   └── analytics.js      # Analytics routes
├── 
├── services/              # Business logic services
│   ├── textProcessor.js  # Text extraction service
│   ├── analyticsEngine.js # NLP analysis engine
│   └── emailService.js   # Email notifications
├── 
├── views/                 # EJS templates
│   ├── layout.ejs        # Main layout template
│   ├── dashboard/        # Dashboard views
│   ├── documents/        # Document management views
│   ├── analytics/        # Analytics views
│   ├── auth/            # Authentication views
│   └── errors/          # Error pages
├── 
├── public/               # Static assets
│   ├── css/             # Stylesheets
│   ├── js/              # Client-side JavaScript
│   └── images/          # Static images
├── 
├── uploads/             # File storage
│   ├── documents/       # Uploaded documents
│   ├── exports/         # Generated reports
│   └── temp/           # Temporary files
├── 
└── logs/               # Application logs
    ├── error.log       # Error logs
    └── combined.log    # All logs
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/document-analytics` |
| `SESSION_SECRET` | Session encryption key | `change-in-production` |
| `MAX_FILE_SIZE` | Maximum upload size in bytes | `10485760` (10MB) |
| `ALLOWED_FILE_TYPES` | Supported file extensions | `pdf,docx,txt` |
| `EMAIL_SERVICE` | Email service provider | `gmail` |
| `EMAIL_USER` | SMTP username | - |
| `EMAIL_PASS` | SMTP password/app password | - |

### Database Configuration

The application uses MongoDB with Mongoose ODM. Ensure your MongoDB instance is configured with:
- Authentication enabled (recommended for production)
- Sufficient storage space for document uploads
- Regular backups configured

### File Upload Limits

Default limits (configurable via environment variables):
- Maximum file size: 10MB per file
- Maximum files per upload: 5 files
- Supported formats: PDF, DOCX, TXT
- Total storage per user: 100MB (configurable)

## 🔒 Security Features

- **Authentication**: Secure password hashing with bcrypt
- **Session Management**: Secure session storage with MongoDB
- **Rate Limiting**: Configurable limits on API endpoints
- **Input Validation**: Joi schema validation for all inputs
- **File Validation**: Type and size validation for uploads
- **CSRF Protection**: Built-in CSRF token validation
- **Security Headers**: Helmet.js for security headers
- **Error Handling**: Secure error responses without information leakage

## 📊 Analytics Features

### Text Analysis
- **Word Frequency**: Stemmed word analysis with stop-word filtering
- **Key Phrases**: TF-IDF based phrase extraction
- **Readability**: Flesch-Kincaid readability scoring
- **Statistics**: Word count, sentence count, lexical diversity

### Sentiment Analysis
- **Overall Sentiment**: Document-level sentiment scoring
- **Sentence-level**: Individual sentence sentiment analysis
- **Emotion Detection**: Joy, sadness, anger, fear, surprise, disgust
- **Distribution**: Positive/negative/neutral content ratios

### Document Categorization
- **Automatic Classification**: Keyword-based document categorization
- **Confidence Scoring**: Classification confidence levels
- **Custom Categories**: Business, Technology, Science, Education, Health, Legal, Finance

### Entity Recognition
- **People**: Names and person mentions
- **Organizations**: Company and organization names
- **Locations**: Places and geographic references
- **Dates**: Temporal expressions and date references

### Document Similarity
- **Cosine Similarity**: Vector space similarity comparison
- **Jaccard Similarity**: Set-based similarity measurement
- **Semantic Similarity**: Meaning-based comparison with stemming

## 🎨 User Interface

### Dashboard Features
- **Real-time Statistics**: Live document and analysis counters
- **Interactive Charts**: Document types, sentiment distribution
- **Recent Activity**: Timeline of user actions
- **Smart Insights**: AI-generated recommendations
- **Storage Monitoring**: Visual storage usage tracking

### Document Management
- **Drag-and-Drop Upload**: Intuitive file upload interface
- **Batch Operations**: Multiple document processing
- **Preview Functionality**: Document content preview
- **Search and Filter**: Full-text search across documents
- **Sharing Controls**: Document sharing with other users

### Analytics Visualization
- **Word Clouds**: Visual representation of key terms
- **Sentiment Charts**: Emotional content visualization
- **Comparison Views**: Side-by-side document analysis
- **Export Options**: PDF reports and CSV data downloads

## 🔧 API Documentation

### Authentication Endpoints
```
POST /auth/register    # User registration
POST /auth/login       # User login
POST /auth/logout      # User logout
```

### Document Endpoints
```
GET    /documents              # List user documents
POST   /documents/upload       # Upload documents
GET    /documents/:id          # Get document details
PUT    /documents/:id          # Update document metadata
DELETE /documents/:id          # Delete document
POST   /documents/:id/process  # Trigger analysis
```

### Analytics Endpoints
```
GET  /analytics              # List analyses
GET  /analytics/:id          # Get analysis results
POST /analytics/:id/export   # Export analysis data
GET  /analytics/compare      # Compare documents
```

## 🚀 Deployment

### Production Setup

1. **Environment Configuration**
```bash
NODE_ENV=production
MONGODB_URI=mongodb://your-production-server:27017/document-analytics
SESSION_SECRET=your-super-secure-production-secret
```

2. **Process Management**
```bash
# Using PM2
npm install -g pm2
pm2 start app.js --name "document-analytics"
pm2 startup
pm2 save
```

3. **Reverse Proxy (Nginx)**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Docker Deployment

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/document-analytics
    depends_on:
      - mongo
  
  mongo:
    image: mongo:4.4
    volumes:
      - mongodb_data:/data/db
    
volumes:
  mongodb_data:
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:unit
npm run test:integration
npm run test:e2e

# Generate coverage report
npm run test:coverage
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow ESLint configuration
- Write tests for new features
- Update documentation for API changes
- Use conventional commit messages

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` directory for detailed guides
- **Issues**: Report bugs on GitHub Issues
- **Email**: support@documentanalytics.com
- **Discord**: Join our community server

## 🙏 Acknowledgments

- [Natural](https://github.com/NaturalNode/natural) for NLP processing
- [Sentiment](https://github.com/thisandagain/sentiment) for sentiment analysis
- [Compromise](https://github.com/spencermountain/compromise) for entity recognition
- [Chart.js](https://www.chartjs.org/) for data visualization
- [Bootstrap](https://getbootstrap.com/) for responsive design

---

**Built with ❤️ for document analysis and insights**