const { authJwt } = require("../middleware");
const usercontroller = require("../controllers/user.controller");
const admincontroller = require("../controllers/admin.controller");
var express = require('express');

module.exports = function (app) {
  app.use(function (req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  app.get("/api/test/all", usercontroller.allAccess);

  app.get(
    "/api/test/user",
    [authJwt.verifyToken],
    usercontroller.userBoard
  );

  app.get(
    "/api/test/mod",
    [authJwt.verifyToken, authJwt.isModerator],
    usercontroller.moderatorBoard
  );

  app.get(
    "/api/test/admin",
    [authJwt.verifyToken, authJwt.isModeratorOrAdmin],
    usercontroller.adminBoard
  );

  // Create a new Customer
  app.post('/api/addchannel', [authJwt.verifyToken, authJwt.isModeratorOrAdmin], usercontroller.create);

  // Retrieve a single Customer by Id
  app.get('/api/channel/:channelId', [authJwt.verifyToken, authJwt.isModeratorOrAdmin], usercontroller.findById);

  // Update a Customer with Id
  app.put('/api/channel/:channelId', [authJwt.verifyToken, authJwt.isModeratorOrAdmin], usercontroller.update);

  // Delete a Customer with Id
  app.delete('/api/channel/:channelId', [authJwt.verifyToken, authJwt.isModeratorOrAdmin], usercontroller.delete);

  // Get tts messages for admin
  app.get('/api/instmesstts', admincontroller.instmesstts);

  // need to test with token
  //app.post('/api/updateactivechannel', [authJwt.verifyToken, authJwt.isModeratorOrAdmin], bodyParser.json(), admincontroller.updateActiveChannel);
  app.post('/api/updateactivechannel', express.json(), admincontroller.updateActiveChannel);

  // admin edit - get users 
  app.get('/api/getusers', admincontroller.getAllUsers);

  // admin - delete user
  app.get('/api/deleteuser/:id', admincontroller.deleteuser);

  // admin - get user by id
  app.get('/api/getuser/:id', admincontroller.getUser);

  // admin edit user
  app.post("/api/updateuser", express.json(), admincontroller.updateuser);

  // admin update installation isActive
  //app.post('/api/updateins', [authJwt.verifyToken, authJwt.isModeratorOrAdmin], bodyParser.json(), admincontroller.updateins);
  app.post('/api/updateins', express.json(), admincontroller.updateins);

  // admin - get user by id - replaced by below admincontroller.userinstallations
  app.get('/api/userinstallations/:id', admincontroller.userinstallations);

  app.get('/api/deleteinst/:id', admincontroller.deleteinst);

  app.post('/api/addnewchannel', express.json(), admincontroller.addNewChannel);
  app.use(express.urlencoded({ extended: true }));
  app.post('/api/insert-ts', express.json(), usercontroller.inserttts);

  /*
  /////////////////////// TEST CRUD /////////////////////////////////////////////
  */

  // READ - old app.get('/api/getinstchannel/:id', admincontroller.getInstChannels); 
  app.get('/api/test/getuserinst/:id', admincontroller.getuserinst);

  // will replace 
  // app.get('/api/getmessagetts/:chanid', admincontroller.getMessageTts);
  app.get('/api/test/getinstawsmessages/:instid', admincontroller.getinstawsmessages);

  // select channels from existing installations
  // will replace  app.post('/api/updateactivechannel', bodyParser.json(), admincontroller.updateActiveChannel);
  app.use(express.urlencoded({ extended: true }));
  app.post('/api/test/selectinstchannel', express.json(), admincontroller.selectinstchannel);

  // delete channel associated to an installation
  // will replace app.post('/api/updateactivechannel' route
  app.post('/api/test/deletechannel', express.json(), admincontroller.deletechannel);

  /////////////////////// END TEST CRUD ///////////////////////////////////////////

  /*
  //////////////// MAIN PUBLIC API ////////////////////////////////////////////////
  */
  // get channels for a given interface determined from url path
  // TODO installationId from path segment name of installation
  app.get('/api/getinstchannels', usercontroller.getinstallationchannels);
  
  //////////// public api message search
  app.get('/api/messagesearch', usercontroller.messagesearch);
  
  app.get('/api/listchannels', usercontroller.listchannels);

  // admin get all roles for user/edit registration
  app.get('/api/getallroles', admincontroller.getAllRoles);

};