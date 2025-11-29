const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Job extends Model {}

  Job.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      clientId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      title: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING,
      },
      budget: {
        type: DataTypes.DECIMAL(10, 2),
      },
      status: {
        type: DataTypes.ENUM('open', 'in_progress', 'completed', 'cancelled'),
        defaultValue: 'open',
      },
      location: {
        type: DataTypes.STRING, // Can be 'Remote' or a specific place
      },
      attachments: {
        type: DataTypes.ARRAY(DataTypes.STRING),
        defaultValue: [],
      },
      // 👈 === 1. ADD THIS NEW FIELD ===
      isDelivered: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      // === END OF NEW FIELD ===
    },
    {
      sequelize,
      modelName: 'Job',
      timestamps: true,
    }
  );

  return Job;
};