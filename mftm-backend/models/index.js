const fs = require('fs')
var path = require('path');
var pathToJson = path.resolve(__dirname, '../config.json');
const config = JSON.parse(fs.readFileSync(pathToJson, 'utf8'))

const Sequelize = require("sequelize");

const sequelize = new Sequelize(
  config.mysql.database,
  config.mysql.user,
  config.mysql.password,
  {
    host: config.mysql.host,
    dialect: 'mysql',
    operatorsAliases: 0,

    pool: {
      max: config.pool.max,
      min: config.pool.min,
      acquire: config.pool.acquire,
      idle: config.pool.idle
    },
    // disable logging; default: console.log
    logging: false
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.user = require("../models/user.model.js")(sequelize, Sequelize);
db.role = require("../models/role.model.js")(sequelize, Sequelize);
db.tagGroup = require("../models/tagGroup.model")(sequelize, Sequelize);
db.installation = require("../models/installation.model")(sequelize, Sequelize);

db.role.belongsToMany(db.user, {
  through: "user_roles",
  foreignKey: "roleId",
  otherKey: "userId"
});

db.user.belongsToMany(db.role, {
  through: "user_roles",
  foreignKey: "userId",
  otherKey: "roleId"
});

db.user.belongsToMany(db.tagGroup, {
  as: 'User',
  through: 'user_channel',
  foreignKey: 'userId',
  otherKey: 'channelId'
});

db.tagGroup.belongsToMany(db.user, {
  as: 'Channel',
  through: 'user_channel',
  foreignKey: 'channelId',
  otherKey: 'userId'
})

db.user.hasMany(db.installation, {as: "installations", foreignKey: "userId", onDelete: 'cascade'})
db.installation.belongsTo(db.user, {
  as: "user",
  foreignKey: "userId",
  onDelete: 'cascade',
  foreignKey: { allowNull: false }
})

db.ROLES = ["user", "admin", "moderator"];

module.exports = db;
