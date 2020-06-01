module.exports = (sequelize, Sequelize) => {
    const TagGroup = sequelize.define("TagGroup", {
        TagGroupID: {
            type: Sequelize.INTEGER,
            primaryKey: true
          },
          TagName: {
            type: Sequelize.STRING
          },
          Active: {
            type: Sequelize.BOOLEAN,
            allowNull: false,
            defaultValue: false
          }
    },{
      tableName: 'TagGroup',
      timestamps: false
  });
  
    return TagGroup;
};
  