const fs = require('fs')
const bitcoin = require('bitcoin')

const mysql = require('mysql')
const http = require('http')
const https = require('https')
const socketio = require('socket.io')
const express = require('express')
const cors = require('cors')

const utils = require('./src/vue-utils')
const _ = require('underscore')
// Load the SDK
const AWS = require('aws-sdk')
const Stream = require('stream')
const Qs = require("qs");

// database sequalize
const db = require("./models");
const Role = db.role;

const Sequelize = require("sequelize");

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
const io = socketio(httpsServer)

// allow cross-origin requests
app.use(cors())

app.use(express.static('www/'))

// static server for the www/ folder
app.use(express.static('www/spa/'))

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
app.use(['/play', '/api/play'], express.json())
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

// insert new tts message and annotation
// using sequelize - refactor old sql stored procedure call
app.use(express.urlencoded({ extended: true }));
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

	// mftm-Mess sql insert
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
app.use('/api/updatetts', express.json())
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

	// mftm-Mess sql update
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

/*
////////////////////// CRUD //////////////////////////////////////
*/
// READ
app.get('/api/test/read', async (req, res) => {
	// console.log(f1.get('ssml'));
	// res.send(f1.get({ plain: true }));

	// if (params.search) {
	// 	query += `\`data\` LIKE ${db.sequelize.escape('%' + params.search + '%')} AND `
	// }
	let params = req.query;
	params.instid = 8;
	// https://stackoverflow.com/questions/42236837/how-to-perform-a-search-with-conditional-where-parameters-using-sequelize
	var whereStatement = {};
	const Op = Sequelize.Op;
	if (params.search)
		whereStatement.data = { [Op.like]: '%' + params.search + '%' };

	const am = await db.allMessages.findAll({
		offset: 0, limit: 25,
		order: [['block_height']],
		attributes: ['rownum', 'db', 'block_height', 'block_hash', 'block_timestamp', 'transaction_hash', 'data_hash', 'data', 'tags'],
		where: whereStatement,
		include: [{
			model: db.awsmessage,
			attributes: ['ssml', 'voiceid'],
			include: {
				model: db.installationchannel,
				as: 'installationchannel',
				attributes: ['id', 'channelname', 'installationid'],
				where: {
					installationid: params.instid
				},
				required: false
			},
		},
		{
			model: db.user,
			as: 'messannotations',
			attributes: ['username'],
		}
		],
	});

	let newArray = am.map((item) => ({
		rownum: item.rownum,
		dbtable: item.db,
		block_height: item.block_height,
		block_hash: item.block_hash,
		block_timestamp: item.block_timestamp,
		transaction_hash: item.transaction_hash,
		data_hash: item.data_hash,
		utf_data: Buffer.from(item.data, 'hex').toString('utf8'),
		tags: item.tags,
		awsmessage: item.awsmessage ? {
			id: item.awsmessage.installationchannel.get('id'),
			voiceid: item.awsmessage.voiceid,
			channelname: item.awsmessage.installationchannel.channelname.replace("-", " ").replace(/\b\w/g, function (c) {
				return c.toLowerCase();
			}),
			installationid: item.awsmessage.installationchannel.installationid
		} : null,
		annotations: item.messannotations ?
			item.messannotations.map((e) => {
				return {
					user: e.username,
					annotations: e.annotations.note
				}
			})
			: null
	}));

	console.log(newArray);
	res.send(newArray);
});


// CREATE
//app.use(express.urlencoded({extended: true}));
app.post('/api/test/create', async (req, res) => {

	let params = {
		rownum: req.body.rownum,
		dbtable: req.body.dbtable,
		ssml: req.body.ssml.split('').filter(function (x) {
			var n = x.charCodeAt(0);
			return 31 < n;
		}).join(''),
		voiceid: req.body.voiceid,
		annotation: req.body.Annotation,
		instchanid: req.body.instchanid,
		userid: req.body.userid,
		note: req.body.note
	}
	try {
		const createdmessage = await db.awsmessage.create({
			rownum: params.rownum,
			ssml: params.ssml,
			voiceid: params.voiceid,
			tableid: params.dbtable,
			instchanid: params.instchanid
		})

		await db.annotations.create({
			rownum: params.rownum,
			note: params.note,
			userid: params.userid
		})
		res.send(createdmessage);
	}
	catch (error) {
		console.log(error.message);
		res.send(error.message);
	}
});

// UPDATE
app.post('/api/test/update', async (req, res) => {

	// temp user test
	const tempuser = 'admin1';
	
	let params = {
		rownum: req.body.rownum,
		// dbtable: req.body.dbtable,
		ssml: req.body.ssml.split('').filter(function (x) {
			var n = x.charCodeAt(0);
			return 31 < n;
		}).join(''),
		voiceid: req.body.voiceid,
		// annotation: req.body.Annotation,
		// instchanid: req.body.instchanid,
		// userid: req.body.userid,
		note: req.body.note
	};

	const allmess = await db.allMessages.findOne({
		where: { rownum: params.rownum },
		include: [{
			model: db.awsmessage,
			as: 'awsmessage'
		},
		{
			model: db.user,
			as: 'messannotations',
			attributes: ['username'],
		}
		]
	});


	const awsmessage = allmess.get('awsmessage');

	const notes = allmess.get('messannotations');

	await awsmessage.update({ voiceid: params.voiceid, ssml: params.ssml });

	const getuser = notes.filter(item => item.username === tempuser);

	// getuser ? console.log("getUser: " + getuser[0]) : console.log("getuser is null");
	
	await getuser[0].annotations.update({ note: params.note });

	res.send(allmess);
});

/////////// TEST CHANNEL SEARCH ////////////////////////////////////////////////////
// READ
app.get('/api/test/chansearch', async (req, res) => {

	let params = req.query;
	let instchannelid = params.instchannelid;
	const installationid = params.installationid;
	
	const am = await db.allMessages.findAll({
		offset: 0, limit: 20,
		//order: [['block_height']],
		attributes: ['rownum', 'db', 'block_height', 'block_hash', 'block_timestamp', 'transaction_hash', 'data_hash', 'data', 'tags'],
		include: [{
			model: db.awsmessage,
			order: [['id']],
			attributes: ['ssml', 'voiceid'],
			where: {
				instchanid: instchannelid,				
			},
			include: {
				model: db.installationchannel,
				as: 'installationchannel',
				attributes: ['id', 'channelname', 'installationid'],
				where: {
					installationid: installationid
				},			
				required: true
			},
		},
		{
			model: db.user,
			as: 'messannotations',
			attributes: ['username'],
		}
		],
	});

	let newArray = am.map((item) => ({
		rownum: item.rownum,
		dbtable: item.db,
		block_height: item.block_height,
		block_hash: item.block_hash,
		block_timestamp: item.block_timestamp,
		transaction_hash: item.transaction_hash,
		data_hash: item.data_hash,
		utf_data: Buffer.from(item.data, 'hex').toString('utf8'),
		tags: item.tags,
		awsmessage: item.awsmessage ? {
			id: item.awsmessage.installationchannel.get('id'),
			voiceid: item.awsmessage.voiceid,
			channelname: item.awsmessage.installationchannel.channelname.replace("-", " ").replace(/\b\w/g, function (c) {
				return c.toLowerCase();
			}),
			installationid: item.awsmessage.installationchannel.installationid
		} : null,
		annotations: item.messannotations ?
			item.messannotations.map((e) => {
				return {
					user: e.username,
					annotations: e.annotations.note
				}
			})
			: null
	}));

	console.log(am);
	res.send(am);
});


app.get('/api/test/:id', async (req, res) => {

	var query = req.params.id;
	var formatquery = query.replace("-", " ").replace(/\b\w/g, function (c) {
		return c.toLowerCase();
	})

	const inst = await db.installation.findOne({
		where: { name: formatquery, isActive: true },
		attributes: ['name', 'isActive'],
		include: [{
			model: db.tagGroup,
			as: "instChannels",
			attributes: ["TagGroupID", "TagName"]
		}]
	});

	var channels = inst.instChannels.map((a) => ({
		TagName: a.TagName.replace("-", " ").replace(/\b\w/g, function (c) {
			return c.toUpperCase();
		}),
		TagGroupID: a.TagGroupID,
	}));

	console.log(channels);

	res.send(channels);
});


// the search api used by front end vue client
// sequelize with raw msql query
app.get('/api/searchtest', async (req, res) => {

	var SqlString = db.sequelize.escape;

	let query = 'SELECT a.db, a.block_height, a.block_hash, a.block_timestamp, a.transaction_hash, a.data_hash, a.id, a.tags, a.annotation, CONVERT(UNHEX(a.`data`) USING utf8mb4) as utf8_data, ' +
		'm.`MID`, t.ttsid ' +
		'FROM allmessages a ' +
		'left join `mftm-Mess` m ' +
		'on m.`ID` = a.`id` && m.TBID = a.`db` ' +
		'left join `TTS` t ' +
		'on t.`MID` = m.`MID` ' +

		'order by block_height LIMIT 0,25;';

	let secQuery = ''

	const retdata = await db.sequelize.query(query, {
		type: db.sequelize.QueryTypes.SELECT, logging: (sql, queryObject) => {
			sendToElasticAndLogToConsole(sql, queryObject)
		}
	});

	console.log("returned :" + retdata);

	res.send(retdata);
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

// sequalize logging debug
function sendToElasticAndLogToConsole(sql, queryObject) {
	// save the `sql` query in Elasticsearch
	console.log(sql);
	console.log('-------------------------------------------');
	console.log(queryObject);
	// use the queryObject if needed (e.g. for debugging)
}
