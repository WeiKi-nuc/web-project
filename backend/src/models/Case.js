module.exports = (sequelize, DataTypes) => {
  const Case = sequelize.define('Case', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    slug: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    image: {
      type: DataTypes.STRING
    },
    rtp: {
      type: DataTypes.FLOAT,
      defaultValue: 95.0
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    category: {
      type: DataTypes.ENUM('standard', 'premium', 'exclusive', 'knife'),
      defaultValue: 'standard'
    },
    totalOpenings: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  }, {
    timestamps: true,
    tableName: 'cases'
  });

  Case.associate = (models) => {
    Case.hasMany(models.Item, { foreignKey: 'caseId' });
    Case.hasMany(models.Opening, { foreignKey: 'caseId' });
  };

  return Case;
};
