const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {}

  Payment.init(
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
      clientId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Users',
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
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      stripePaymentIntentId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      status: {
        type: DataTypes.ENUM('pending', 'succeeded', 'failed'),
        defaultValue: 'pending',
      },
      currency: {
        type: DataTypes.STRING,
        defaultValue: 'usd',
      },
      // 👈 === NEW MPESA FIELDS (OPTIONAL) ===
      mpesaReceiptNumber: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      mpesaResultDesc: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      // === END OF NEW FIELDS ===
    },
    {
      sequelize,
      modelName: 'Payment',
      timestamps: true,
    }
  );

  return Payment;
};