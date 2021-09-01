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
    logging: true
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.user = require("../models/user.model.js")(sequelize, Sequelize);
db.role = require("../models/role.model.js")(sequelize, Sequelize);
db.tagGroup = require("../models/tagGroup.model")(sequelize, Sequelize);
db.installation = require("../models/installation.model")(sequelize, Sequelize);
db.installationChannels = require("../models/installationChannels.model")(sequelize, Sequelize);

db.mftmTables = require("../models/mfmTables.model")(sequelize, Sequelize);
db.textToSpeech = require("../models/textToSpeech.model")(sequelize, Sequelize);
db.mftmTables.hasOne(db.textToSpeech, { foreignKey: 'MID' });

db.ttsTag = require("../models/ttsTag.model")(sequelize, Sequelize);

db.textToSpeech.belongsToMany(db.tagGroup, { through: db.ttsTag, foreignKey: 'TTSID', timestamps:false });
db.tagGroup.belongsToMany(db.textToSpeech, { through: db.ttsTag, foreignKey: 'TAGID', timestamps:false });

db.allMessages = require("../models/allMessages.model")(sequelize, Sequelize);
db.installationchannel = require("../models/installationchannel.model")(sequelize, Sequelize);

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

db.user.hasMany(db.installation, { onDelete: 'cascade' })
db.installation.belongsTo(db.user, {
  onDelete: 'cascade',
  onUpdate: 'cascade',
  foreignKey: { name: "userId", allowNull: false }
})

db.installation.hasMany(db.installationchannel, { as: "userinstchannels" });
db.installationchannel.belongsTo(db.installation, { as: "userinstchannels" });

// SCRAP
db.installation.belongsToMany(db.tagGroup, { through: db.installationChannels, as: "instChannels", foreignKey: 'installationId', timestamps: false });
db.tagGroup.belongsToMany(db.installation, { through: db.installationChannels, as: "instChannels", foreignKey: 'tagGroupId', timestamps: false });
db.installation.hasMany(db.installationchannel, { as: "installationchannels" });
// END SCRAP

db.ROLES = ["user", "admin", "moderator"];

// refactored db models
db.awsmessage = require("../models/awsmessage.model")(sequelize, Sequelize);

db.allMessages.hasOne(db.awsmessage, {foreignKey: {
  name: 'rownum'
}});

db.awsmessage.belongsTo(db.installationchannel, {
  foreignKey: 'instchanid', 
  as: 'installationchannel', 
});

db.annotations = require("../models/annotations.model")(sequelize, Sequelize);

db.allMessages.hasMany(db.annotations, { as:'messannotations', foreignKey: 'rownum' });
db.annotations.belongsTo(db.user, { as: 'userano', foreignKey: 'userid' });


module.exports = db;
