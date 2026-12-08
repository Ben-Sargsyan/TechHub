import HttpErrors from 'http-errors';
import Stores from '../models/Stores.js';
import fs from 'fs/promises';
import path from 'path';

export default {
  async create(req, res, next) {
    try {
      const {name, website, address, phone} = req.body;

      if (!name || !website || !address || !phone || !req.file) {
        throw new HttpErrors(422, {
          errors: {
            message: 'Parameters required',
          },
        });
      }

      const store = await Stores.create({
        name,
        logo: req.file.filename,
        website,
        address,
        phone,
      });

      res.status(200).json({
        message: 'Store created successfully.',
        store,
      });
    } catch (e) {
      next(e);
    }
  },

  async getAll(req, res, next) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 8;

      const offset = (page - 1) * limit;

      const {count, rows} = await Stores.findAndCountAll({
        limit,
        offset,
        order: [["id", "DESC"]],
      });

      res.status(200).json({
        stores: rows,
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

      const store = await Stores.findByPk(id);

      if (!store) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Store not found.',
          },
        });
      }

      res.status(200).json({
        store,
      });
    } catch (e) {
      next(e);
    }
  },

  async update(req, res, next) {
    try {
      const {id} = req.params;
      const {...data} = req.body;

      const store = await Stores.findByPk(id);

      if (!store) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Store not found.',
          },
        });
      }

      const updateData = {
        ...data,
      };

      if (req.file) {
        updateData.logo = req.file.filename;
      }

      await store.update(updateData);

      res.status(200).json({
        message: 'Store updated successfully.',
      });
    } catch (e) {
      next(e);
    }
  },

  async delete(req, res, next) {
    try {
      const {id} = req.params;

      const store = await Stores.findByPk(id);

      if (!store) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Store not found.',
          },
        });
      }

      if (store.logo) {
        const imagePath = path.join(process.cwd(), 'public', 'media', store.logo);

        try {
          await fs.unlink(imagePath);
        } catch (e) {
          if (e.code !== 'ENOENT') {
            throw e;
          }
        }
      }

      await store.destroy();

      res.status(200).json({
        message: 'Store deleted successfully.',
      });
    } catch (e) {
      next(e);
    }
  }
};