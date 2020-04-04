const fs = require('fs')
const bitcoin = require('bitcoin')

const mysql = require('mysql')
const http = require('http')
const https = require('https')
const socketio = require('socket.io')
const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const utils = require('./src/vue-utils')
const _ = require('underscore')
// Load the SDK
const AWS = require('aws-sdk')
const Stream = require('stream')
const Qs = require("qs");

// database sequalize
const db = require("./models");
const Role = db.role;

db.sequelize.sync()
// force: true will drop the table if it already exists
// db.sequelize.sync({force: true}).then(() => {
//   console.log('Drop and Resync Database with { force: true }');
//   initial();
// });

const routes = require('./routes/routes')

// LOAD config.js
const config = JSON.parse(fs.readFileSync('config.json', 'utf8'))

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


//app.use(cookieParser());

app.use(express.static('www/'))

// static server for the www/ folder
app.use(express.static('www/spa/'))

// d.f - copy of /api/review - old route handler 
// the search api used by both datatables search and vue client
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

app.use(routes)
// routes
require('./routes/auth.routes')(app);
require('./routes/user.routes')(app);

// aws call to get list of all amazon voices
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

// d.f. - Polly call returns mp3 data
// play route - polly htm
// api/play route - client vue
app.use(['/play','/api/play'], bodyParser.json())
app.post(['/play','/api/play'], (req, res) => {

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

// list channels in client vue
app.get('/api/listchannels', function(req, res ){
		let pageNumber = req.query.offset
		let pageSize = 25;
		var endRow = 0;
		let startRow = ((pageNumber - 1) * pageSize) + 1

	var retprom = utils.getAsyncChan([req.query.taggroupid], startRow, dbPool)
		retprom.then((results) => {
			res.send(results)
		})
})

// save tts message - vue client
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
	//const url = `/spa?${Qs.stringify(params)}`;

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
});

// start the server
httpsServer.listen(config.port, () => {
	console.log(`[https]  server listening at https://localhost:${config.port}`)
})

function initial() {
	Role.create({
	  id: 1,
	  name: "user"
	});
   
	Role.create({
	  id: 2,
	  name: "moderator"
	});
   
	Role.create({
	  id: 3,
	  name: "admin"
	});
  }

