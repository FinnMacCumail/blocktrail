const fs = require('fs')
const mysql = require('mysql')
const utils = require('../src/vue-utils')
// LOAD config.js
const config = JSON.parse(fs.readFileSync('config.json', 'utf8'))
const dbPool = mysql.createPool(config.mysql)

exports.getMessageTts = (req, res) => {  
    const chid = req.params.chanid;
    var retprom = utils.getAdminTts([chid], dbPool)
		retprom.then((results) => {
			res.send(results)
		})
  };
  