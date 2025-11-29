const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Application extends Model {}

  Application.init(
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
      freelancerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      coverLetter: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      bidAmount: {
        type: DataTypes.DECIMAL(10, 2),
      },
      status: {
        type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
        defaultValue: 'pending',
      },
    },
    {
      sequelize,
      modelName: 'Application',
      timestamps: true,
      // Ensure a freelancer can only apply once per job
      indexes: [
        {
          unique: true,
          fields: ['jobId', 'freelancerId'],
        },
      ],
    }
  );

  return Application;
};