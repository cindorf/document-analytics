/**
 * ===========================================================================
 * DOCUMENT.JS - Document Model for Document Analytics Platform
 * ===========================================================================
 * Purpose: MongoDB schema for document storage with comprehensive text analysis data
 * Schema Fields:
 * File Metadata:
 * - title: User-provided document title (required, trimmed)
 * - filename: Generated unique filename for storage
 * - originalName: Original uploaded filename
 * - filePath: Server file system path
 * - fileSize: File size in bytes
 * - mimeType: MIME type (PDF, DOCX, TXT)
 * - uploadedBy: Reference to User model (ObjectId)
 * - extractedText: Full text content extracted from file
 * 
 * Analysis Results (comprehensive nested object):
 * - Basic statistics: word/character/sentence/paragraph counts, reading time
 * - Sentiment analysis: score and label (positive/negative/neutral)  
 * - Keywords: Array of extracted keywords
 * - Word frequency: Total/unique counts, top words with percentages
 * - Readability metrics: Flesch scores, ARI, reading level, grade level
 * - Categorization: Primary category with confidence scores
 * - Named entities: Organizations, technologies, people, locations
 * 
 * Status & Metadata:
 * - tags: User-defined tags array
 * - status: Processing status enum (processing/completed/error)
 * - createdAt/updatedAt: Timestamps with auto-update on save
 * 
 * Dependencies: Mongoose with ObjectId references
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  filename: {
    type: String,
    required: true,
  },
  originalName: {
    type: String,
    required: true,
  },
  filePath: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  extractedText: {
    type: String,
    default: "",
  },
  analysis: {
    // Basic text statistics
    wordCount: { type: Number, default: 0 },
    characterCount: { type: Number, default: 0 },
    readingTime: { type: Number, default: 0 },
    sentenceCount: { type: Number, default: 0 },
    paragraphCount: { type: Number, default: 0 },
    averageWordsPerSentence: { type: Number, default: 0 },
    averageSentencesPerParagraph: { type: Number, default: 0 },

    // Sentiment analysis
    sentiment: {
      score: { type: Number, default: 0 },
      label: { type: String, default: "neutral" },
    },

    // Keywords and frequency analysis
    keywords: [String],
    wordFrequency: {
      totalWords: { type: Number, default: 0 },
      uniqueWords: { type: Number, default: 0 },
      topWords: [
        {
          word: String,
          count: Number,
          percentage: String,
        },
      ],
    },

    // Readability analysis
    readability: {
      fleschEase: { type: Number, default: 0 },
      fleschGrade: { type: Number, default: 0 },
      ari: { type: Number, default: 0 },
      avgWordsPerSentence: { type: Number, default: 0 },
      avgSyllablesPerWord: { type: Number, default: 0 },
      readingLevel: { type: String, default: "Unknown" },
      gradeLevel: { type: Number, default: 0 },
    },

    // Document categorization
    category: {
      primary: { type: String, default: "Unknown" },
      confidence: { type: Number, default: 0 },
      scores: { type: Map, of: Number },
    },

    // Named entity recognition
    namedEntities: {
      organizations: [String],
      technologies: [String],
      people: [String],
      locations: [String],
    },
  },
  tags: [String],
  status: {
    type: String,
    enum: ["processing", "completed", "error"],
    default: "processing",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field on save
documentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Document", documentSchema);
