const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Review extends Model {}

  Review.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      jobId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Jobs',
          key: 'id',
        },
      },
      reviewerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      revieweeId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 1,
          max: 5,
        },
      },
      comment: {
        type: DataTypes.TEXT,
      },
    },
    {
      sequelize,
      modelName: 'Review',
      timestamps: true,
      // Ensure only one review per job
      indexes: [
        {
          unique: true,
          fields: ['jobId', 'reviewerId'],
        },
      ],
    }
  );

  return Review;
};