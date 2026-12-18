import HttpErrors from 'http-errors';
import Categories from '../models/Categories.js';
import fs from 'fs/promises';
import path from 'path';
import cacheServices from '../services/cacheServices.js';

export default {
  async create(req, res, next) {
    try {
      const {name} = req.body;

      if (!name) {
        throw new HttpErrors(400, {
          errors: {
            message: 'Name is required',
          },
        });
      }

      if (!req.file) {
        throw new HttpErrors(400, {
          errors: {
            message: 'Icon is required',
          },
        });
      }

      const category = await Categories.create({
        name,
        icon: req.file.filename,
      });

      await cacheServices.deleteCacheByPattern('categories:*');

      res.status(200).json({
        message: 'Category created successfully.',
        category,
      });
    } catch (e) {
      next(e);
    }
  },

  async update(req, res, next) {
    try {
      const {id} = req.params;
      const {name} = req.body;

      const category = await Categories.findByPk(id);

      if (!category) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Category not found.',
          },
        });
      }

      const updateData = {
        name,
      };

      if (req.file) {
        updateData.icon = req.file.filename;
      }

      await category.update(updateData);

      await cacheServices.deleteCacheByPattern('categories:*');

      res.status(200).json({
        message: 'Category updated successfully.',
      });
    } catch (e) {
      next(e);
    }
  },

  async getAll(req, res, next) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 13;

      const offset = (page - 1) * limit;

      const cacheKey = `categories:all:page:${page}:limit:${limit}`;

      const cachedCategories = await cacheServices.getCache(cacheKey);

      if (cachedCategories) {
          console.log('Categories cache hit');

          return res.status(200).json(cachedCategories);
      }

      console.log('Categories cache miss');

      const {count, rows} = await Categories.findAndCountAll({
        limit,
        offset,
        order: [["id", "DESC"]],
      });

      const responseData = {
          categories: rows,
          pagination: {
              total: count,
              page,
              limit,
              totalPages: Math.ceil(count / limit),
          },
      };

      await cacheServices.setCache(cacheKey, responseData, 86400);

      res.status(200).json(responseData);
    } catch (e) {
      next(e);
    }
  },

  async getById(req, res, next) {
    try {
      const {id} = req.params;

      const cacheKey = `categories:id:${id}`;

      const cachedCategories = await cacheServices.getCache(cacheKey);

      if (cachedCategories) {
          console.log('Categories cache hit');

          return res.status(200).json(cachedCategories);
      }

      console.log('Categories cache miss');

      const category = await Categories.findByPk(id);

      if (!category) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Category not found.',
          },
        });
      }

      const responseData = { category };

      await cacheServices.setCache(cacheKey, responseData, 86400);

      res.status(200).json(responseData);
    } catch (e) {
      next(e);
    }
  },

  async delete(req, res, next) {
    try {
      const {id} = req.params;

      const category = await Categories.findByPk(id);

      if (!category) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Category not found.',
          },
        });
      }

      if (category.icon) {
        const imagePath = path.join(process.cwd(), 'public', 'media', category.icon);

        try {
          await fs.unlink(imagePath);
        } catch (e) {
          if (e.code !== 'ENOENT') {
            throw e;
          }
        }
      }

      await category.destroy();

      await cacheServices.deleteCacheByPattern('categories:*');

      res.status(200).json({
        message: 'Category deleted successfully.',
      });
    } catch (e) {
      next(e);
    }
  }
};