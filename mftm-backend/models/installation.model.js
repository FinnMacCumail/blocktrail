module.exports = (sequelize, Sequelize) => {
    const installation = sequelize.define("installation", {
      name: {
        type: Sequelize.STRING
      }
    });
  
    return installation;
  };
  