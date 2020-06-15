const fs = require('fs')
const mysql = require('mysql')
const utils = require('../src/vue-utils')
// LOAD config.js
const config = JSON.parse(fs.readFileSync('config.json', 'utf8'))
const dbPool = mysql.createPool(config.mysql)
const db = require("../models");
const tagGroup  = db.tagGroup;

exports.getMessageTts = (req, res) => {  
    const chid = req.params.chanid;
    var retprom = utils.getAdminTts([chid], dbPool)
		retprom.then((results) => {
			res.send(results)
		})
  };

  // set Active property on channel
  exports.updateActiveChannel = (req,res) => {
    tagGroup.update( { Active: req.body.Active }, 
      { where: {TagGroupID: req.body.TagGroupID } }
     ).then(() => {
      //res.status(200).send(tag);
      res.status(200).send();
     }).catch(err => {
      res.status(500).send("Error -> " + err);
     })
  };
  