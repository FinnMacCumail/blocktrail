module.exports = (sequelize, Sequelize) => {
    const annotations = sequelize.define("annotations", {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true
        },
        rownum: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        note: {
            type: Sequelize.TEXT('medium')
        },
        userid: {
            type: Sequelize.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'annotations',
        timestamps: false
    });

    return annotations;
};
