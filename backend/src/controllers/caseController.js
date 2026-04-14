const CaseService = require('../services/caseService');
const logger = require('../utils/logger');

class CaseController {
  async getAllCases(req, res, next) {
    try {
      const { category, minPrice, maxPrice, search, sort, page = 1, limit = 20 } = req.query;
      
      const filters = {
        category,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        search,
        sort,
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const result = await CaseService.getAllCases(filters);
      res.json(result);
    } catch (error) {
      logger.error('Error getting cases:', error);
      next(error);
    }
  }

  async getFeaturedCases(req, res, next) {
    try {
      const cases = await CaseService.getFeaturedCases();
      res.json(cases);
    } catch (error) {
      logger.error('Error getting featured cases:', error);
      next(error);
    }
  }

  async getCategories(req, res, next) {
    try {
      const categories = await CaseService.getCategories();
      res.json(categories);
    } catch (error) {
      logger.error('Error getting categories:', error);
      next(error);
    }
  }

  async getCaseById(req, res, next) {
    try {
      const { id } = req.params;
      const caseData = await CaseService.getCaseById(id);
      
      if (!caseData) {
        return res.status(404).json({ error: 'Case not found' });
      }
      
      res.json(caseData);
    } catch (error) {
      logger.error('Error getting case:', error);
      next(error);
    }
  }

  async getCaseItems(req, res, next) {
    try {
      const { id } = req.params;
      const items = await CaseService.getCaseItems(id);
      res.json(items);
    } catch (error) {
      logger.error('Error getting case items:', error);
      next(error);
    }
  }

  async openCase(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const result = await CaseService.openCase(userId, id);
      res.json(result);
    } catch (error) {
      logger.error('Error opening case:', error);
      if (error.message === 'Insufficient balance') {
        return res.status(400).json({ error: 'Insufficient balance' });
      }
      if (error.message === 'Case not found') {
        return res.status(404).json({ error: 'Case not found' });
      }
      next(error);
    }
  }

  async getUserCaseHistory(req, res, next) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20 } = req.query;

      const history = await CaseService.getUserCaseHistory(userId, {
        page: parseInt(page),
        limit: parseInt(limit)
      });
      
      res.json(history);
    } catch (error) {
      logger.error('Error getting case history:', error);
      next(error);
    }
  }

  // Admin methods
  async createCase(req, res, next) {
    try {
      const caseData = req.body;
      const newCase = await CaseService.createCase(caseData);
      res.status(201).json(newCase);
    } catch (error) {
      logger.error('Error creating case:', error);
      next(error);
    }
  }

  async updateCase(req, res, next) {
    try {
      const { id } = req.params;
      const caseData = req.body;
      
      const updatedCase = await CaseService.updateCase(id, caseData);
      res.json(updatedCase);
    } catch (error) {
      logger.error('Error updating case:', error);
      next(error);
    }
  }

  async deleteCase(req, res, next) {
    try {
      const { id } = req.params;
      await CaseService.deleteCase(id);
      res.json({ message: 'Case deleted successfully' });
    } catch (error) {
      logger.error('Error deleting case:', error);
      next(error);
    }
  }
}

module.exports = new CaseController();
