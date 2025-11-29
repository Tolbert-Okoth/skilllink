const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Notification extends Model {}

  Notification.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      // The user who receives the notification
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      // The user who *caused* the notification (optional)
      senderId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'Users',
          key: 'id',
        },
      },
      type: {
        type: DataTypes.ENUM(
          'NEW_APPLICATION', // For Client
          'APP_ACCEPTED',    // For Freelancer
          'APP_REJECTED',    // For Freelancer
          'WORK_DELIVERED',  // For Client
          'JOB_COMPLETED',   // For Freelancer
          'NEW_REVIEW',      // For Client/Freelancer
          'NEW_MESSAGE'      // For Client/Freelancer
        ),
        allowNull: false,
      },
      message: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      link: {
        type: DataTypes.STRING, // e.g., /job/jobId or /messages
        allowNull: true,
      },
      isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: 'Notification',
      timestamps: true,
    }
  );

  return Notification;
};