import HttpErrors from 'http-errors';
import Products from '../models/Products.js';
import Categories from '../models/Categories.js';
import Brands from '../models/Brands.js';
import path from 'path';
import fs from 'fs/promises';
import {Op} from 'sequelize';
import cacheServices from '../services/cacheServices.js';

export async function getBrandAndCategory(brand, category) {
  try {
    const brandData = await Brands.findOne({
      where: {
        name: {
          [Op.eq]: brand,
        },
      },
    });

    if (!brandData) {
      throw new HttpErrors(404, {
        errors: {
          message: 'Brand not found',
        },
      });
    }

    const categoryData = await Categories.findOne({
      where: {
        name: {
          [Op.eq]: category,
        },
      },
    });

    if (!categoryData) {
      throw new HttpErrors(404, {
        errors: {
          message: 'Category not found',
        },
      });
    }

    return {
      brandId: brandData.id,
      categoryId: categoryData.id,
    };
  } catch (e) {
    console.error(e);
    throw e;
  }
}


export default {
  async create(req, res, next) {
    try {
      const {title, description, brand, category, price} = req.body;

      const {brandId, categoryId} = await getBrandAndCategory(brand, category);

      if (!brandId || !categoryId) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Brand or category not found',
          },
        });
      }

      if (!title || !description || !brand || !category || !price) {
        throw new HttpErrors(422, {
          errors: {
            message: 'Parameters is required',
          },
        });
      }

      if (!req.file) {
        throw new HttpErrors(422, {
          errors: {
            message: 'Image is required',
          },
        });
      }

      const product = await Products.create({
        title,
        description,
        image: req.file.filename,
        brandId,
        categoryId,
        price,
      });

      await cacheServices.deleteCacheByPattern('products:*');

      res.status(200).json({
        message: 'Product created successfully.',
        product,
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

      const cacheKey = `products:all:page${page}:limit${limit}`;

      const cachedProducts = await cacheServices.getCache(cacheKey);

      if (cachedProducts) {
          console.log('Products cache hit');

          return res.status(200).json(cachedProducts);
      }

      console.log('Products cache miss');

      const {count, rows} = await Products.findAndCountAll({
        limit,
        offset,
        order: [['id', 'DESC']],
      });

      const responseData = {
          products: rows,
          pagination: {
              total: count,
              page,
              limit,
              totalPages: Math.ceil(count / limit),
          },
      }

        await cacheServices.setCache(cacheKey, responseData, 60);

      res.status(200).json(responseData);
    } catch (e) {
      next(e);
    }
  },

  async getById(req, res, next) {
    try {
      const {id} = req.params;

      const cacheKey = `products:id:${id}`;

      const cachedProducts = await cacheServices.getCache(cacheKey);

      if (cachedProducts) {
          console.log('Products cache hit');

          return res.status(200).json(cachedProducts);
      }

        console.log('Products cache miss');

      const product = await Products.findByPk(id);

      if (!product) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Product not found',
          },
        });
      }

      const responseData = { product };

      await cacheServices.setCache(cacheKey, responseData, 60);

      res.status(200).json(responseData);
    } catch (e) {
      next(e);
    }
  },

  async update(req, res, next) {
    try {
      const {id} = req.params;
      const {title, description, brand, category, price} = req.body;

      const {brandId, categoryId} = await getBrandAndCategory(brand, category);

      const product = await Products.findByPk(id);

      if (!product) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Product not found',
          },
        });
      }

      if (!brandId || !categoryId) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Brand or category not found',
          },
        });
      }

      const updateData = {
        title,
        description,
        brandId,
        categoryId,
        price,
      };

      if (req.file) {
        updateData.image = req.file.filename;
      }

      await product.update(updateData);

      await cacheServices.deleteCacheByPattern('products:*');

      res.status(200).json({
        message: 'Product updated successfully.',
        product,
      });
    } catch (e) {
      next(e);
    }
  },

  async delete(req, res, next) {
    try {
      const {id} = req.params;

      const product = await Products.findByPk(id);

      if (!product) {
        throw new HttpErrors(404, {
          errors: {
            message: 'Product not found',
          },
        });
      }

      if (product.image) {
        const imagePath = path.join(process.cwd(), 'public', 'media', product.image);

        try {
          await fs.unlink(imagePath);
        } catch (e) {
          if (e.code !== 'ENOENT') throw e;
        }
      }

      await product.destroy();

      await cacheServices.deleteCacheByPattern('products:*');

      res.status(200).json({
        message: 'Product deleted successfully.',
      });
    } catch (e) {
      next(e);
    }
  },

    async getBrandAndCategoryName(req, res, next) {
      try {
          const {brandId, categoryId} = req.body;

          const brand = await Brands.findByPk(brandId);

          if (!brand) {
              throw new HttpErrors(404, {
                  errors: {
                      message: 'Brand not found',
                  },
              });
          }

          const category = await Categories.findByPk(categoryId);

          if (!category) {
              throw new HttpErrors(404, {
                  errors: {
                      message: 'Category not found',
                  }
              });
          }

          res.status(200).json({
           brandName: brand.name,
           categoryName: category.name,
          });
      } catch (e) {
          console.log(e);
          next(e);
      }
    },

    async getProductsByCategoryId(req, res, next) {
      try {
          const {categoryId} = req.params;

          console.log(categoryId);

          const category = await Categories.findByPk(categoryId);

          if (!category) {
              throw new HttpErrors(404, {
                  errors: {
                      message: 'Category not found',
                  },
              });
          }

          const page = Number(req.query.page) || 1;
          const limit = Number(req.query.limit) || 10;

          const offset = (page - 1) * limit;

          const cacheKey = `products:category:${categoryId}:page:${page}:limit:${limit}`;

          const cachedProducts = await cacheServices.getCache(cacheKey);

          if (cachedProducts) {
              console.log('Products category cache hit');

              return res.status(200).json(cachedProducts);
          }

          console.log('Products category cache miss');

          const {rows, count} = await Products.findAndCountAll({
              where: {
                  categoryId,
              },
              limit,
              offset,
              order: [['id', 'DESC']],
          });

          const responseData = {
              categoryName: category.name,
              rows,
              pagination: {
                  total: count,
                  page,
                  limit,
                  totalPages: Math.ceil(count / limit),
              }
          };

          await cacheServices.setCache(cacheKey, responseData, 60);

          res.status(200).json(responseData);
      } catch (e) {
          next(e);
      }
    },

    async filterByBrandId(req, res, next) {
      try {
          const {brandId} = req.body;

          const brand = await Brands.findByPk(brandId);

          if (!brand) {
              throw new HttpErrors(404, {
                  errors: {
                      message: 'Brand not found',
                  },
              });
          }

          const cacheKey = `products:brand:${brandId}`;

          const cachedProducts = await cacheServices.getCache(cacheKey);

          if (cachedProducts) {
              console.log('Products brand cache hit');

              return res.status(200).json(cachedProducts);
          }

          console.log('Products brand cache miss');

          const products = await Products.findAll({
              where: {
                  brandId,
              },
          });

          await cacheServices.setCache(cacheKey, products, 60);

          res.status(200).json({
              products,
          });
      } catch (e) {
          next(e);
      }
    },

    async searchProducts(req, res, next) {
        try {
            const { q, categoryId } = req.query;

            if (!q?.trim()) {
                return res.status(200).json({ products: [] });
            }

            const search = `%${q.trim()}%`;

            const brands = await Brands.findAll({
                where: {
                    name: {
                        [Op.like]: search
                    }
                },
                attributes: ['id']
            });

            const brandIds = brands.map(brand => brand.id);

            const where = {
                [Op.and]: [
                    {
                        [Op.or]: [
                            { title: { [Op.like]: search } },
                            { description: { [Op.like]: search } },
                            ...(brandIds.length
                                ? [{ brandId: { [Op.in]: brandIds } }]
                                : [])
                        ]
                    }
                ]
            };

            if (categoryId) {
                where[Op.and].push({
                    categoryId
                });
            }

            const products = await Products.findAll({
                where,
                limit: 20,
                order: [['createdAt', 'DESC']]
            });

            res.status(200).json({ products });

        } catch (e) {
            console.error('SEARCH ERROR:', e);
            next(e);
        }
    }
}