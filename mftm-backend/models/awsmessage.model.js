const db = require(".");

module.exports = (sequelize, Sequelize) => {
    const awsmessage = sequelize.define("awsmessage", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true
        },
        rownum: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        ssml: {
            type: Sequelize.TEXT
        },
        voiceid: {
            type: Sequelize.STRING,
            defaultValue: 'Emma'
        },
        tableid: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        instchanid: {
            type: Sequelize.INTEGER,
            allowNull: false            
        }
    }, {
        freezeTableName: true,
        timestamps: false
      });

    return awsmessage;
};