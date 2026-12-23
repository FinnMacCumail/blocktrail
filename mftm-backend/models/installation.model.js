module.exports = (sequelize, Sequelize) => {
    const installation = sequelize.define("installation", {
      name: {
        type: Sequelize.STRING
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: 0
      }
    });
  
    return installation;
  };
  