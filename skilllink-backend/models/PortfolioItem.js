const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PortfolioItem extends Model {}

  PortfolioItem.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      profileId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Profiles',
          key: 'id',
        },
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
      },
      imageUrl: {
        type: DataTypes.STRING, // Path to the uploaded image
        allowNull: false,
      },
      projectLink: {
        type: DataTypes.STRING, // Optional URL to the live project
      },
    },
    {
      sequelize,
      modelName: 'PortfolioItem',
      timestamps: true,
    }
  );

  return PortfolioItem;
};