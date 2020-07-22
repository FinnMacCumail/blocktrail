module.exports = {
  HOST: "localhost",
  USER: "root",
  PASSWORD: "REDACTED_SET_IN_LOCAL_CONFIG",
  DB: "mftm-test",
  dialect: "mysql",
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
};
