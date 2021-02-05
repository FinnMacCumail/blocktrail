module.exports = (sequelize, Sequelize) => {
    const allMessages = sequelize.define("allMessages", {
      rownum: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      block_height: {
        type: Sequelize.CHAR(64),
        allowNull: false
      },
      block_hash: {
        type: Sequelize.STRING,
        allowNull: false
      },
      block_timestamp: {
        type:  Sequelize.DATE,
        allowNull: false
      },
      transaction_hash: {
        type: Sequelize.CHAR(64),
        allowNull: false
      },
      data: {
        type: Sequelize.TEXT('medium'),
        allowNull: false
      },
      tags: {
        type: Sequelize.TEXT
      },
      annotation: {
        type: Sequelize.TEXT('medium')
      },
      data_hash : {
        type: Sequelize.CHAR(32),
      },
      db: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      id: {
        type: Sequelize.INTEGER,
        allowNull: false
      }
    }, {
      tableName: 'allmessages',
      timestamps: false
    });
  
    return allMessages;
  };