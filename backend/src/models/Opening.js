module.exports = (sequelize, DataTypes) => {
  const Opening = sequelize.define('Opening', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    value: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    timestamps: true,
    tableName: 'openings'
  });

  Opening.associate = (models) => {
    Opening.belongsTo(models.User, { foreignKey: 'userId' });
    Opening.belongsTo(models.Case, { foreignKey: 'caseId' });
    Opening.belongsTo(models.Item, { foreignKey: 'itemId' });
  };

  return Opening;
};
