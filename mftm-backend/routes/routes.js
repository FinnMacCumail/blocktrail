const express = require('express')
const router = express.Router()
const bodyParser = require('body-parser')
const mysql = require('mysql')
const utils = require('../src/utils')
const fs = require('fs')
const path = require("path")

const { authJwt } = require("../middleware");

// LOAD config.js
const config = JSON.parse(fs.readFileSync(path.resolve(__dirname,'../config.json'), 'utf8'))

// MYSQL server connection -----------------------------------------------------

const dbPool = mysql.createPool(config.mysql)

// aws SDK
const AWS = require('aws-sdk')
const Stream = require('stream')
const Qs = require("qs");

// Create an Polly client
const Polly = new AWS.Polly({
	signatureVersion: 'v4',
	region: 'us-east-1'
})

router.use(function(req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

// ------------------------ mftm code ------------------------------------------

// the bitcoind rest API doesn't support CORs from localhost:8989, so we
// essentially proxy a request to that API exposed at /api/block
// e.g. http://localhost:8989/api/block?index=0 gives the genesis block
router.get('/api/block', (req, res) => {
	console.log(`[http]  GET ${req.url}`)
	const index = parseInt(req.query.index)
	// given the block index, use the bitcoind JSON RPC api to get the
	// corresponding block hash
	rpcClient.getBlockHash(index, (err, hash) => {
		if (err) {
			res.status(200).send({ error: err.message, code: err.code })
		}
		else {
			// make the "proxied" request to the bitcoind REST API using the block hash
			const url = `http://localhost:${config.bitcoinRPCClient.port}/rest/block/${hash}.json`
			http.get(url, apiRes => {

				res.set({ 'content-type': 'application/json; charset=UTF-8' })
				// couldn't get streaming to work (didn't try too hard)
				// so instead we will store the buffer in mem, yuck!
				let dat = Buffer.from('')

				apiRes.on('data', data => {
					dat += data
				})

				// once we get the result from the bitcoind REST API, forward
				// it along as the result to the original /api/block request
				apiRes.on("end", () => {
					res.end(dat)
				})
			})
		}
	})
})

// get an array of message objects for a block using it's block height index
// e.g. http://localhost:8989/api/block/messages?index=0
// could probably use some error handling in here, but ヽ(´ー｀)┌
router.get('/api/block/messages', (req, res) => {
	console.log(`[http]  GET ${req.url}`)
	const index = parseInt(req.query.index)
	dbPool.getConnection((err, connection) => {
		utils.getBlockMessages(index, connection, (err, messages) => {
			console.log('err')
			console.log(err)
			console.log('message')
			console.log(messages)
			res.json(messages)
			connection.release()
		})
	})
})

router.get('/api/filter/blocklist', (req, res) => {
	console.log(`[http]  GET ${req.url}`)
	dbPool.getConnection((err, connection) => {
		console.log('OUT HERE')
		console.log(req.query)
		utils.getBlocklist(req.query, connection, (err, list) => {
			res.send(list)
		})
	})
})

// d.f. comment 
// api called from datatables htm pages 
// express path for the database json 
// :dbname is a numerical querystring param representing 1-4 db tables 
router.get('/api/db/:dbname', (req, res) => {

	const dbname = req.params.dbname;
	//var params = { id: id, table: dbtable }
	//console.log(`[http]  GET ${req.url}`)
	dbPool.getConnection((err, connection) => {

		var query2 = utils.buildSelectQueryDB(dbname, connection)
		//console.log(`[mysql] ${query2}`)
		connection.query(query2, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				res.send(results)
			}
		})
	});
})

// d.f. comment
// called from datatables/recordview.html
// get recordset from database table
// using id & db querystring param vaules 
router.get('/api/recordset', (req, res) => {

	//console.log(`[http]  GET ${req.url}`)
	const id = parseInt(req.query.id)

	const dbtable = req.query.db

	// const id = "1"
	// const dbtable = "coinbase_messages_unique"
	var params = { id: id, table: dbtable }
	dbPool.getConnection((err, connection) => {
		var query = utils.getDbTable(params, connection)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				res.send(results)
			}
		})
	})
})

// get images for block chain gallery viewer
// // datatables/gallery.htm
router.get('/api/getimages', (req, res) => {
	dbPool.getConnection((err, connection) => {
		var query = utils.getImages(connection)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				res.send(results)
			}
		})
	})
})

// d.f. - get data field as utf field from tables
// used in datatables edit
// /datatables/polly.htm
router.get('/api/getdata', (req, res) => {

	const id = parseInt(req.query.id)
	const db = req.query.db
	var params = { id: id, table: db }
	dbPool.getConnection((err, connection) => {
		var query = utils.getRowData(params, connection)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				//console.log(results)
				res.send(results)
			}
		})
	})
})

// df - get ddbc Tags
// polly htm save and /datatables/polly.htm
router.get('/getdlltags', function (req, res) {
	dbPool.getConnection((err, connection) => {
		var query = utils.getTagDll(connection)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				//console.log(results)
				res.send(results)
			}
		})
	})
})

// showddbc.htm SAVEALL handler - used to write out list of tts for a channel
router.get('/writejsontags/:taggroupid', function (req, res) {

	dbPool.getConnection((err, connection) => {
		var query = utils.getTagSsml(connection, req.params.taggroupid)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				var holder = ""
				switch (req.params.taggroupid) {
					case "1":
						holder = "love";
						break;
					case "2":
						holder = "adverts"
						break;
					case "3":
						holder = "tales"
						break;
					case "4":
						holder = "hello-world"
						break;
					case "5":
						holder = "memorials"
						break;
					case "6":
						holder = "poetry"
						break;
					case "7":
						holder = "shout-out"
					default:
						holder = "faith"
				}

				results.forEach(obj => {
					obj.SSML = obj.SSML.split('').filter(function (x) {
						var n = x.charCodeAt(0);

						return 31 < n;
					}).join('');
				});

				var jsonContent = JSON.stringify(results, null, "\n");

				fs.writeFile("www/channels/" + holder + "/data.json", jsonContent, 'utf8', function (err) {
					if (err) {
						console.log("An error occured while writing JSON Object to File.");
						return console.log(err);
					}
					console.log("JSON file has been saved.");
				});


				res.send(results)
				//console.log(results)
				//res.send(results)

			}
		})
	})
})

// d.f. - get data field as utf field from tables
//df - called from editscript.js - editpolly.htm
router.get('/api/geteditdata', (req, res) => {

	const mid = parseInt(req.query.mid)
	const chid = parseInt(req.query.chid)
	var params = { mid: mid, chid: chid }
	dbPool.getConnection((err, connection) => {
		var query = utils.getEditData(params, connection)
		connection.query(query, [params.chid, params.mid], (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				res.send(results)
			}
		})
	})
})

// df - list tag categories for show ddbc view
router.get(['/listtags/:taggroupid','/api/listtags/:taggroupid'], function (req, res) {

	dbPool.getConnection((err, connection) => {
		var query = utils.getTagSsml(connection, req.params.taggroupid)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				//console.log(results)
				res.send(results)
			}
		})
	})
})

// aws play back in channel htm edit - datatables/showddbc.htm
// called when playall is clicked
router.use('/playtag', bodyParser.json())
router.post('/playtag', (req, res) => {

	dbPool.getConnection((err, connection) => {
		var query = utils.getDbSsml(connection, req.body.mid)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()

				//console.log(results)

				let stripval = results[0].SSML.split('').filter(function (x) {
					var n = x.charCodeAt(0);

					return 31 < n;
				}).join('');


				let params = {
					'Text': stripval,
					'OutputFormat': 'mp3',
					'VoiceId': results[0].VoiceId,
					'TextType': 'ssml'
				}

				Polly.synthesizeSpeech(params, (err, data) => {
					if (err) {
						console.log(err.code)
					} else if (data) {

						const bufferStream = new Stream.PassThrough();
						bufferStream.end(new Buffer(data.AudioStream));

						// Make sure to set your content type
						res.set({
							'Content-Type': 'audio/mpeg',
						});

						// If the stream fails at all, make sure you end the stream. 
						bufferStream.on('error', bufferError => {
							res.status(400).end();
						});

						// Pipe it to something else  (i.e. stdout)
						bufferStream.pipe(res);
					}
				})

			}
		})
	})

});

// showddbc.htm save edit 
router.use('/edittags', bodyParser.json())
router.post('/edittags', (req, res) => {

	let stripval = req.body.ssml.split('').filter(function (x) {
		var n = x.charCodeAt(0);

		return 31 < n;
	}).join('');

	let params = {
		Mid: req.body.mid,
		Chid: req.body.chid,
		Ssml: stripval,
		VoiceId: req.body.voiceid,
		SortId: req.body.sortid,
		TagId: req.body.tagid
	}

	var query = utils.editTts(params)
	utils.asyQuery(query, [params.Mid, params.Chid, stripval, params.VoiceId, params.SortId, params.TagId], dbPool)
	var servResp = {};
	servResp.success = true;
	servResp.redirect = true;
	servResp.redirectURL = "/datatables/showddbc.htm?channel=" + params.Chid;
	res.send(servResp);

});

// showddbc.htm delete tts message
// vue admin
router.get('/delpolly/:tmid', function (req, res) {

	var query = utils.delpolly()
	let results = utils.asyQuery(query, [parseInt(req.params.tmid)], dbPool)
	res.send()
})



// df - repeat of above code for new vue ui with jwt validation
// delete above once tested
router.get('/api/getmessages/:taggroupid', [authJwt.verifyToken, authJwt.isModeratorOrAdmin], bodyParser.json(), function (req, res) {

	dbPool.getConnection((err, connection) => {
		var query = utils.getTagSsml(connection, req.params.taggroupid)
		connection.query(query, (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				console.log("messages" + results)
				res.send(results)
			}
		})
	})
})



module.exports = router


