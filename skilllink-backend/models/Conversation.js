const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Conversation extends Model {}

  Conversation.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      // We will use the 'Application' ID as the unique room identifier
      applicationId: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true, // One chat per application
        references: {
          model: 'Applications',
          key: 'id',
        },
      },
    },
    {
      sequelize,
      modelName: 'Conversation',
      timestamps: true,
    }
  );

  return Conversation;
};