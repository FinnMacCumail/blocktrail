module.exports = (sequelize, Sequelize) => {
    const ttsTag = sequelize.define("ttsTag", {
      SORTID: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      }
    }, {
        tableName: 'TTS_TAG',
      timestamps: false
    });
  
    return ttsTag;
  };