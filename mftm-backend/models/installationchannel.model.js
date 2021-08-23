module.exports = (sequelize, Sequelize) => {
    const installationchannel = sequelize.define("installationchannel", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true 
          },
        channelname: {
            type: Sequelize.STRING
          },
        installationid: {
            type: Sequelize.INTEGER
        }
    },{
      tableName: 'installationchannel',
      timestamps: false
  });
  
    return installationchannel;
};
  