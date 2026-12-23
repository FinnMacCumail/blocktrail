const db = require("../models");
const Sequelize = require("sequelize");

const tagGroup = db.tagGroup;

exports.allAccess = (req, res) => {
	res.status(200).send("Public Content.");
};

exports.userBoard = (req, res) => {
	res.status(200).send("User Content.");
};

exports.adminBoard = (req, res) => {
	//res.status(200).send("Admin Content.");
	res.send();
};

exports.moderatorBoard = (req, res) => {
	res.status(200).send("Moderator Content.");
};

// Post a Channel
exports.create = (req, res) => {
	// Save to MySQL database
	tagGroup.create({
		TagName: req.body.name
	}).then(tag => {
		// Send created tag to client
		res.send(tag);
	}).catch(err => {
		res.status(500).send("Error -> " + err);
	})
};

// Find a Channels by Id
exports.findById = (req, res) => {
	tagGroup.findById(req.params.channelId).then(tags => {
		res.send(tags);
	}).catch(err => {
		res.status(500).send("Error -> " + err);
	})
};

// Update a Channel
exports.update = (req, res) => {
	tagGroup.update({ TagName: req.body.name },
		{ where: { id: req.params.channelId } }
	).then(() => {
		res.status(200).send(tag);
	}).catch(err => {
		res.status(500).send("Error -> " + err);
	})
};

// Delete a Channel by Id
exports.delete = (req, res) => {
	const id = req.params.channelId;
	tagGroup.destroy({
		where: { id: id }
	}).then(() => {
		res.status(200).send('Channel has been deleted!');
	}).catch(err => {
		res.status(500).send("Error -> " + err);
	});
};

// get installation channels for public search/message listing
// TODO installationId from path segment name of installation
exports.getinstallationchannels = async (req, res) => {

	const instid = req.query.instid;
	const attributes = ['id', 'channelname', 'installationid'];
	db.installationchannel.findAll({
		where: {
			// installationid: instid
			installationid: 8
		},
		attributes: attributes
	}).then(ic => {
		res.send(ic);
	}).catch(err => {
		res.status(500).send("Error -> " + err);
	});
}

// public api message search 
///////////////////////  NB - INSTID NEEDS TO BE SENT - TEMPORARILY HARD CODED ////////////////////////////
exports.messagesearch = async (req, res) => {
	let params = req.query;
	let pageNumber = params.offset
	let pageSize = 25;
	let startRowCal = ((pageNumber - 1) * pageSize) + 1;
	const startRow = Number.isFinite(startRowCal) ? Math.max(parseInt(startRowCal), 0) : 0;

	// TEMPORARILY HARD CODED
	params.instid = 8;

	// https://stackoverflow.com/questions/42236837/how-to-perform-a-search-with-conditional-where-parameters-using-sequelize
	var whereStatement = {};
	const Op = Sequelize.Op;
	if (params.search)
		whereStatement.data = { [Op.like]: '%' + params.search + '%' };

	const am = await db.allMessages.findAll({
		offset: startRow, limit: 25,
		order: [['block_height']],
		attributes: ['rownum', 'db', 'block_height', 'block_hash', 'block_timestamp', 'transaction_hash', 'data_hash', 'data'],
		where: whereStatement,
		include: [{
			model: db.awsmessage,
			attributes: ['id', 'ssml', 'voiceid'],
			include: {
				model: db.installationchannel,
				as: 'installationchannel',
				attributes: ['id', 'channelname'],
				where: {
					installationid: params.instid
				},
				required: false
			},
		},
		{
			model: db.annotations,
			as: 'messannotations',
			include: {
				model: db.user,
				as: 'userano',
				attributes: ['username']
			}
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
		utf8_data: Buffer.from(item.data, 'hex').toString('utf8'),
		//tags: item.tags,
		installationid: params.instid,
		rownum: item.rownum,
		awsmessage: item.awsmessage ? {
			awsmessageid: item.awsmessage.id,
			channelid: item.awsmessage.installationchannel.get('id'),
			voiceid: item.awsmessage.voiceid,
			channelname: item.awsmessage.installationchannel.channelname.replace("-", " ").replace(/\b\w/g, function (c) {
				return c.toUpperCase();
			}),
			//installationid: item.awsmessage.installationchannel.installationid,
			ssml: item.awsmessage.ssml
		} : {
			awsmessageid: null,
			channelid: null,
			voiceid: null,
			channelname: null,
			//installationid: null,
			ssml: null
		},
		annotations: item.messannotations ?
			item.messannotations.map((e) => {
				return {
					user: e.userano.get('username'),
					annotations: e.note
				}
			})
			: null
	}));
	res.send(newArray);
}

exports.listchannels = async (req, res) => {
	let params = req.query;

	let pageNumber = params.offset
	let pageSize = 25;
	let startRowCal = ((pageNumber - 1) * pageSize) + 1;
	const startRow = Number.isFinite(startRowCal) ? Math.max(parseInt(startRowCal), 0) : 0;

	let instchannelid = params.instchannelid;
	const installationid = params.installationid;

	const am = await db.allMessages.findAll({
		offset: startRow, limit: 25,
		attributes: ['rownum', 'db', 'block_height', 'block_hash', 'block_timestamp', 'transaction_hash', 'data_hash', 'data'],
		include: [{
			model: db.awsmessage,
			order: [['id']],
			attributes: ['id','ssml', 'voiceid'],
			where: { ...(instchannelid !== undefined && { instchanid: instchannelid }) },
			include: {
				model: db.installationchannel,
				as: 'installationchannel',
				attributes: ['id', 'channelname', 'installationid'],
				where: { ...(installationid !== undefined && { installationid: installationid }) },
				required: true
			},
		},
		{
			model: db.annotations,
			as: 'messannotations',
			include: {
				model: db.user,
				as: 'userano',
				attributes: ['username']
			}
		}
		],
	});
	console.log(am)
	
	let newArray = am.map((item) => ({
		rownum: item.rownum,
		dbtable: item.db,
		block_height: item.block_height,
		block_hash: item.block_hash,
		block_timestamp: item.block_timestamp,
		transaction_hash: item.transaction_hash,
		data_hash: item.data_hash,
		utf8_data: Buffer.from(item.data, 'hex').toString('utf8'),
		installationid: params.installationid,
		rownum: item.rownum,
		awsmessage: item.awsmessage ? {
			awsmessageid: item.awsmessage.id,
			channelid: item.awsmessage.installationchannel.get('id'),
			voiceid: item.awsmessage.voiceid,
			channelname: item.awsmessage.installationchannel.channelname.replace("-", " ").replace(/\b\w/g, function (c) {
				return c.toUpperCase();
			}),
			ssml: item.awsmessage.ssml
		} : {
			awsmessageid: null,
			channelid: null,
			voiceid: null,
			channelname: null,
			ssml: null
		},
		annotations: item.messannotations ?
			item.messannotations.map((e) => {
				return {
					user: e.userano.get('username'),
					annotations: e.note
				}
			})
			: null
	}));	

	res.send(newArray);
}

exports.inserttts = async (req, res) => {

	let params = {
		chanid: req.body.chanid,
		dbtable: req.body.dbtable,
		ssml: req.body.ssml.split('').filter(function (x) {
			var n = x.charCodeAt(0);
			return 31 < n;
		}).join(''),
		voiceid: req.body.voiceid,
		annotation: req.body.annotation,
		userid: req.body.userid,
		instchanid: req.body.installationid,
		rownum: req.body.rownum,
		awsid: req.body.awsid
	}

	// console.log(params)

	if (params.awsid === null) {
		// insert new record into awsmessage
		let aws = await db.awsmessage.create({
			rownum: params.rownum,
			ssml: params.ssml,
			voiceid: params.voiceid,
			tableid: params.dbtable,
			instchanid: params.chanid
		})

		if (params.annotation.length > 0) {
			await db.annotations.create({
				rownum: params.rownum,
				note: params.annotation,
				userid: params.userid
			})
		}
	}
	else {
		let updatedmessage = await db.awsmessage.update({
			ssml: params.ssml,
			voiceid: params.voiceid,
			instchanid: params.chanid
		}, {
			where: { id: params.awsid }
		})

		if (params.annotation) {
			await db.annotations.create({
				rownum: params.rownum,
				note: params.annotation,
				userid: params.userid
			})
		}
	}

	// TEMPORARILY HARD CODED
	params.instid = 8;

	const am = await db.allMessages.findOne({
		order: [['block_height']],
		attributes: ['rownum', 'db', 'block_height', 'block_hash', 'block_timestamp', 'transaction_hash', 'data_hash', 'data'],
		where: { rownum: params.rownum },
		include: [{
			model: db.awsmessage,
			attributes: ['id', 'ssml', 'voiceid'],
			include: {
				model: db.installationchannel,
				as: 'installationchannel',
				attributes: ['id', 'channelname'],
				where: {
					installationid: params.instid
				},
				required: false
			},
		},
		{
			model: db.annotations,
			as: 'messannotations',
			include: {
				model: db.user,
				as: 'userano',
				attributes: ['username']
			}
		}
		],
	});

	let retObj = {
		rownum: am.rownum,
		awsmessage: {
			awsmessageid: am.awsmessage.awsmessageid,
			channelid: am.awsmessage.installationchannel.get('id'),
			voiceid: am.awsmessage.voiceid,
			channelname: am.awsmessage.installationchannel.channelname.replace("-", " ").replace(/\b\w/g, function (c) {
				return c.toUpperCase();
			})
		},
		installationid: am.awsmessage.installationchannel.installationid,
		annotations: am.messannotations ? am.messannotations.map(item => {
			return {
				user: item.userano.username,
				annotations: item.note
			}
		}) : null
	};

	res.send(retObj);

}