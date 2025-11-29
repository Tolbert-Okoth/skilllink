const sequelize = require('../config/db');
const { DataTypes } = require('sequelize');

const db = {};

db.sequelize = sequelize;

// Import models
db.User = require('./User')(sequelize, DataTypes);
db.Profile = require('./Profile')(sequelize, DataTypes);
db.Job = require('./Job')(sequelize, DataTypes);
db.Application = require('./Application')(sequelize, DataTypes);
db.Review = require('./Review')(sequelize, DataTypes);
db.Conversation = require('./Conversation')(sequelize, DataTypes);
db.Message = require('./Message')(sequelize, DataTypes);
db.Payment = require('./Payment')(sequelize, DataTypes);
db.Notification = require('./Notification')(sequelize, DataTypes); // 👈 IMPORT
db.PortfolioItem = require('./PortfolioItem')(sequelize, DataTypes);

// --- Define Relationships ---

// User <-> Profile (One-to-One)
db.User.hasOne(db.Profile, {
  foreignKey: 'userId',
  onDelete: 'CASCADE',
});
db.Profile.belongsTo(db.User, {
  foreignKey: 'userId',
});

// 👈 2. PROFILE <-> PORTFOLIO RELATIONSHIP
db.Profile.hasMany(db.PortfolioItem, { foreignKey: 'profileId', as: 'portfolio' });
db.PortfolioItem.belongsTo(db.Profile, { foreignKey: 'profileId' });

// User (Client) <-> Job (One-to-Many)
db.User.hasMany(db.Job, {
  foreignKey: 'clientId',
  as: 'postedJobs',
});
db.Job.belongsTo(db.User, {
  foreignKey: 'clientId',
  as: 'client',
});

// User (Freelancer) <-> Application (One-to-Many)
db.User.hasMany(db.Application, {
  foreignKey: 'freelancerId',
  as: 'applications',
});
db.Application.belongsTo(db.User, {
  foreignKey: 'freelancerId',
  as: 'freelancer',
});

// Job <-> Application (One-to-Many)
db.Job.hasMany(db.Application, {
  foreignKey: 'jobId',
  as: 'applications',
});
db.Application.belongsTo(db.Job, {
  foreignKey: 'jobId',
});

// User (Reviewer) <-> Review (One-to-Many)
db.User.hasMany(db.Review, {
  foreignKey: 'reviewerId',
  as: 'givenReviews',
});
db.Review.belongsTo(db.User, {
  foreignKey: 'reviewerId',
  as: 'reviewer',
});

// User (Reviewee) <-> Review (One-to-Many)
db.User.hasMany(db.Review, {
  foreignKey: 'revieweeId',
  as: 'receivedReviews',
});
db.Review.belongsTo(db.User, {
  foreignKey: 'revieweeId',
  as: 'reviewee',
});

// Job <-> Review (One-to-One)
db.Job.hasOne(db.Review, {
  foreignKey: 'jobId',
});
db.Review.belongsTo(db.Job, {
  foreignKey: 'jobId',
});

// --- Chat Relationships ---

// Application <-> Conversation (One-to-One)
db.Application.hasOne(db.Conversation, { foreignKey: 'applicationId' });
db.Conversation.belongsTo(db.Application, { foreignKey: 'applicationId' });

// Conversation <-> Message (One-to-Many)
db.Conversation.hasMany(db.Message, { foreignKey: 'conversationId' });
db.Message.belongsTo(db.Conversation, { foreignKey: 'conversationId' });

// User (Sender) <-> Message (One-to-Many)
db.User.hasMany(db.Message, { foreignKey: 'senderId' });
db.Message.belongsTo(db.User, { foreignKey: 'senderId', as: 'sender' });

// --- Payment Relationships ---

// Job <-> Payment (One-to-Many)
db.Job.hasMany(db.Payment, { foreignKey: 'jobId' });
db.Payment.belongsTo(db.Job, { foreignKey: 'jobId' });

// User (Client) <-> Payment
db.User.hasMany(db.Payment, { foreignKey: 'clientId', as: 'clientPayments' });
db.Payment.belongsTo(db.User, { foreignKey: 'clientId', as: 'client' });

// User (Freelancer) <-> Payment
db.User.hasMany(db.Payment, { foreignKey: 'freelancerId', as: 'freelancerEarnings' });
db.Payment.belongsTo(db.User, { foreignKey: 'freelancerId', as: 'freelancer' });

// 👈 === ADD NEW NOTIFICATION RELATIONSHIPS ===

// User <-> Notification (One-to-Many, a user has many notifications)
db.User.hasMany(db.Notification, { foreignKey: 'userId', as: 'notifications' });
db.Notification.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// User (Sender) <-> Notification (One-to-Many, a user can send many)
db.User.hasMany(db.Notification, { foreignKey: 'senderId', as: 'sentNotifications' });
db.Notification.belongsTo(db.User, { foreignKey: 'senderId', as: 'sender' });
// === END OF NEW RELATIONSHIPS ===

module.exports = db;