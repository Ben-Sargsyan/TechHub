import {DataTypes, Model} from 'sequelize';
import db from '../clients/db.sequelize.js';

class Categories extends Model {
}

Categories.init({
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    slug: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    icon: {
      type: DataTypes.STRING,
    },
  }, {
    sequelize: db,
    modelName: 'categories',
    tableName: 'categories',
    timestamps: true,

  hooks: {
      beforeValidate: (category) => {
        if (category.name) {
          category.slug = category.name
            .trim()
          .toLowerCase()
            .replace(/\s+/g, '-');
        }
      }
  }
  },
);

export default Categories;