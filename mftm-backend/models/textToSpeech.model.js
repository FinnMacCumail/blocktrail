module.exports = (sequelize, Sequelize) => {
    const textToSpeech = sequelize.define("textToSpeech", {
        TTSID: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false
        },
        SSML: {
            type: Sequelize.TEXT
        },
        VoiceId: {
            type: Sequelize.STRING,
            defaultValue: 'Emma'
        },
        MID: {
            type: Sequelize.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'TTS',
        timestamps: false
    });

    return textToSpeech;
};