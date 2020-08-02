module.exports = (sequelize, Sequelize) => {
    const Installation = sequelize.define("Installation", {
      name: {
        type: Sequelize.STRING
      }
    });
  
    return Installation;
  };
  