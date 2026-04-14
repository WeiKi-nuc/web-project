module.exports = (sequelize, DataTypes) => {
  const InventoryItem = sequelize.define('InventoryItem', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    status: {
      type: DataTypes.ENUM('available', 'withdrawing', 'withdrawn', 'sold', 'expired'),
      defaultValue: 'available'
    },
    withdrawnAt: {
      type: DataTypes.DATE
    },
    soldAt: {
      type: DataTypes.DATE
    },
    tradeId: {
      type: DataTypes.STRING
    }
  }, {
    timestamps: true,
    tableName: 'inventory_items'
  });

  InventoryItem.associate = (models) => {
    InventoryItem.belongsTo(models.User, { foreignKey: 'userId' });
    InventoryItem.belongsTo(models.Item, { foreignKey: 'itemId' });
  };

  return InventoryItem;
};
