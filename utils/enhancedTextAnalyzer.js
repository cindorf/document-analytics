/**
 * ===========================================================================
 * ENHANCEDTEXTANALYZER.JS - Advanced Text Analysis Engine
 * ===========================================================================
 * Purpose: Comprehensive text analysis with readability, categorization, and NLP features
 * Analysis Features:
 * - Advanced word frequency analysis with stemming
 * - Readability metrics (Flesch Reading Ease, Flesch-Kincaid, ARI)
 * - Document categorization using keyword matching
 * - Named Entity Recognition (organizations, technologies, people, locations)
 * - Detailed text statistics (sentences, paragraphs, averages)
 * - Syllable counting for readability calculations
 * Key Methods:
 * - analyzeText(text): Main comprehensive analysis method
 * - analyzeWordFrequency(text): Frequency analysis with stop word filtering
 * - analyzeReadability(text): Multiple readability metrics calculation
 * - categorizeText(text): Document classification into predefined categories
 * - extractNamedEntities(text): Basic pattern-based entity extraction
 * - getDetailedTextStats(text): Sentence and paragraph level statistics
 * Categories Supported:
 * - Technical Documentation, Business Document, Academic Paper
 * - Legal Document, Creative Writing, Educational Content
 * Dependencies: TextExtractor utility for basic analysis
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

const TextExtractor = require('./textExtractor');
class EnhancedTextAnalyzer {

  /**
   * Comprehensive text analysis
   * @param {string} text - The text to analyze
   * @returns {Object} Complete analysis results
   */
  static analyzeText(text) {
    if (!text || typeof text !== 'string') {
      return this.getEmptyAnalysis();
    }

    // Basic analysis (existing)
    const basicAnalysis = TextExtractor.analyzeText(text);
    const sentiment = TextExtractor.analyzeSentiment(text);

    // Enhanced analysis
    const wordFrequency = this.analyzeWordFrequency(text);
    const readability = this.analyzeReadability(text);
    const textStats = this.getDetailedTextStats(text);
    const categorization = this.categorizeText(text);

    return {
      // Basic stats
      wordCount: basicAnalysis.wordCount,
      characterCount: basicAnalysis.characterCount,
      readingTime: basicAnalysis.readingTime,
      
      // Enhanced stats
      sentenceCount: textStats.sentenceCount,
      paragraphCount: textStats.paragraphCount,
      averageWordsPerSentence: textStats.averageWordsPerSentence,
      averageSentencesPerParagraph: textStats.averageSentencesPerParagraph,
      
      // Sentiment analysis
      sentiment: sentiment,
      
      // Keywords and frequency
      keywords: basicAnalysis.keywords,
      wordFrequency: wordFrequency,
      
      // Readability analysis
      readability: readability,
      
      // Document categorization
      category: categorization,
      
      // Named entities (placeholder for now)
      namedEntities: this.extractNamedEntities(text)
    };
  }

  /**
   * Analyze word frequency with stemming and filtering
   */
  static analyzeWordFrequency(text) {
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
      'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
      'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
      'can', 'shall', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it',
      'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'its', 'our',
      'their', 'what', 'where', 'when', 'why', 'how', 'which', 'who', 'whom', 'just',
      'only', 'also', 'even', 'still', 'then', 'now', 'here', 'there', 'so', 'up', 'out',
      'if', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below',
      'from', 'down', 'off', 'over', 'under', 'again', 'further', 'then', 'once'
    ]);

    // Extract and clean words
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => 
        word.length >= 3 && 
        !stopWords.has(word) && 
        !/^\d+$/.test(word)
      );

    // Count frequency
    const frequency = {};
    words.forEach(word => {
      const stemmed = this.simpleStem(word);
      frequency[stemmed] = (frequency[stemmed] || 0) + 1;
    });

    // Convert to array and sort by frequency
    const sortedFrequency = Object.entries(frequency)
      .map(([word, count]) => ({
        word,
        count,
        percentage: ((count / words.length) * 100).toFixed(2)
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 50); // Top 50 words

    return {
      totalWords: words.length,
      uniqueWords: Object.keys(frequency).length,
      topWords: sortedFrequency
    };
  }

  /**
   * Simple stemming algorithm
   */
  static simpleStem(word) {
    // Basic English stemming rules
    const suffixes = [
      { pattern: /ies$/, replacement: 'y' },
      { pattern: /ied$/, replacement: 'y' },
      { pattern: /ying$/, replacement: 'y' },
      { pattern: /ing$/, replacement: '' },
      { pattern: /ed$/, replacement: '' },
      { pattern: /s$/, replacement: '' }
    ];

    let stemmed = word;
    for (const { pattern, replacement } of suffixes) {
      if (pattern.test(stemmed) && stemmed.length > 4) {
        stemmed = stemmed.replace(pattern, replacement);
        break;
      }
    }

    return stemmed;
  }

  /**
   * Readability analysis using multiple metrics
   */
  static analyzeReadability(text) {
    const sentences = this.getSentences(text);
    const words = text.split(/\s+/).filter(word => word.length > 0);
    const syllables = this.countTotalSyllables(text);

    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = syllables / words.length;

    // Flesch Reading Ease Score
    const fleschEase = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
    
    // Flesch-Kincaid Grade Level
    const fleschGrade = (0.39 * avgWordsPerSentence) + (11.8 * avgSyllablesPerWord) - 15.59;

    // Automated Readability Index
    const ari = (4.71 * (text.replace(/\s/g, '').length / words.length)) + (0.5 * avgWordsPerSentence) - 21.43;

    return {
      fleschEase: Math.round(fleschEase * 100) / 100,
      fleschGrade: Math.round(fleschGrade * 100) / 100,
      ari: Math.round(ari * 100) / 100,
      avgWordsPerSentence: Math.round(avgWordsPerSentence * 100) / 100,
      avgSyllablesPerWord: Math.round(avgSyllablesPerWord * 100) / 100,
      readingLevel: this.getReadingLevel(fleschEase),
      gradeLevel: Math.round(fleschGrade)
    };
  }

  /**
   * Get reading level description
   */
  static getReadingLevel(fleschScore) {
    if (fleschScore >= 90) return 'Very Easy';
    if (fleschScore >= 80) return 'Easy';
    if (fleschScore >= 70) return 'Fairly Easy';
    if (fleschScore >= 60) return 'Standard';
    if (fleschScore >= 50) return 'Fairly Difficult';
    if (fleschScore >= 30) return 'Difficult';
    return 'Very Difficult';
  }

  /**
   * Count syllables in text
   */
  static countTotalSyllables(text) {
    const words = text.toLowerCase().split(/\s+/);
    return words.reduce((total, word) => total + this.countSyllables(word), 0);
  }

  /**
   * Count syllables in a word
   */
  static countSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length === 0) return 0;
    
    // Count vowel groups
    const vowels = word.match(/[aeiouy]+/g);
    let syllableCount = vowels ? vowels.length : 0;
    
    // Subtract silent e
    if (word.endsWith('e')) syllableCount--;
    
    // Handle special cases
    if (syllableCount === 0) syllableCount = 1;
    
    return syllableCount;
  }

  /**
   * Get detailed text statistics
   */
  static getDetailedTextStats(text) {
    const sentences = this.getSentences(text);
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    const words = text.split(/\s+/).filter(word => word.length > 0);

    return {
      sentenceCount: sentences.length,
      paragraphCount: paragraphs.length,
      averageWordsPerSentence: sentences.length > 0 ? Math.round((words.length / sentences.length) * 100) / 100 : 0,
      averageSentencesPerParagraph: paragraphs.length > 0 ? Math.round((sentences.length / paragraphs.length) * 100) / 100 : 0,
      longestSentence: sentences.reduce((max, sentence) => {
        const wordCount = sentence.split(/\s+/).length;
        return wordCount > max.wordCount ? { text: sentence.substring(0, 100) + '...', wordCount } : max;
      }, { text: '', wordCount: 0 }),
      shortestSentence: sentences.reduce((min, sentence) => {
        const wordCount = sentence.split(/\s+/).length;
        return wordCount < min.wordCount ? { text: sentence, wordCount } : min;
      }, { text: sentences[0] || '', wordCount: sentences[0] ? sentences[0].split(/\s+/).length : 0 })
    };
  }

  /**
   * Extract sentences from text
   */
  static getSentences(text) {
    return text.split(/[.!?]+/)
      .map(sentence => sentence.trim())
      .filter(sentence => sentence.length > 0);
  }

  /**
   * Basic document categorization
   */
  static categorizeText(text) {
    const lowerText = text.toLowerCase();
    
    const categories = {
      'Technical Documentation': {
        keywords: ['api', 'function', 'code', 'programming', 'software', 'technical', 'documentation', 'guide', 'tutorial', 'installation', 'configuration', 'setup'],
        weight: 0
      },
      'Business Document': {
        keywords: ['business', 'company', 'market', 'sales', 'revenue', 'profit', 'strategy', 'management', 'customer', 'service'],
        weight: 0
      },
      'Academic Paper': {
        keywords: ['research', 'study', 'analysis', 'methodology', 'results', 'conclusion', 'abstract', 'literature', 'references', 'hypothesis'],
        weight: 0
      },
      'Legal Document': {
        keywords: ['legal', 'law', 'contract', 'agreement', 'terms', 'conditions', 'clause', 'liability', 'rights', 'obligations'],
        weight: 0
      },
      'Creative Writing': {
        keywords: ['story', 'character', 'plot', 'narrative', 'creative', 'fiction', 'novel', 'chapter', 'scene', 'dialogue'],
        weight: 0
      },
      'Educational Content': {
        keywords: ['learn', 'education', 'teaching', 'lesson', 'course', 'student', 'knowledge', 'skill', 'training', 'instruction'],
        weight: 0
      }
    };

    // Calculate weights
    Object.keys(categories).forEach(category => {
      categories[category].keywords.forEach(keyword => {
        const regex = new RegExp(keyword, 'g');
        const matches = (lowerText.match(regex) || []).length;
        categories[category].weight += matches;
      });
    });

    // Find best match
    const bestMatch = Object.entries(categories)
      .sort(([,a], [,b]) => b.weight - a.weight)[0];

    const confidence = bestMatch[1].weight > 0 ? 
      Math.min(85, Math.round((bestMatch[1].weight / (text.split(/\s+/).length / 100)) * 100)) : 0;

    return {
      primary: bestMatch[0],
      confidence: confidence,
      scores: Object.fromEntries(
        Object.entries(categories).map(([name, data]) => [name, data.weight])
      )
    };
  }

  /**
   * Basic named entity recognition (placeholder)
   */
  static extractNamedEntities(text) {
    // Simple pattern-based NER (can be enhanced with libraries later)
    const entities = {
      organizations: [],
      technologies: [],
      people: [],
      locations: []
    };

    // Technology patterns
    const techPatterns = [
      /\b(JavaScript|Python|Java|React|Node\.js|MongoDB|Express|Angular|Vue|PHP|SQL|HTML|CSS|Docker|Kubernetes|AWS|Azure|GCP)\b/gi,
      /\b(API|REST|GraphQL|JSON|XML|HTTP|HTTPS|SSL|TLS|OAuth|JWT|CORS)\b/gi
    ];

    // Organization patterns
    const orgPatterns = [
      /\b(Microsoft|Google|Apple|Amazon|Facebook|Meta|Netflix|Tesla|IBM|Oracle|Adobe|Salesforce)\b/gi,
      /\b(GitHub|GitLab|Stack Overflow|LinkedIn|Twitter|Instagram|YouTube)\b/gi
    ];

    // Extract technology terms
    techPatterns.forEach(pattern => {
      const matches = text.match(pattern) || [];
      entities.technologies.push(...matches.map(match => match.trim()));
    });

    // Extract organizations
    orgPatterns.forEach(pattern => {
      const matches = text.match(pattern) || [];
      entities.organizations.push(...matches.map(match => match.trim()));
    });

    // Remove duplicates and limit results
    Object.keys(entities).forEach(type => {
      entities[type] = [...new Set(entities[type])].slice(0, 10);
    });

    return entities;
  }

  /**
   * Empty analysis structure
   */
  static getEmptyAnalysis() {
    return {
      wordCount: 0,
      characterCount: 0,
      readingTime: 0,
      sentenceCount: 0,
      paragraphCount: 0,
      averageWordsPerSentence: 0,
      averageSentencesPerParagraph: 0,
      sentiment: { score: 0, label: 'neutral' },
      keywords: [],
      wordFrequency: { totalWords: 0, uniqueWords: 0, topWords: [] },
      readability: { fleschEase: 0, fleschGrade: 0, ari: 0, avgWordsPerSentence: 0, avgSyllablesPerWord: 0, readingLevel: 'Unknown', gradeLevel: 0 },
      category: { primary: 'Unknown', confidence: 0, scores: {} },
      namedEntities: { organizations: [], technologies: [], people: [], locations: [] }
    };
  }
}

module.exports = EnhancedTextAnalyzer;