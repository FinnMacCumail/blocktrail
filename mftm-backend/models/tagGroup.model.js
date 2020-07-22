module.exports = (sequelize, Sequelize) => {
    const TagGroup = sequelize.define("TagGroup", {
        TagGroupID: {
            type: Sequelize.INTEGER,
            primaryKey: true
          },
          TagName: {
            type: Sequelize.STRING
          }
    },{
      tableName: 'TagGroup',
      timestamps: false
  });
  
    return TagGroup;
};
  