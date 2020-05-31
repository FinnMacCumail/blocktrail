const { verifySignUp } = require("../middleware");
const controller = require("../controllers/auth.controller");
const bodyParser = require('body-parser')

module.exports = function(app) {
  app.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  app.post(
    "/api/auth/signup",
    bodyParser.json(),
    [
      verifySignUp.checkDuplicateUsernameOrEmail,
      verifySignUp.checkRolesExisted
    ],
    controller.signup    
  );

  app.post("/api/auth/signin", bodyParser.json(), controller.signin);

// get list of channels for home ddl - possible DRY of app.get('/api/channels'... in user.routes.js
  app.get("/api/test/channels", bodyParser.json(), controller.getchannels);
};
