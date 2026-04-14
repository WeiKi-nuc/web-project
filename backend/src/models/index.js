const { Sequelize, DataTypes } = require('sequelize');
const env = process.env.NODE_ENV || 'development';
const config = require('../config/database')[env];

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  config
);

const models = {
  User: require('./User')(sequelize, DataTypes),
  Case: require('./Case')(sequelize, DataTypes),
  Item: require('./Item')(sequelize, DataTypes),
  Opening: require('./Opening')(sequelize, DataTypes),
  InventoryItem: require('./InventoryItem')(sequelize, DataTypes),
  Transaction: require('./Transaction')(sequelize, DataTypes),
  ChatMessage: require('./ChatMessage')(sequelize, DataTypes)
};

Object.values(models).forEach(model => {
  if (model.associate) {
    model.associate(models);
  }
});

models.sequelize = sequelize;
models.Sequelize = Sequelize;

module.exports = models;
