const fs = require('fs')
const bitcoin = require('bitcoin')

const mysql = require('mysql')
const http = require('http')
const https = require('https')
const socketio = require('socket.io')
const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const basicAuth = require('express-basic-auth')
const utils = require('./src/utils')
const _ = require('underscore')
// Load the SDK
const AWS = require('aws-sdk')
const Stream = require('stream')

// LOAD config.js
const config = JSON.parse(fs.readFileSync('config.json', 'utf8'))

let cookieParser = require('cookie-parser');

// MYSQL server connection -----------------------------------------------------

const dbPool = mysql.createPool(config.mysql)

// Express server --------------------------------------------------------------

const credentials = {
	key: fs.readFileSync(config.ssl.key, 'utf8'),
	cert: fs.readFileSync(config.ssl.cert, 'utf8')
}

// Create an Polly client
const Polly = new AWS.Polly({
	signatureVersion: 'v4',
	region: 'us-east-1'
})

const app = express()
const httpsServer = https.createServer(credentials, app)
//const httpsServer = http.createServer(app)
const io = socketio(httpsServer)

// allow cross-origin requests
app.use(cors())

// use basic authentication. Reply with a 401 to all non-authed requests.
app.use(basicAuth(config.basicAuth))

app.use(cookieParser());

// static server for the www/ folder
app.use(express.static('www'))

// the bitcoind rest API doesn't support CORs from localhost:8989, so we
// essentially proxy a request to that API exposed at /api/block
// e.g. http://localhost:8989/api/block?index=0 gives the genesis block
app.get('/api/block', (req, res) => {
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
app.get('/api/block/messages', (req, res) => {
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

app.get('/api/filter/blocklist', (req, res) => {
	console.log(`[http]  GET ${req.url}`)
	dbPool.getConnection((err, connection) => {
		console.log('OUT HERE')
		console.log(req.query)
		utils.getBlocklist(req.query, connection, (err, list) => {
			res.send(list)
		})
	})
})


// let cookiedata = { 
// 	Tag : "", 
// 	Offset : "0",
// 	Search : ""
// } 

// d.f - copy of /api/review - old route handler 
// the search api used by the www/review CMS
app.get('/api/datatables/search.htm', (req, res) => {

	// query the database using  the provided url params
	//console.log(`[http]  GET ${req.url}`)

	// var userData = req.cookies['userData'];
  //   if (userData) {		
	// 	console.log("userData :", userData)    		
	// 	cookiedata.Offset = req.query.offset, cookiedata.Tag = req.query.tags, cookiedata.Search = req.query.search;
	// 	res.cookie("userData", JSON.stringify(cookiedata));
	// }
	// else {		
	// 	res.cookie("userData", cookiedata);
	// 	console.log("userData not set")
	// }

	//console.log("-------- req.query ------------")
	//console.log(req.query)

	dbPool.getConnection((err, connection) => {
		//req.query.limit = 5 // set the limit here
		const query = utils.buildAll(req.query, connection)

		console.log(`[mysql] ${query}`)
		connection.query(query, (error, results, fields) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				// use the original tables to count the number of times each
				// message appears in the blockchain and use socket.io to
				// stream the results to the client with the 'data-count' event
				// utils.getDataCounts(
				// 	req.query.table.replace(/_unique$/, ''),
				// 	results.map(x => x.data_hash),
				// 	connection,
				// 	function eachCount(err, dataHash, count) {
				// 		if (err) throw err
				// 		io.emit('data-count', { dataHash, count })
				// 	},
				// 	function done(err) {
				// 		if (err) throw err
				// 		connection.release()
				// 		res.send(results)
				// 	}
				// )
				res.send(results)
			}
		})
	})


	// query the database to count the number of results
	// df - changed the query here to count the number of results from the UNION
	// dbPool.getConnection((err, connection) => {
	// 	//console.log(req.query)
	// 	const countQuery = utils.unionCount(req.query, connection)
	// 	connection.query(countQuery, (error, results, fields) => {
	// 		var nc = results[0].namesCount
	// 		io.emit('search-count-un', { nc, clientId: req.query.clientId })
	// 		connection.release()
	// 	})
	// })
})

// app.get('/api/getchannels/:id', (req, res) => {
// 	//const params.id = req.params.id;
// 	var params = { id: req.params.id }
// 	dbPool.getConnection((err, connection) => {

// 		var query = utils.getchaninfo(params, connection)
// 		//console.log(`[mysql] ${query2}`)
// 		connection.query(query, (error, results) => {
// 			if (error) {
// 				throw error
// 				res.sendStaus(504)
// 				connection.release()
// 			} else {
// 				connection.release()
// 				res.send(results)
// 			}
// 		})
// 	});
// })

// d.f deleted ref to /api/review once tested
// copy of POST requests to the old /api/review handler - can change database state
// we use this endpoint to update the mysql database
app.use('/api/datatables/search.htm', bodyParser.json())
app.post('/api/datatables/search.htm', (req, res) => {
	console.log(`[https]  POST ${req.body}`)
	dbPool.getConnection((err, connection) => {
		// query for the unique table
		const queryUniq = utils.buildSQLUpdateQuery(req.body, connection)

		// query for the original table
		req.body.table = req.body.table.replace(/_unique$/, '')
		const query = utils.buildSQLUpdateQuery(req.body, connection)

		console.log(`[mysql] ${queryUniq}`)
		console.log(`[mysql] ${query}`)
		
		// update the original and unique database in tandem
		connection.query(queryUniq, cb)
		connection.query(query, cb)

		let numQueriesReturned = 0
		function cb(error, results, fields) {
			numQueriesReturned++
			if (error) {
				console.error('[error] there may now be a database missmatch between the original table and the unique table')
				res.sendStatus(504)
				connection.release()
				throw error
			} else if (numQueriesReturned == 2) {
				res.sendStatus(204)
				connection.release()
			}
		}
	})
})



// d.f. comment 
// express path for the database json 
// :dbname is a numerical querystring param representing 1-4 db tables 
app.get('/api/db/:dbname', (req, res) => {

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
// get recordset from database table
// using id & db querystring param vaules 
app.get('/api/recordset', (req, res) => {

	console.log(`[http]  GET ${req.url}`)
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

// d.f. - get data field as utf field from tables
app.get('/api/getdata', (req, res) => {

	const id = parseInt(req.query.id)
	const dbtable = req.query.db
	var params = { id: id, table: dbtable }
	dbPool.getConnection((err, connection) => {
		var query = utils.getRowData(params, connection)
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

app.get('/awsdll', function (req, res) {
	var params3 = {
		IncludeAdditionalLanguageCodes: true
	};

	Polly.describeVoices(params3, function (err, data) {
		if (err) console.log(err, err.stack); // an error occurred
		else {
			// console.log(data);           // successful response
			res.send(data)
		}
	});

})

// df - get ddbc Tags
app.get('/getdlltags', function (req, res) {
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

// d.f. - Polly call returns mp3 data
app.use('/play', bodyParser.json())
app.post('/play', (req, res) => {


	let params = {
		'Text': req.body.data,
		'OutputFormat': 'mp3',
		'VoiceId': req.body.voicedId,
		'TextType': 'ssml'
	}

	//console.log(req.body)

	console.log("------------------------ safe tag ------------------------")

	console.log(req.body.data)

	console.log("------------------------ params ------------------------")

	console.log(params)

	Polly.synthesizeSpeech(params, (err, data) => {
		if (err) {
			console.log(err.code)
		} else if (data) {

			const bufferStream = new Stream.PassThrough();
			bufferStream.end(new Buffer(data.AudioStream));

			// set audio content type
			res.set({
				'Content-Type': 'audio/mpeg',
			});

			// If the stream fails at all, make sure you end the stream. 
			bufferStream.on('error', bufferError => {
				res.status(400).end();
			});

			// Pipe it to response
			bufferStream.pipe(res);
		}
	})
});

// df - list tag categories for show ddbc view
app.get('/listtags/:taggroupid', function (req, res) {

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


app.get('/writejsontags/:taggroupid', function (req, res) {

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

// play back ssm tag db
app.use('/playtag', bodyParser.json())
app.post('/playtag', (req, res) => {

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

				let params = {
					'Text': results[0].SSML,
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

app.use('/savetags', bodyParser.json())
app.post('/savetags', (req, res) => {

	let params = {
		Tags: req.body.tags,
		Db: req.body.db,
		Id: req.body.id,
		Ssml: req.body.ssml,
		VoiceId: req.body.voiceid
	}

	console.log(params)

	dbPool.getConnection((err, connection) => {
		var query = utils.saveTts(params, connection)
		connection.query(query, [params.Id, params.Db, params.Ssml, params.VoiceId, params.Tags], (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				var servResp = {};
				servResp.success = true;
				servResp.redirect = true;
				servResp.redirectURL = "/datatables/showddbc.htm?channel=" + params.Tags;
				res.send(servResp);
			}
		})
	});
});

app.use('/edittags', bodyParser.json())
app.post('/edittags', (req, res) => {
	let params = {
		Mid: req.body.mid,
		Chid: req.body.chid,
		Ssml: req.body.ssml,
		VoiceId: req.body.voiceid,
		SortId: req.body.sortid,
		TagId: req.body.tagid
	}

	console.log(params)

	dbPool.getConnection((err, connection) => {
		var query = utils.editTts(params, connection)
		connection.query(query, [params.Mid, params.Chid, params.Ssml, params.VoiceId, params.SortId, params.TagId], (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {
				connection.release()
				var servResp = {};
				servResp.success = true;
				servResp.redirect = true;
				servResp.redirectURL = "/datatables/showddbc.htm?channel=" + params.Chid;
				res.send(servResp);
			}
		})
	});

});

// d.f. - get data field as utf field from tables
app.get('/api/geteditdata', (req, res) => {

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


app.get('/delpolly/:tmid', function (req, res) {

	dbPool.getConnection((err, connection) => {
		var query = utils.delpolly(connection)
		connection.query(query, [parseInt(req.params.tmid)], (error, results) => {
			if (error) {
				throw error
				res.sendStaus(504)
				connection.release()
			} else {

				var ch = results[0][0]['@tagid := TTS_TAG.TAGID'];
				connection.release()
				var servResp = {};
				servResp.success = true;
				servResp.redirect = true;
				servResp.redirectURL = "https://46.30.12.248:8989/datatables/showddbc.htm?channel=" + ch;
				res.send(servResp);
				//res.redirect('www/datatables/showddbc.htm');
			}
		})
	})
})

app.get('/api/getimages', (req, res) => {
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

// start the server
httpsServer.listen(config.port, () => {
	console.log(`[https]  server listening at https://localhost:${config.port}`)
})

