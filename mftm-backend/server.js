const fs = require('fs')
const bitcoin = require('bitcoin')

const mysql = require('mysql')
const http = require('http')
const https = require('https')
const socketio = require('socket.io')
const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
//const basicAuth = require('express-basic-auth')
const utils = require('./src/utils')
const _ = require('underscore')
// Load the SDK
const AWS = require('aws-sdk')
const Stream = require('stream')
const Qs = require("qs");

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
//app.use(basicAuth(config.basicAuth))


app.use(cookieParser());

app.use(express.static('www/'))

// static server for the www/ folder
app.use(express.static('www/spa/'))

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
	let params = req.query
	//console.log(`params.offset: ${params.offset}`)
	dbPool.getConnection((err, connection) => {
		let pageNumber = params.offset
		//console.log(pageNumber)
		let pageSize = 25;
		//offset = (page - 1) * itemsPerPage
		var endRow = 0;
		let startRow = ((pageNumber - 1) * pageSize) + 1
		if (params.offset != 0) {
			endRow = pageNumber * pageSize
		}
		else {
			endRow = 25
		}

		//console.log('startRow: ' + startRow)
		//console.log('endRow: ' + endRow)

		let query = 'SELECT a.db, a.block_height, a.block_hash, a.block_timestamp, a.transaction_hash, a.data_hash, a.id, a.tags, a.annotation, CONVERT(UNHEX(a.`data`) USING utf8mb4) as utf8_data, ' +
			'm.`MID`, t.`SSML`, t.`VoiceId`, tgroup.TagName ' +
			'FROM allmessages a ' +
			'left join `mftm-Mess` m ' +
			'on m.`ID` = a.`id` && m.TBID = a.`db` ' +
			'left join `TTS` t ' +
			'on t.`MID` = m.`MID` ' +
			'left join `TTS_TAG` ttag on `ttag`.`TTSID` = t.`TTSID` ' +
			'left join `TagGroup` tgroup on tgroup.TagGroupID = ttag.TAGID '
		if (params.search ||
			params.tags ||
			typeof params.block_height !== 'undefined') {

			query += `WHERE `

			if (params.search) {
				query += `\`data\` LIKE ${connection.escape('%' + params.search + '%')} AND `
			}

			if (params.tags) {
				query += `tags LIKE '%${params.tags}%' `
			}

			query = query.replace(/AND $/, '')

		}

		query += `order by block_height `

		query += `LIMIT ${startRow ? Math.max(parseInt(startRow), 0) + ',' : ''}25`

		query += ';'

		//console.log(query)

		//query += `LIMIT ${params.offset ? Math.max(parseInt(params.offset), 0) + ',' : ''}${params.limit}`

		//connection.query(query, [req.query.offset, req.query.limit], (error, results) => {
		connection.query(query, [startRow, endRow], (error, results) => {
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
				console.log(results)
				res.send(results)
			}
		})
	})
})

app.get('/api/awsdll', function (req, res) {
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
app.use('/api/play', bodyParser.json())
app.post('/api/play', (req, res) => {

	console.log(req.body.data)

	let stripval = req.body.data.split('').filter(function (x) {
		var n = x.charCodeAt(0);

		return 31 < n;
	}).join('');


	let params = {
		'Text': stripval,
		'OutputFormat': 'mp3',
		'VoiceId': req.body.voicedId,
		'TextType': 'ssml'
	}

	// console.log("------------------------ safe tag ------------------------")

	// console.log(req.body.data)

	// console.log("------------------------ params ------------------------")

	// console.log(params)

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

app.get('/api/listtags/:taggroupid', function (req, res) {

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

app.get('/api/listchannels/:taggroupid', function(req, res ){

	var retprom = utils.getAsyncChan([req.params.taggroupid], dbPool)
		retprom.then((results) => {
			res.send(results)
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

app.use('/api/savetags', bodyParser.json())
app.post('/api/savetags', (req, res) => {

	// Tags = the selected channel
	// ChannelChange = the old channel name. 
	// If this message is associated with a channel for the first time then ChannelChange will be null
	let stripval = req.body.Ssml.split('').filter(function (x) {
		var n = x.charCodeAt(0);

		return 31 < n;
	}).join('');

	let params = {
		Mid: req.body.Mid,
		Tags: req.body.Tags,
		Db: req.body.Db,
		Id: req.body.Id,
		Ssml: stripval,
		VoiceId: req.body.VoiceId,
		Annotation: req.body.Annotation,
		ChannelChange: req.body.Channelchange
	}

	// console.log(params)

	currentchannel = 8

	if (params.Tags) {
		switch (params.Tags) {
			case "love":
				currentchannel = 1;
				break;
			case "adverts":
				currentchannel = 2
				break;
			case "tales":
				currentchannel = 3
				break;
			case "hello-world":
				currentchannel = 4
				break;
			case "memorials":
				currentchannel = 5
				break;
			case "poetry":
				currentchannel = 6
				break;
			case "shout-out":
				currentchannel = 7
				break;
			default:
				currentchannel = 8
		}

		oldchannel = currentchannel
		if (params.ChannelChange) {
			switch (params.ChannelChange) {
				case "love":
					oldchannel = 1;
					break;
				case "adverts":
					oldchannel = 2
					break;
				case "tales":
					oldchannel = 3
					break;
				case "hello-world":
					oldchannel = 4
					break;
				case "memorials":
					oldchannel = 5
					break;
				case "poetry":
					oldchannel = 6
					break;
				case "shout-out":
					oldchannel = 7
					break;
				default:
					oldchannel = 8
			}
		}

	}

	console.log("MessageId : " + params.Mid)
	const url = `/spa?${Qs.stringify(params)}`;

	if (params.Mid == null) {
		var retprom = utils.someFunc(`CALL insert_with_ano(?,?,?,?,?,?)`, [params.Id, params.Db, stripval, params.VoiceId, currentchannel, params.Annotation], params.Tags, dbPool)
		retprom.then(() => {
			res.send()
		})
	}
	else {
		var retprom = utils.someFunc(`CALL edit_ch_without_sort(?,?,?,?,?,?,?,?)`, [params.Mid, oldchannel, stripval, params.VoiceId, currentchannel, params.Id, params.Db, params.Annotation], params.Tags, dbPool)
		retprom.then(() => {

			res.send()
		})
	}

	// let query = "select TTS.SSML, TTS.VoiceId, TTS.MID, TTS_TAG.SORTID FROM TTS " +
	// 		"left join TTS_TAG " +
	// 		"on TTS_TAG.TTSID = TTS.TTSID " +
	// 		"left join TagGroup " +
	// 		"on TagGroup.TagGroupID = TTS_TAG.TAGID " +
	// 		"where TagGroup.TagGroupID = " + currentchannel +
	// 		" order by TTS_TAG.SORTID"
	// 	";"

	// let rows = utils.asyQuery(query, null, dbPool)
	// var jsonContent = JSON.stringify(rows, null, "\n");
	// var retrows = utils.callWrite(jsonContent, params.Tags)
	//console.log(retrows)


	// if (params.Mid == null) {
	// 	dbPool.getConnection((err, connection) => {
	// 		connection.query(`CALL insert_with_ano(?,?,?,?,?,?)`, [params.Id, params.Db, stripval, params.VoiceId, currentchannel, params.Annotation], (error, dbres) => {
	// 			if (error) {
	// 				throw error
	// 				res.sendStaus(504)
	// 				connection.release()
	// 			} else {
	// 				connection.release()
	// 			}
	// 		})
	// 	});
	// }
	// else {
	// 	dbPool.getConnection((err, connection) => {
	// 		connection.query(`CALL edit_ch_without_sort(?,?,?,?,?,?,?,?)`, [params.Mid, oldchannel, stripval, params.VoiceId, currentchannel, params.Id, params.Db, params.Annotation], (error, dbres) => {
	// 			if (error) {
	// 				throw error
	// 				res.sendStaus(504)
	// 				connection.release()
	// 			} else {
	// 				connection.release()
	// 			}
	// 		})
	// 	});
	// }

	// dbPool.getConnection((err, connection) => {

	// 	let query = "select TTS.SSML, TTS.VoiceId, TTS.MID, TTS_TAG.SORTID FROM TTS " +
	// 		"left join TTS_TAG " +
	// 		"on TTS_TAG.TTSID = TTS.TTSID " +
	// 		"left join TagGroup " +
	// 		"on TagGroup.TagGroupID = TTS_TAG.TAGID " +
	// 		"where TagGroup.TagGroupID = " + currentchannel +
	// 		" order by TTS_TAG.SORTID"
	// 	";"

	// 	connection.query(query, (error, results) => {
	// 		if (error) {
	// 			throw error
	// 			res.sendStaus(504)
	// 			connection.release()
	// 		} else {
	// 			connection.release()
	// 			var jsonContent = JSON.stringify(results, null, "\n");

	// 			console.log(jsonContent)

	// 			fs.writeFile("www/channels/" + params.Tags + "/data.json", jsonContent, 'utf8', function (err) {
	// 				if (err) {
	// 					console.log("An error occured while writing JSON Object to File.");
	// 					return console.log(err);
	// 				}
	// 				console.log("JSON file has been saved.");
	// 			});
	// 			res.send(results)
	// 		}
	// 	})
	// })

});


app.use('/edittags', bodyParser.json())
app.post('/edittags', (req, res) => {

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

	var query = utils.delpolly()
	let results = utils.asyQuery(query, [parseInt(req.params.tmid)], dbPool)

	results.then((rows) => {
		let ch = rows[0][0]['@tagid := TTS_TAG.TAGID'];
		var servResp = {};
		servResp.success = true;
		servResp.redirect = true;
		servResp.redirectURL = "/datatables/showddbc.htm?channel=" + ch
		res.send(servResp);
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

