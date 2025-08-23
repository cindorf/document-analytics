/**
 * ===========================================================================
 * DASHBOARD.JS - Main Dashboard Routes for Document Analytics Platform
 * ===========================================================================
 * Purpose: Comprehensive dashboard functionality with file upload, document management, 
 *          text analysis, and document similarity features
 * Main Routes:
 * - GET /dashboard - Main dashboard with statistics and recent documents
 * - GET /dashboard/upload - File upload page
 * - POST /dashboard/upload - Handle file upload and processing
 * - GET /dashboard/documents - Paginated document list
 * - GET /dashboard/document/:id - Individual document details
 * - DELETE /dashboard/document/:id - Delete document and file
 * - GET /dashboard/document/:id/download - Download original file
 * - GET /dashboard/document/:id/similarity - Document similarity analysis
 * - GET /dashboard/similarity/matrix - Bulk similarity analysis
 * - POST /dashboard/document/:id/reprocess - Reprocess document with updated analysis
 * Key Features:
 * - File upload with validation (PDF, DOCX, TXT up to 10MB)
 * - Background document processing with text extraction
 * - Enhanced text analysis (sentiment, keywords, readability, categorization)
 * - Document similarity analysis using custom algorithms
 * - User authentication middleware for all routes
 * - Comprehensive error handling and debugging
 * Dependencies: Express Router, Multer, Document/User models, Text analysis utilities
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

const DocumentSimilarityAnalyzer = require('../utils/documentSimilarityAnalyzer');
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const Document = require('../models/Document');
const TextExtractor = require('../utils/textExtractor');
const EnhancedTextAnalyzer = require('../utils/enhancedTextAnalyzer');
const router = express.Router();

// ADD THIS TEST CODE TEMPORARILY
console.log('🔧 Testing DocumentSimilarityAnalyzer import...');
try {
  const testAnalyzer = require('../utils/documentSimilarityAnalyzer');
  console.log('✅ DocumentSimilarityAnalyzer imported successfully');
  console.log('✅ Available methods:', Object.getOwnPropertyNames(testAnalyzer));
} catch (error) {
  console.log('❌ Failed to import DocumentSimilarityAnalyzer:', error.message);
  console.log('❌ Full error:', error);
}

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = 'uploads';
    try {
      await fs.access(uploadDir);
    } catch {
      await fs.mkdir(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${timestamp}-${sanitizedName}`);
  }
});

// Debug: Log when routes are loaded
console.log('Dashboard routes loaded - similarity route available at: GET /dashboard/document/:id/similarity');

// Document similarity analysis
router.get('/document/:id/similarity', async (req, res) => {
  try {
    console.log('=== SIMILARITY ROUTE CALLED ===');
    console.log('Document ID:', req.params.id);
    console.log('User ID:', req.session.userId);
    console.log('Full URL:', req.originalUrl);
    
    const targetDocument = await Document.findOne({ 
      _id: req.params.id, 
      uploadedBy: req.session.userId 
    });

    if (!targetDocument) {
      console.log('ERROR: Target document not found');
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    console.log('Target document found:', targetDocument.title);

    // Get all other documents by the same user
    const allDocuments = await Document.find({ 
      uploadedBy: req.session.userId,
      status: 'completed'
    });

    console.log('Found', allDocuments.length, 'total documents for user');

    if (allDocuments.length < 2) {
      console.log('Not enough documents for similarity analysis');
      return res.json({ 
        success: true, 
        similarities: [],
        message: 'Need at least 2 documents to perform similarity analysis'
      });
    }

    // Calculate similarities
    console.log('Calculating similarities...');
    const similarities = DocumentSimilarityAnalyzer.findSimilarDocuments(
      targetDocument, 
      allDocuments, 
      0.05 // Low threshold to show more results
    );

    console.log('Found', similarities.length, 'similar documents');

    // Enhanced categorization
    const enhancedCategory = DocumentSimilarityAnalyzer.enhancedCategorization(targetDocument);

    const response = {
      success: true,
      targetDocument: {
        _id: targetDocument._id,
        title: targetDocument.title,
        category: targetDocument.analysis?.category?.primary || 'Unknown'
      },
      similarities: similarities.slice(0, 10), // Top 10 similar documents
      enhancedCategory: enhancedCategory,
      totalDocuments: allDocuments.length
    };

    console.log('Sending response with', response.similarities.length, 'similarities');
    res.json(response);

  } catch (error) {
    console.error('=== SIMILARITY ROUTE ERROR ===');
    console.error('Error details:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ 
      success: false, 
      message: 'An error occurred during similarity analysis: ' + error.message 
    });
  }
});
console.log('✅ Similarity route defined for pattern: /document/:id/similarity');

// Bulk similarity analysis for all documents
router.get('/similarity/matrix', async (req, res) => {
  try {
    const documents = await Document.find({ 
      uploadedBy: req.session.userId,
      status: 'completed'
    }).limit(20); // Limit to prevent performance issues

    if (documents.length < 2) {
      return res.json({ 
        success: true, 
        matrix: [],
        message: 'Need at least 2 documents to create similarity matrix'
      });
    }

    const matrix = [];
    
    // Calculate similarity between all document pairs
    for (let i = 0; i < documents.length; i++) {
      for (let j = i + 1; j < documents.length; j++) {
        const similarity = DocumentSimilarityAnalyzer.calculateSimilarity(documents[i], documents[j]);
        
        if (similarity.overall > 0.1) { // Only include meaningful similarities
          matrix.push({
            doc1: {
              _id: documents[i]._id,
              title: documents[i].title,
              category: documents[i].analysis?.category?.primary || 'Unknown'
            },
            doc2: {
              _id: documents[j]._id,
              title: documents[j].title,
              category: documents[j].analysis?.category?.primary || 'Unknown'
            },
            similarity: similarity
          });
        }
      }
    }

    // Sort by similarity score
    matrix.sort((a, b) => b.similarity.overall - a.similarity.overall);

    res.json({
      success: true,
      matrix: matrix.slice(0, 50), // Top 50 pairs
      totalDocuments: documents.length,
      totalPairs: matrix.length
    });

  } catch (error) {
    console.error('Similarity matrix error:', error);
    res.status(500).json({ success: false, message: 'An error occurred during similarity matrix calculation' });
  }
});

// Reprocess document with enhanced analytics
router.post('/document/:id/reprocess', async (req, res) => {
  try {
    const document = await Document.findOne({ 
      _id: req.params.id, 
      uploadedBy: req.session.userId 
    });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Reprocess with enhanced analytics
    if (document.extractedText) {
      const analysis = EnhancedTextAnalyzer.analyzeText(document.extractedText);
      
      await Document.findByIdAndUpdate(req.params.id, {
        'analysis.wordCount': analysis.wordCount,
        'analysis.characterCount': analysis.characterCount,
        'analysis.readingTime': analysis.readingTime,
        'analysis.sentenceCount': analysis.sentenceCount,
        'analysis.paragraphCount': analysis.paragraphCount,
        'analysis.averageWordsPerSentence': analysis.averageWordsPerSentence,
        'analysis.averageSentencesPerParagraph': analysis.averageSentencesPerParagraph,
        'analysis.sentiment.score': analysis.sentiment.score,
        'analysis.sentiment.label': analysis.sentiment.label,
        'analysis.keywords': analysis.keywords,
        'analysis.wordFrequency': analysis.wordFrequency,
        'analysis.readability': analysis.readability,
        'analysis.category': analysis.category,
        'analysis.namedEntities': analysis.namedEntities,
        updatedAt: new Date()
      });

      res.json({ success: true, message: 'Document reprocessed successfully' });
    } else {
      res.json({ success: false, message: 'No extracted text available for reprocessing' });
    }
  } catch (error) {
    console.error('Reprocess error:', error);
    res.status(500).json({ success: false, message: 'An error occurred during reprocessing' });
  }
});
  
// Document details view
router.get('/document/:id', async (req, res) => {
  try {
    const document = await Document.findOne({ 
      _id: req.params.id, 
      uploadedBy: req.session.userId 
    });

    if (!document) {
      return res.status(404).render('error', { 
        user: { username: req.session.username },
        error: 'Document not found',
        message: 'The document you requested does not exist or you do not have permission to view it.'
      });
    }

    res.render('document-details', { 
      user: { username: req.session.username },
      document
    });
  } catch (error) {
    console.error('Document details error:', error);
    res.status(500).render('error', { 
      user: { username: req.session.username },
      error: 'Server Error',
      message: 'An error occurred while loading the document.'
    });
  }
});

// Delete document
router.delete('/document/:id', async (req, res) => {
  try {
    const document = await Document.findOne({ 
      _id: req.params.id, 
      uploadedBy: req.session.userId 
    });

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Delete the file from filesystem
    const fs = require('fs').promises;
    try {
      await fs.unlink(document.filePath);
    } catch (fileError) {
      console.error('Error deleting file:', fileError);
    }

    // Delete from database
    await Document.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ success: false, message: 'An error occurred while deleting the document' });
  }
});

// Download document
router.get('/document/:id/download', async (req, res) => {
  try {
    const document = await Document.findOne({ 
      _id: req.params.id, 
      uploadedBy: req.session.userId 
    });

    if (!document) {
      return res.status(404).send('Document not found');
    }

    const fs = require('fs');
    if (!fs.existsSync(document.filePath)) {
      return res.status(404).send('File not found on server');
    }

    res.download(document.filePath, document.originalName);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).send('An error occurred while downloading the document');
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOCX, and TXT files are allowed.'), false);
  }
};

// Multer upload configuration
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 // 10MB default
  }
});

// Authentication middleware
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect('/auth/login');
  }
  next();
};

// Apply auth middleware to all dashboard routes
router.use(requireAuth);

// Dashboard home
router.get('/', async (req, res) => {
  try {
    const documents = await Document.find({ uploadedBy: req.session.userId })
      .sort({ createdAt: -1 })
      .limit(10);

    // Calculate total words with better error handling
    let totalWords = 0;
    try {
      const allDocs = await Document.find({ 
        uploadedBy: req.session.userId,
        'analysis.wordCount': { $exists: true, $ne: null }
      });
      
      totalWords = allDocs.reduce((sum, doc) => {
        return sum + (doc.analysis?.wordCount || 0);
      }, 0);
      
      console.log('Documents for word count:', allDocs.length);
      console.log('Individual word counts:', allDocs.map(doc => doc.analysis?.wordCount));
      console.log('Calculated total:', totalWords);
      
    } catch (aggError) {
      console.error('Word count calculation error:', aggError);
      totalWords = 0;
    }

    const stats = {
      totalDocuments: await Document.countDocuments({ uploadedBy: req.session.userId }),
      totalWords: totalWords,
      recentUploads: documents.length
    };

    console.log('Final dashboard stats:', stats);

    res.render('dashboard', { 
      user: { username: req.session.username },
      documents,
      stats
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.render('dashboard', { 
      user: { username: req.session.username },
      documents: [],
      stats: { totalDocuments: 0, totalWords: 0, recentUploads: 0 },
      error: 'Error loading dashboard'
    });
  }
});

// Upload page
router.get('/upload', (req, res) => {
  res.render('upload', { 
    user: { username: req.session.username },
    success: null,
    error: null
  });
});

// Upload POST - Handle file upload and processing
router.post('/upload', upload.single('document'), async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.render('upload', { 
        user: { username: req.session.username },
        success: null,
        error: 'No file uploaded. Please select a file.'
      });
    }

    // Check if title was provided
    if (!req.body.title || req.body.title.trim().length === 0) {
      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(console.error);
      return res.render('upload', { 
        user: { username: req.session.username },
        success: null,
        error: 'Document title is required.'
      });
    }

    // Create document record
    const document = new Document({
      title: req.body.title.trim(),
      filename: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.session.userId,
      status: 'processing'
    });

    await document.save();

    // Process document in background
    processDocument(document._id, req.file.path, req.file.mimetype)
      .catch(error => {
        console.error('Background processing error:', error);
      });

    res.render('upload', { 
      user: { username: req.session.username },
      success: 'Document uploaded successfully! Processing has started.',
      error: null
    });

  } catch (error) {
    console.error('Upload error:', error);
    
    // Clean up uploaded file if it exists
    if (req.file) {
      await fs.unlink(req.file.path).catch(console.error);
    }

    let errorMessage = 'Upload failed. Please try again.';
    if (error.code === 'LIMIT_FILE_SIZE') {
      errorMessage = 'File too large. Maximum size is 10MB.';
    } else if (error.message.includes('Invalid file type')) {
      errorMessage = error.message;
    }

    res.render('upload', { 
      user: { username: req.session.username },
      success: null,
      error: errorMessage
    });
  }
});

// Background document processing function
async function processDocument(documentId, filePath, mimeType) {
  try {
    console.log(`Processing document ${documentId}...`);
    
    // Extract text
    const extractedText = await TextExtractor.extractText(filePath, mimeType);
    
    // Enhanced analysis
    const analysis = EnhancedTextAnalyzer.analyzeText(extractedText);

    // Update document with enhanced results
    await Document.findByIdAndUpdate(documentId, {
      extractedText: extractedText,
      'analysis.wordCount': analysis.wordCount,
      'analysis.characterCount': analysis.characterCount,
      'analysis.readingTime': analysis.readingTime,
      'analysis.sentenceCount': analysis.sentenceCount,
      'analysis.paragraphCount': analysis.paragraphCount,
      'analysis.averageWordsPerSentence': analysis.averageWordsPerSentence,
      'analysis.averageSentencesPerParagraph': analysis.averageSentencesPerParagraph,
      'analysis.sentiment.score': analysis.sentiment.score,
      'analysis.sentiment.label': analysis.sentiment.label,
      'analysis.keywords': analysis.keywords,
      'analysis.wordFrequency': analysis.wordFrequency,
      'analysis.readability': analysis.readability,
      'analysis.category': analysis.category,
      'analysis.namedEntities': analysis.namedEntities,
      status: 'completed',
      updatedAt: new Date()
    });

    console.log(`✅ Document ${documentId} processed successfully`);
    
  } catch (error) {
    console.error(`❌ Processing failed for document ${documentId}:`, error);
    
    // Update document status to error
    await Document.findByIdAndUpdate(documentId, {
      status: 'error',
      updatedAt: new Date()
    }).catch(console.error);
  }
}

// Documents list
router.get('/documents', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const documents = await Document.find({ uploadedBy: req.session.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Document.countDocuments({ uploadedBy: req.session.userId });
    const totalPages = Math.ceil(total / limit);

    res.render('documents', {
      user: { username: req.session.username },
      documents,
      currentPage: page,
      totalPages,
      total
    });
  } catch (error) {
    console.error('Documents error:', error);
    res.render('documents', {
      user: { username: req.session.username },
      documents: [],
      currentPage: 1,
      totalPages: 1,
      total: 0,
      error: 'Error loading documents'
    });
  }
});

// Debug route to check document processing (temporary)
router.get('/debug', async (req, res) => {
  try {
    const documents = await Document.find({ uploadedBy: req.session.userId });
    res.json({
      total: documents.length,
      documents: documents.map(doc => ({
        title: doc.title,
        status: doc.status,
        wordCount: doc.analysis.wordCount,
        hasText: !!doc.extractedText,
        textLength: doc.extractedText ? doc.extractedText.length : 0,
        sentiment: doc.analysis.sentiment,
        keywords: doc.analysis.keywords
      }))
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

// Debug route to check document analysis structure
router.get('/document/:id/debug', async (req, res) => {
  try {
    const document = await Document.findOne({ 
      _id: req.params.id, 
      uploadedBy: req.session.userId 
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({
      documentId: document._id,
      status: document.status,
      hasAnalysis: !!document.analysis,
      analysisStructure: document.analysis ? Object.keys(document.analysis) : [],
      hasWordFrequency: !!(document.analysis && document.analysis.wordFrequency),
      wordFrequencyStructure: document.analysis?.wordFrequency ? Object.keys(document.analysis.wordFrequency) : [],
      hasTopWords: !!(document.analysis?.wordFrequency?.topWords),
      topWordsCount: document.analysis?.wordFrequency?.topWords?.length || 0,
      sampleTopWords: document.analysis?.wordFrequency?.topWords?.slice(0, 3) || [],
      hasKeywords: !!(document.analysis && document.analysis.keywords),
      keywordsCount: document.analysis?.keywords?.length || 0,
      sampleKeywords: document.analysis?.keywords?.slice(0, 5) || []
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Document similarity page
router.get('/similarity/page', async (req, res) => {
  try {
    res.render('document-similarity', { 
      user: { username: req.session.username }
    });
  } catch (error) {
    console.error('Similarity page error:', error);
    res.status(500).render('error', { 
      user: { username: req.session.username },
      error: 'Server Error',
      message: 'An error occurred while loading the similarity page.'
    });
  }
});

// Debug: List all registered routes
console.log('📋 All registered routes:');
router.stack.forEach((layer, index) => {
  if (layer.route) {
    const methods = Object.keys(layer.route.methods).join(', ').toUpperCase();
    console.log(`  ${index + 1}. ${methods} ${layer.route.path}`);
  }
});

// Temporary debug route - add this anywhere in your routes file
router.get('/document/:id/similarity-debug', async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    const allDocs = await Document.find({ uploadedBy: req.session.userId });
    
    res.json({
      targetDoc: {
        hasAnalysis: !!document.analysis,
        hasCategory: !!(document.analysis?.category),
        category: document.analysis?.category,
        hasWordFreq: !!(document.analysis?.wordFrequency),
        hasKeywords: !!(document.analysis?.keywords)
      },
      sampleSimilarity: allDocs.length > 1 ? 
        DocumentSimilarityAnalyzer.calculateSimilarity(document, allDocs[1]) : null
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

module.exports = router;