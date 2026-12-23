module.exports = (sequelize, Sequelize) => {
    const mftmTables = sequelize.define("mftmTables", {
        MID: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
          },
        ID: {
            type: Sequelize.INTEGER,
            allowNull: false
          },
        TBID: {
            type: Sequelize.INTEGER,
            allowNull: false
        }
    },{
      tableName: 'mftm-Mess',
      timestamps: false
  });
  
    return mftmTables;
};
  