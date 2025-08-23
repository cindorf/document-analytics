/**
 * ===========================================================================
 * DOCUMENTSIMILARITYANALYZER.JS - Advanced Document Similarity Engine
 * ===========================================================================
 * Purpose: Multi-metric document similarity analysis and categorization system
 * Similarity Algorithms:
 * - Cosine Similarity: Vector-based comparison using word frequency
 * - Jaccard Similarity: Set intersection over union for unique words
 * - Semantic Similarity: Keywords and named entities comparison
 * - Category Similarity: Document type matching with related categories
 * - Readability Similarity: Flesch reading ease score comparison
 * Key Methods:
 * - calculateSimilarity(doc1, doc2): Complete similarity analysis
 * - findSimilarDocuments(targetDoc, allDocs, threshold): Find matching documents
 * - enhancedCategorization(document): Advanced document classification
 * - calculateOverallSimilarity(metrics): Weighted average calculation
 * Features:
 * - Weighted overall similarity scoring (configurable weights)
 * - Shared element identification (keywords, entities, categories)
 * - Recommendation levels (high/medium/low/none)
 * - Enhanced categorization with confidence scoring and indicators
 * - Support for 6 document categories with related category mapping
 * Categories Supported:
 * - Technical Documentation, Business Document, Academic Paper
 * - Legal Document, Creative Writing, Educational Content
 * Dependencies: None (pure JavaScript implementation)
 * Author: Generated for Document Analytics Platform
 * Date: 7/25/2025
 * ===========================================================================
 */

class DocumentSimilarityAnalyzer {

  /**
   * Calculate similarity between two documents using multiple metrics
   * @param {Object} doc1 - First document with analysis data
   * @param {Object} doc2 - Second document with analysis data
   * @returns {Object} Similarity scores and metrics
   */
  static calculateSimilarity(doc1, doc2) {
    const results = {
      documentIds: [doc1._id, doc2._id],
      documentTitles: [doc1.title, doc2.title],
      overall: 0,
      metrics: {
        cosine: 0,
        jaccard: 0,
        semantic: 0,
        category: 0,
        readability: 0
      },
      sharedElements: {
        keywords: [],
        entities: [],
        categories: []
      },
      recommendation: 'low'
    };

    try {
      // 1. Cosine Similarity (based on word frequency)
      results.metrics.cosine = this.calculateCosineSimilarity(doc1, doc2);

      // 2. Jaccard Similarity (based on unique words)
      results.metrics.jaccard = this.calculateJaccardSimilarity(doc1, doc2);

      // 3. Semantic Similarity (based on keywords and entities)
      results.metrics.semantic = this.calculateSemanticSimilarity(doc1, doc2);

      // 4. Category Similarity
      results.metrics.category = this.calculateCategorySimilarity(doc1, doc2);

      // 5. Readability Similarity
      results.metrics.readability = this.calculateReadabilitySimilarity(doc1, doc2);

      // Calculate overall similarity (weighted average)
      results.overall = this.calculateOverallSimilarity(results.metrics);

      // Find shared elements
      results.sharedElements = this.findSharedElements(doc1, doc2);

      // Generate recommendation
      results.recommendation = this.generateRecommendation(results.overall);

      return results;

    } catch (error) {
      console.error('Similarity calculation error:', error);
      return results;
    }
  }

  /**
   * Calculate cosine similarity based on word frequency vectors
   */
  static calculateCosineSimilarity(doc1, doc2) {
    const freq1 = this.getWordFrequencyVector(doc1);
    const freq2 = this.getWordFrequencyVector(doc2);

    if (!freq1 || !freq2 || Object.keys(freq1).length === 0 || Object.keys(freq2).length === 0) {
      return 0;
    }

    // Get all unique words
    const allWords = new Set([...Object.keys(freq1), ...Object.keys(freq2)]);
    
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    for (const word of allWords) {
      const freq1Val = freq1[word] || 0;
      const freq2Val = freq2[word] || 0;
      
      dotProduct += freq1Val * freq2Val;
      magnitude1 += freq1Val * freq1Val;
      magnitude2 += freq2Val * freq2Val;
    }

    if (magnitude1 === 0 || magnitude2 === 0) return 0;

    return dotProduct / (Math.sqrt(magnitude1) * Math.sqrt(magnitude2));
  }

  /**
   * Calculate Jaccard similarity (intersection over union)
   */
  static calculateJaccardSimilarity(doc1, doc2) {
    const words1 = this.getUniqueWords(doc1);
    const words2 = this.getUniqueWords(doc2);

    if (words1.size === 0 && words2.size === 0) return 1;
    if (words1.size === 0 || words2.size === 0) return 0;

    const intersection = new Set([...words1].filter(word => words2.has(word)));
    const union = new Set([...words1, ...words2]);

    return intersection.size / union.size;
  }

  /**
   * Calculate semantic similarity based on keywords and entities
   */
  static calculateSemanticSimilarity(doc1, doc2) {
    let similarity = 0;
    let components = 0;

    // Keywords similarity
    const keywordSim = this.calculateArraySimilarity(
      doc1.analysis?.keywords || [],
      doc2.analysis?.keywords || []
    );
    if (keywordSim !== null) {
      similarity += keywordSim;
      components++;
    }

    // Technology entities similarity
    const techSim = this.calculateArraySimilarity(
      doc1.analysis?.namedEntities?.technologies || [],
      doc2.analysis?.namedEntities?.technologies || []
    );
    if (techSim !== null) {
      similarity += techSim;
      components++;
    }

    // Organization entities similarity
    const orgSim = this.calculateArraySimilarity(
      doc1.analysis?.namedEntities?.organizations || [],
      doc2.analysis?.namedEntities?.organizations || []
    );
    if (orgSim !== null) {
      similarity += orgSim;
      components++;
    }

    return components > 0 ? similarity / components : 0;
  }

  /**
   * Calculate category similarity
   */
  static calculateCategorySimilarity(doc1, doc2) {
    const cat1 = doc1.analysis?.category?.primary;
    const cat2 = doc2.analysis?.category?.primary;

    if (!cat1 || !cat2) return 0;
    if (cat1 === cat2) return 1;

    // Check for related categories
    const relatedCategories = {
      'Technical Documentation': ['Educational Content', 'Business Document'],
      'Educational Content': ['Technical Documentation', 'Academic Paper'],
      'Business Document': ['Technical Documentation', 'Legal Document'],
      'Academic Paper': ['Educational Content', 'Business Document'],
      'Legal Document': ['Business Document'],
      'Creative Writing': []
    };

    const related = relatedCategories[cat1] || [];
    return related.includes(cat2) ? 0.5 : 0;
  }

  /**
   * Calculate readability similarity
   */
  static calculateReadabilitySimilarity(doc1, doc2) {
    const read1 = doc1.analysis?.readability?.fleschEase;
    const read2 = doc2.analysis?.readability?.fleschEase;

    if (read1 === undefined || read2 === undefined) return 0;

    // Normalize difference to 0-1 scale (max difference is 100)
    const difference = Math.abs(read1 - read2);
    return Math.max(0, (100 - difference) / 100);
  }

  /**
   * Calculate overall similarity (weighted average)
   */
  static calculateOverallSimilarity(metrics) {
    const weights = {
      cosine: 0.3,
      jaccard: 0.2,
      semantic: 0.3,
      category: 0.15,
      readability: 0.05
    };

    let weightedSum = 0;
    let totalWeight = 0;

    Object.entries(weights).forEach(([metric, weight]) => {
      if (metrics[metric] !== undefined && metrics[metric] !== null) {
        weightedSum += metrics[metric] * weight;
        totalWeight += weight;
      }
    });

    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  /**
   * Find shared elements between documents
   */
  static findSharedElements(doc1, doc2) {
    const shared = {
      keywords: [],
      entities: [],
      categories: []
    };

    // Shared keywords
    const keywords1 = doc1.analysis?.keywords || [];
    const keywords2 = doc2.analysis?.keywords || [];
    shared.keywords = keywords1.filter(keyword => keywords2.includes(keyword));

    // Shared entities
    const entities1 = [
      ...(doc1.analysis?.namedEntities?.technologies || []),
      ...(doc1.analysis?.namedEntities?.organizations || [])
    ];
    const entities2 = [
      ...(doc2.analysis?.namedEntities?.technologies || []),
      ...(doc2.analysis?.namedEntities?.organizations || [])
    ];
    shared.entities = entities1.filter(entity => entities2.includes(entity));

    // Shared categories
    const cat1 = doc1.analysis?.category?.primary;
    const cat2 = doc2.analysis?.category?.primary;
    if (cat1 && cat2 && cat1 === cat2) {
      shared.categories = [cat1];
    }

    return shared;
  }

  /**
   * Generate recommendation based on similarity score
   */
  static generateRecommendation(score) {
    if (score >= 0.7) return 'high';
    if (score >= 0.4) return 'medium';
    if (score >= 0.2) return 'low';
    return 'none';
  }

  /**
   * Helper: Get word frequency vector from document
   */
  static getWordFrequencyVector(doc) {
    if (!doc.analysis?.wordFrequency?.topWords) return {};

    const vector = {};
    doc.analysis.wordFrequency.topWords.forEach(wordData => {
      vector[wordData.word] = wordData.count;
    });
    return vector;
  }

  /**
   * Helper: Get unique words from document
   */
  static getUniqueWords(doc) {
    const words = new Set();
    
    // Add keywords
    if (doc.analysis?.keywords) {
      doc.analysis.keywords.forEach(keyword => words.add(keyword.toLowerCase()));
    }

    // Add top words
    if (doc.analysis?.wordFrequency?.topWords) {
      doc.analysis.wordFrequency.topWords.slice(0, 20).forEach(wordData => {
        words.add(wordData.word.toLowerCase());
      });
    }

    return words;
  }

  /**
   * Helper: Calculate similarity between two arrays
   */
  static calculateArraySimilarity(arr1, arr2) {
    if (!arr1 || !arr2 || (arr1.length === 0 && arr2.length === 0)) return null;
    if (arr1.length === 0 || arr2.length === 0) return 0;

    const set1 = new Set(arr1.map(item => item.toLowerCase()));
    const set2 = new Set(arr2.map(item => item.toLowerCase()));

    const intersection = new Set([...set1].filter(item => set2.has(item)));
    const union = new Set([...set1, ...set2]);

    return intersection.size / union.size;
  }

  /**
   * Find similar documents for a given document
   * @param {Object} targetDoc - Document to find similarities for
   * @param {Array} allDocs - Array of all documents to compare against
   * @param {number} threshold - Minimum similarity threshold (default: 0.1)
   * @returns {Array} Array of similar documents with similarity scores
   */
  static findSimilarDocuments(targetDoc, allDocs, threshold = 0.1) {
    const similarities = [];

    allDocs.forEach(doc => {
      // Don't compare document with itself
      if (doc._id.toString() === targetDoc._id.toString()) return;

      const similarity = this.calculateSimilarity(targetDoc, doc);
      
      if (similarity.overall >= threshold) {
        similarities.push({
          document: {
            _id: doc._id,
            title: doc.title,
            originalName: doc.originalName,
            createdAt: doc.createdAt,
            category: doc.analysis?.category?.primary || 'Unknown',
            wordCount: doc.analysis?.wordCount || 0
          },
          similarity: similarity
        });
      }
    });

    // Sort by similarity score (highest first)
    return similarities.sort((a, b) => b.similarity.overall - a.similarity.overall);
  }

  /**
   * Advanced document categorization with confidence scoring
   * @param {Object} document - Document with analysis data
   * @returns {Object} Enhanced categorization results
   */
  static enhancedCategorization(document) {
    if (!document.analysis) return null;

    const categories = {
      'Technical Documentation': {
        keywords: ['api', 'function', 'code', 'programming', 'software', 'technical', 'documentation', 'guide', 'tutorial', 'installation', 'configuration', 'setup', 'development', 'framework', 'library', 'database', 'server', 'client', 'algorithm', 'debug'],
        entities: ['javascript', 'python', 'java', 'react', 'node.js', 'mongodb', 'express', 'github', 'docker', 'aws'],
        weight: 0,
        indicators: []
      },
      'Business Document': {
        keywords: ['business', 'company', 'market', 'sales', 'revenue', 'profit', 'strategy', 'management', 'customer', 'service', 'finance', 'budget', 'investment', 'growth', 'performance', 'analysis', 'report', 'metrics', 'kpi', 'roi'],
        entities: ['microsoft', 'google', 'apple', 'amazon', 'facebook', 'salesforce'],
        weight: 0,
        indicators: []
      },
      'Academic Paper': {
        keywords: ['research', 'study', 'analysis', 'methodology', 'results', 'conclusion', 'abstract', 'literature', 'references', 'hypothesis', 'experiment', 'data', 'statistical', 'significant', 'findings', 'peer', 'journal', 'citation', 'scholarly', 'academic'],
        entities: [],
        weight: 0,
        indicators: []
      },
      'Legal Document': {
        keywords: ['legal', 'law', 'contract', 'agreement', 'terms', 'conditions', 'clause', 'liability', 'rights', 'obligations', 'court', 'judge', 'attorney', 'lawyer', 'statute', 'regulation', 'compliance', 'policy', 'procedure', 'jurisdiction'],
        entities: [],
        weight: 0,
        indicators: []
      },
      'Creative Writing': {
        keywords: ['story', 'character', 'plot', 'narrative', 'creative', 'fiction', 'novel', 'chapter', 'scene', 'dialogue', 'protagonist', 'antagonist', 'setting', 'theme', 'imagery', 'metaphor', 'poetry', 'verse', 'prose', 'literature'],
        entities: [],
        weight: 0,
        indicators: []
      },
      'Educational Content': {
        keywords: ['learn', 'education', 'teaching', 'lesson', 'course', 'student', 'knowledge', 'skill', 'training', 'instruction', 'curriculum', 'syllabus', 'assignment', 'homework', 'exam', 'test', 'grade', 'classroom', 'university', 'college'],
        entities: [],
        weight: 0,
        indicators: []
      }
    };

    const text = (document.extractedText || '').toLowerCase();
    
    // Calculate weights for each category
    Object.keys(categories).forEach(categoryName => {
      const category = categories[categoryName];
      
      // Keyword matching
      category.keywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'g');
        const matches = (text.match(regex) || []).length;
        if (matches > 0) {
          category.weight += matches;
          category.indicators.push(`${keyword} (${matches}x)`);
        }
      });

      // Entity matching
      if (document.analysis.namedEntities) {
        const allEntities = [
          ...(document.analysis.namedEntities.technologies || []),
          ...(document.analysis.namedEntities.organizations || [])
        ].map(entity => entity.toLowerCase());

        category.entities.forEach(entity => {
          if (allEntities.includes(entity.toLowerCase())) {
            category.weight += 5; // Entities have higher weight
            category.indicators.push(`Entity: ${entity}`);
          }
        });
      }

      // Readability indicators
      if (document.analysis.readability) {
        const fleschEase = document.analysis.readability.fleschEase;
        
        if (categoryName === 'Academic Paper' && fleschEase < 50) {
          category.weight += 2;
          category.indicators.push('Complex readability (academic style)');
        } else if (categoryName === 'Educational Content' && fleschEase > 60) {
          category.weight += 2;
          category.indicators.push('Accessible readability (educational style)');
        }
      }
    });

    // Find best matches
    const sortedCategories = Object.entries(categories)
      .map(([name, data]) => ({
        name,
        weight: data.weight,
        confidence: this.calculateCategoryConfidence(data.weight, text.split(/\s+/).length),
        indicators: data.indicators
      }))
      .sort((a, b) => b.weight - a.weight);

    return {
      primary: sortedCategories[0],
      secondary: sortedCategories[1],
      all: sortedCategories,
      totalIndicators: sortedCategories.reduce((sum, cat) => sum + cat.indicators.length, 0)
    };
  }

  /**
   * Calculate category confidence score
   */
  static calculateCategoryConfidence(weight, documentLength) {
    if (weight === 0) return 0;
    
    // Normalize by document length and scale to percentage
    const normalizedWeight = (weight / (documentLength / 100));
    return Math.min(95, Math.round(normalizedWeight * 10));
  }
}

module.exports = DocumentSimilarityAnalyzer;