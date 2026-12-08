import HttpErrors from 'http-errors';
import Brands from '../models/Brands.js';
import path from 'path';
import fs from 'fs/promises';

export default {
  async create(req, res, next) {
    try {
      const {name} = req.body;

      if (!name) {
        throw new HttpErrors(422, {
          errors: {
            message: 'Name is required',
          },
        });
      }

      if (!req.file) {
        throw new HttpErrors(422, {
          errors: {
            message: 'Logo is required',
          },
        });
      }

      const brand = await Brands.create({
        name,
        logo: req.file.filename,
      });

      res.status(200).json({
        message: 'Brand created successfully.',
        brand,
      });
    } catch (e) {
      next(e);
    }
  },

  async update(req, res, next) {
    try {
      const {id} = req.params;
      const {name} = req.body;

      const brand = await Brands.findByPk(id);

      if (!brand) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Brand not found',
          },
        });
      }

      const updateData = {
        name,
      }

      if (req.file) {
        updateData.logo = req.file.filename;
      }

      await brand.update(updateData);

      res.status(200).json({
        message: 'Brand updated successfully.',
        brand,
      });
    } catch (e) {
      next(e);
    }
  },

  async getAll(req, res, next) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 10;

      const offset = (page - 1) * limit;

      const {count, rows} = await Brands.findAndCountAll({
        limit,
        offset,
        order: [['id', 'DESC']],
      });

      res.status(200).json({
        brands: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      });
    } catch (e) {
      next(e);
    }
  },

  async getById(req, res, next) {
    try {
      const {id} = req.params;

      const brand = await Brands.findByPk(id);

      if (!brand) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Brand not found',
          },
        });
      }

      res.status(200).json({
        brand,
      });
    } catch (e) {
      next(e);
    }
  },

  async delete(req, res, next) {
    try {
      const {id} = req.params;

      const brand = await Brands.findByPk(id);

      if (!brand) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Brand not found',
          },
        });
      }

      if (brand.logo) {
       const imagePath =  path.join(process.cwd(), 'public', 'media', brand.logo);

       try {
         await fs.unlink(imagePath);
       } catch (e) {
         if (e.code !== 'ENOENT') {
           throw e;
         }
       }
      }

      await brand.destroy();

      res.status(200).json({
        message: 'Brand deleted successfully.',
      });
    } catch (e) {
      next(e);
    }
  }
}