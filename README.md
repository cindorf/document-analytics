# Document Analytics Platform

A comprehensive web application for document upload, analysis, and management built with Node.js, Express, and MongoDB.

## Features

### 🔐 User Authentication
- Secure user registration and login
- Session management with MongoDB store
- Password hashing with bcrypt

### 📄 Document Management
- Upload documents (PDF, DOCX, TXT up to 10MB)
- View, download, and delete documents
- Document status tracking (processing/completed/error)

### 🔍 Advanced Text Analysis
- **Sentiment Analysis**: Determine document sentiment (positive/negative/neutral)
- **Keyword Extraction**: Automatically extract key terms and topics
- **Readability Metrics**: Flesch Reading Ease, Flesch-Kincaid Grade Level, ARI
- **Document Categorization**: Classify documents into types (Technical, Business, Academic, Legal, Creative, Educational)
- **Named Entity Recognition**: Extract organizations, technologies, people, and locations
- **Text Statistics**: Word count, reading time, paragraph analysis

### 📊 Document Similarity
- Compare documents using multiple algorithms:
  - Cosine similarity (vector-based)
  - Jaccard similarity (set-based)
  - Semantic similarity (keywords/entities)
  - Category similarity
  - Readability similarity
- Find similar documents with confidence scoring
- Similarity matrix for bulk analysis

### 🎯 Dashboard Features
- Statistics overview (total documents, words analyzed, recent uploads)
- Recent documents preview with analysis results
- Document list with filtering and pagination
- Responsive design with modern UI

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: bcrypt, express-session
- **File Processing**: multer, pdf-parse, mammoth
- **Frontend**: EJS templates, Bootstrap 5, Font Awesome
- **Text Analysis**: Custom algorithms with natural language processing

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/cindorf/document-analytics.git
   cd document-analytics
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.development` file:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/document-analytics
   SESSION_SECRET=your-secure-session-secret-here
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system.

5. **Run the application**
   ```bash
   npm run dev
   ```

6. **Access the application**
   Open http://localhost:3000 in your browser

## Routes Structure

### Web Routes (Browser Interface)
- `GET /` - Home page (redirects to dashboard if logged in, login if not)
- `GET /auth/login` - Login page
- `POST /auth/login` - Process login
- `GET /auth/register` - Registration page
- `POST /auth/register` - Process registration
- `POST /auth/logout` - Logout

### Dashboard Routes (Authenticated Users)
- `GET /dashboard` - Main dashboard
- `GET /dashboard/upload` - Upload page
- `POST /dashboard/upload` - Process file upload
- `GET /dashboard/documents` - Document list
- `GET /dashboard/document/:id` - Document details
- `DELETE /dashboard/document/:id` - Delete document
- `GET /dashboard/document/:id/download` - Download file
- `GET /dashboard/document/:id/similarity` - Document similarity analysis
- `POST /dashboard/document/:id/reprocess` - Reprocess document

## Project Structure

```
document-analytics-platform/
├── app.js                 # Main application file
├── package.json           # Dependencies and scripts
├── models/               # Database models
│   ├── User.js           # User model with authentication
│   └── Document.js       # Document model with analysis data
├── routes/               # Route handlers
│   ├── auth.js           # Authentication routes
│   ├── dashboard.js      # Dashboard and document routes
│   └── index.js          # Home route
├── views/                # EJS templates
│   ├── login.ejs         # Login page
│   ├── register.ejs      # Registration page
│   ├── dashboard.ejs     # Main dashboard
│   ├── upload.ejs        # File upload page
│   ├── documents.ejs     # Document list
│   └── document-details.ejs # Document details
├── utils/                # Utility modules
│   ├── textExtractor.js  # Text extraction from files
│   ├── enhancedTextAnalyzer.js # Advanced text analysis
│   └── documentSimilarityAnalyzer.js # Document comparison
├── uploads/              # File storage directory
└── config/              # Configuration files
```

## API Information

**Note**: This application uses a traditional web interface with server-side rendering (EJS templates), **not a REST API**. All interactions happen through web forms and page navigation, not API endpoints.

The application is designed as a complete web application where:
- Users interact through web pages
- Forms submit to server routes
- Pages are rendered server-side with EJS
- File uploads use multipart form data
- Document analysis happens server-side

## Development

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

### Environment Variables
- `NODE_ENV` - Environment (development/production)
- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `SESSION_SECRET` - Session encryption secret

## License

MIT License

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

*This document analytics platform provides comprehensive text analysis capabilities through an intuitive web interface, making it easy to upload, analyze, and manage documents with advanced NLP features.*