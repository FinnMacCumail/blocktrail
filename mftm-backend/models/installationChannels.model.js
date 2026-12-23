module.exports = (sequelize, Sequelize) => {
  const installationChannels = sequelize.define("installationChannels", {

  }, {
    timestamps: false
  });

  return installationChannels;
};