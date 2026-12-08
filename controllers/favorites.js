import HttpErrors from "http-errors";
import Favorites from '../models/Favorites.js';

export default {
  async createFavorite(req, res, next) {
    try {
      const {productId} = req.body;

      if (!productId) {
        throw new HttpErrors(422, {
          errors: {
            message: 'Parameters is required',
          },
        });
      }

      const favorite = await Favorites.create({
        userId: req.session.user.id,
        productId,
      });

      res.status(200).json({
        message: 'Successfully created a favorite',
        favorite,
      });
    } catch (e) {
      next(e);
    }
  },

  async deleteFavorite(req, res, next) {
    try {
      const {productId} = req.body;

      if (!productId) {
        throw new HttpErrors(422, {
          errors: {
            message: 'ProductId is required',
          },
        });
      }

      const favorite = await Favorites.findOne({
        where: {
          productId,
        },
      });

      if (!favorite) {
        throw new HttpErrors(422, {
          errors: {
            message: 'Favorite not found',
          },
        });
      }

      await favorite.destroy();

      res.status(200).json({
        message: 'Favorite successfully deleted',
      });
    } catch (e) {
      next(e);
    }
  },

  async getFavorites(req, res, next) {
    try {
      const userId = req.session.user.id;

      const favorites = await Favorites.findAll({
        where: {
          userId,
        },
      });

      res.status(200).json({
        favorites,
      });
    } catch (e) {
      next(e);
    }
  },

  async deleteAll(req, res, next) {
    try {
      const userId = req.session.user.id;

      await Favorites.destroy({
        where: {
          userId,
        },
      });

      res.status(200).json({
        message: 'All favorites deleted successfully',
      });
    } catch (e) {
      next(e);
    }
  }
}