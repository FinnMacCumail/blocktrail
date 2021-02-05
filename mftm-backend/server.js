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

const routes = require('./routes/routes')
const { ttsTag } = require('./models')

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
const io = socketio(httpsServer)

// allow cross-origin requests
app.use(cors())

app.use(express.static('www/'))

// static server for the www/ folder
app.use(express.static('www/spa/'))

// d.f - copy of /api/review - old route handler 
// the search api used by both datatables search and vue client
app.get('/api/datatables/search', (req, res) => {
	let params = req.query
	dbPool.getConnection((err, connection) => {
		let pageNumber = params.offset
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

		let query = 'SELECT a.db, a.block_height, a.block_hash, a.block_timestamp, a.transaction_hash, a.data_hash, a.id, a.tags, a.annotation, CONVERT(UNHEX(a.`data`) USING utf8mb4) as utf8_data, ' +
			'm.`MID`, t.`SSML`, t.`VoiceId`, ttag.TAGID as ChanId ' +
			'FROM allmessages a ' +
			'left join `mftm-Mess` m ' +
			'on m.`ID` = a.`id` && m.TBID = a.`db` ' +
			'left join `TTS` t ' +
			'on t.`MID` = m.`MID` ' +
			'left join `TTS_TAG` ttag on `ttag`.`TTSID` = t.`TTSID` '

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
			res.send(data)
		}
	});

})

// d.f. - Polly call returns mp3 data
// play route - polly htm
// api/play route - client vue
app.use(['/play', '/api/play'], bodyParser.json())
app.post(['/play', '/api/play'], (req, res) => {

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
app.get('/api/listchannels', async (req, res) => {

	let pageNumber = req.query.offset
	let pageSize = 25;
	var endRow = 0;
	let startRow = ((pageNumber - 1) * pageSize) + 1;
	var results = await utils.getSeqChannels(req.query.taggroupid, startRow);
	res.send(results);	
})

// insert new tts message and annotation
// using sequelize - refactor old sql stored procedure call
app.use('/api/inserttts', bodyParser.json())
app.post('/api/inserttts', async (req, res) => {
	
	let params = {
		ChanId: req.body.ChanId,
		Db: req.body.Db,
		Id: req.body.Id,
		Ssml: req.body.Ssml.split('').filter(function (x) {
			var n = x.charCodeAt(0);
			return 31 < n;
		}).join(''),
		VoiceId: req.body.VoiceId,
		Annotation: req.body.Annotation
	}

	const mtfResults = await db.mftmTables.create({
		ID: params.Id,
		TBID: params.Db,
		textToSpeech: {
			SSML: params.Ssml,
			VoiceId: params.VoiceId,
		},
	}, {
		include: {
			model: db.textToSpeech,
			as: 'textToSpeech',
		},
	});

	let sortOrder = await db.ttsTag.max('SORTID', {
		where: {
			TAGID: params.ChanId
		}
	});

	const ttsResults = await db.ttsTag.create({
		TTSID: mtfResults.textToSpeech.TTSID,
		TAGID: params.ChanId,
		SORTID: ++sortOrder
	}, {
		logging: (sql, queryObject) => {
			sendToElasticAndLogToConsole(sql, queryObject)
		}
	});

	await db.allMessages.update({
		annotation: params.Annotation
	}, {
		where: {
			id: params.Id,
			db: params.Db
		}
	});

	var retprom = utils.writeToFile(params.ChanId);

	retprom.then(() => {
		res.send()
	});
})

// save tts message - vue client
app.use('/api/updatetts', bodyParser.json())
app.post('/api/updatetts', async (req, res) => {
	let params = {
		ChanId: req.body.ChanId,
		Db: req.body.Db,
		Id: req.body.Id,
		Ssml: req.body.Ssml.split('').filter(function (x) {
			var n = x.charCodeAt(0);
			return 31 < n;
		}).join(''),
		VoiceId: req.body.VoiceId,
		Mid: req.body.Mid,
		Annotation: req.body.Annotation
	}

	try {
		const mtfResults = await db.mftmTables.findOne({
			where: { MID: params.Mid },
			include: {
				model: db.textToSpeech,
				include: {
					model: db.tagGroup,
					through: db.ttsTag
				}
			}
		});

		const ttsid = mtfResults.textToSpeech.TagGroups[0].ttsTag.TTSID;
		let retTts = await mtfResults.textToSpeech.update({
			SSML: params.Ssml,
			VoiceId: params.VoiceId
		});

		if (ttsid !== params.ChanId) {
			let sortOrder = await db.ttsTag.max('SORTID', {
				where: {
					TAGID: params.ChanId
				}
			});
			await db.ttsTag.update({
				SORTID: ++sortOrder,
				TAGID: params.ChanId
			}, {
				where: { TTSID: ttsid }
			});
		}

		await db.allMessages.update({
			annotation: params.Annotation
		}, {
			where: {
				id: params.Id,
				db: params.Db
			}
		});
	
		res.send(mtfResults);
	}
	catch (error) {
		console.log(error.message);
		res.send(error.message);
	}

	var retprom = utils.writeToFile(params.ChanId);

	retprom.then(() => {
		res.send()
	})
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

