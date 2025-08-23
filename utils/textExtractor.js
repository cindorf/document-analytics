/**
 * ===========================================================================
 * TEXTEXTRACTOR.JS - Multi-format Text Extraction Utility
 * ===========================================================================
 * Purpose: Extract and analyze text content from PDF, DOCX, and TXT files
 * Supported File Types:
 * - PDF: Uses pdf-parse to extract text from PDF documents
 * - DOCX: Uses mammoth to extract text from Word documents  
 * - TXT: Direct file system reading with UTF-8 encoding
 * Key Methods:
 * - extractText(filePath, mimeType): Main extraction method with error handling
 * - extractFromPDF/DOCX/TXT: Format-specific extraction methods
 * - analyzeText(text): Basic text analysis (word count, reading time, keywords)
 * - extractKeywords(text): Frequency-based keyword extraction with stop words
 * - analyzeSentiment(text): Simple sentiment analysis using word lists
 * Features:
 * - Comprehensive error handling for each file type
 * - Empty document detection
 * - Stop word filtering for keyword extraction
 * - Configurable keyword limits via environment variables
 * - Basic sentiment scoring (-1 to 1 range)
 * Dependencies: fs/promises, pdf-parse, mammoth
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

const fs = require('fs').promises;
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
class TextExtractor {
  
  /**
   * Extract text based on file type
   * @param {string} filePath - Path to the uploaded file
   * @param {string} mimeType - MIME type of the file
   * @returns {Promise<string>} Extracted text content
   */
  static async extractText(filePath, mimeType) {
    try {
      switch (mimeType) {
        case 'application/pdf':
          return await this.extractFromPDF(filePath);
        
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          return await this.extractFromDOCX(filePath);
        
        case 'text/plain':
          return await this.extractFromTXT(filePath);
        
        default:
          throw new Error(`Unsupported file type: ${mimeType}`);
      }
    } catch (error) {
      console.error('Text extraction error:', error);
      throw new Error(`Failed to extract text: ${error.message}`);
    }
  }

  /**
   * Extract text from PDF files
   */
  static async extractFromPDF(filePath) {
    try {
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdfParse(dataBuffer);
      
      if (!data.text || data.text.trim().length === 0) {
        throw new Error('PDF appears to be empty or image-based (no extractable text)');
      }
      
      return data.text.trim();
    } catch (error) {
      throw new Error(`PDF extraction failed: ${error.message}`);
    }
  }

  /**
   * Extract text from DOCX files
   */
  static async extractFromDOCX(filePath) {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      
      if (!result.value || result.value.trim().length === 0) {
        throw new Error('DOCX appears to be empty');
      }
      
      // Log any warnings from mammoth
      if (result.messages && result.messages.length > 0) {
        console.log('DOCX extraction warnings:', result.messages);
      }
      
      return result.value.trim();
    } catch (error) {
      throw new Error(`DOCX extraction failed: ${error.message}`);
    }
  }

  /**
   * Extract text from TXT files
   */
  static async extractFromTXT(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf8');
      
      if (!content || content.trim().length === 0) {
        throw new Error('Text file appears to be empty');
      }
      
      return content.trim();
    } catch (error) {
      throw new Error(`TXT extraction failed: ${error.message}`);
    }
  }

  /**
   * Basic text analysis
   * @param {string} text - The extracted text
   * @returns {Object} Analysis results
   */
  static analyzeText(text) {
    if (!text || typeof text !== 'string') {
      return {
        wordCount: 0,
        characterCount: 0,
        readingTime: 0,
        keywords: []
      };
    }

    // Word count (split by whitespace and filter out empty strings)
    const words = text.split(/\s+/).filter(word => word.length > 0);
    const wordCount = words.length;

    // Character count (excluding spaces)
    const characterCount = text.replace(/\s/g, '').length;

    // Reading time (average 200 words per minute)
    const readingTime = Math.ceil(wordCount / 200);

    // Basic keyword extraction (simple frequency analysis)
    const keywords = this.extractKeywords(text);

    return {
      wordCount,
      characterCount,
      readingTime,
      keywords
    };
  }

  /**
   * Extract keywords using simple frequency analysis
   * @param {string} text - The text to analyze
   * @returns {Array<string>} Array of keywords
   */
  static extractKeywords(text) {
    // Common stop words to filter out
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
      'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
      'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
      'can', 'shall', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it',
      'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'its', 'our',
      'their', 'what', 'where', 'when', 'why', 'how', 'which', 'who', 'whom'
    ]);

    // Extract words and count frequency
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '') // Remove punctuation
      .split(/\s+/)
      .filter(word => 
        word.length >= 3 && // Minimum word length
        !stopWords.has(word) && // Not a stop word
        !/^\d+$/.test(word) // Not just numbers
      );

    // Count frequency
    const wordFreq = {};
    words.forEach(word => {
      wordFreq[word] = (wordFreq[word] || 0) + 1;
    });

    // Sort by frequency and return top keywords
    const maxKeywords = parseInt(process.env.MAX_KEYWORDS) || 20;
    return Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, maxKeywords)
      .map(([word]) => word);
  }

  /**
   * Basic sentiment analysis (simple approach)
   * @param {string} text - The text to analyze
   * @returns {Object} Sentiment score and label
   */
  static analyzeSentiment(text) {
    // Simple sentiment word lists
    const positiveWords = new Set([
      'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'perfect',
      'love', 'like', 'enjoy', 'happy', 'pleased', 'satisfied', 'success', 'successful',
      'positive', 'beneficial', 'advantage', 'improve', 'better', 'best', 'outstanding'
    ]);

    const negativeWords = new Set([
      'bad', 'terrible', 'awful', 'horrible', 'worst', 'hate', 'dislike', 'sad',
      'angry', 'disappointed', 'frustrated', 'problem', 'issue', 'error', 'fail',
      'failure', 'negative', 'difficult', 'hard', 'impossible', 'wrong', 'poor'
    ]);

    const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
    
    let positiveCount = 0;
    let negativeCount = 0;

    words.forEach(word => {
      if (positiveWords.has(word)) positiveCount++;
      if (negativeWords.has(word)) negativeCount++;
    });

    const totalSentimentWords = positiveCount + negativeCount;
    
    if (totalSentimentWords === 0) {
      return { score: 0, label: 'neutral' };
    }

    // Calculate sentiment score (-1 to 1)
    const score = (positiveCount - negativeCount) / totalSentimentWords;
    
    // Determine label
    let label = 'neutral';
    if (score > 0.1) label = 'positive';
    else if (score < -0.1) label = 'negative';

    return { score: Math.round(score * 100) / 100, label };
  }
}

module.exports = TextExtractor;