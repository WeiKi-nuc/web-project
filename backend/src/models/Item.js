module.exports = (sequelize, DataTypes) => {
  const Item = sequelize.define('Item', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    marketHashName: {
      type: DataTypes.STRING,
      unique: true
    },
    rarity: {
      type: DataTypes.ENUM('consumer', 'industrial', 'milspec', 'restricted', 'classified', 'covert', 'knife', 'gloves'),
      allowNull: false
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    image: {
      type: DataTypes.STRING
    },
    floatValue: {
      type: DataTypes.FLOAT
    },
    wear: {
      type: DataTypes.ENUM('factory-new', 'minimal-wear', 'field-tested', 'well-worn', 'battle-scarred')
    },
    statTrak: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    souvenir: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    probability: {
      type: DataTypes.FLOAT,
      defaultValue: 1.0
    }
  }, {
    timestamps: true,
    tableName: 'items'
  });

  Item.associate = (models) => {
    Item.belongsTo(models.Case, { foreignKey: 'caseId' });
    Item.hasMany(models.Opening, { foreignKey: 'itemId' });
    Item.hasMany(models.InventoryItem, { foreignKey: 'itemId' });
  };

  return Item;
};
