const _ = require('underscore');
const fs = require('fs');
const db = require("../models");

// write to text file
async function writeToFile(chanId) {
	const tts = await db.textToSpeech.findAll({
		attributes: ['SSML', 'VoiceId', 'MID'],
		required: false,
		include: [{
			model: db.tagGroup,
			where: { TagGroupID: chanId },
			through: {
				model: db.ttsTag,
				attributes: ['SORTID']
			}
		}]
	});

	const tagname = await db.tagGroup.findOne(
		{
			where: {
				TagGroupID: chanId
			}
		}
	);

	let nm = tts.map(item => {
		return {
			SSML: item.SSML,
			VoiceId: item.VoiceId,
			MID: item.MID,
			SORTID: item.TagGroups.map(si => si.ttsTag.SORTID)[0]
		}
	});

	var jsonContent = JSON.stringify(nm, null, "\n");
	var retrows = await writePromise(jsonContent, tagname.TagName);
}

const writePromise = (text, tags) => {
    return new Promise((resolve, reject) => {
      fs.writeFile("www/channels/" + tags + "/data.json", text, err => {
        if (err) reject(err);
        else resolve();
      });
    });
};

// list channels in client vue
// using sequelize raw query
async function getSeqChannels(tagGroupId, startRow) {
	
	let query = 'SELECT a.db, a.block_height, a.block_hash, a.block_timestamp, a.transaction_hash, a.data_hash, a.id, a.tags, a.annotation, ' +
	'CONVERT(UNHEX(a.`data`) USING utf8mb4) as utf8_data, m.`MID`, t.`SSML`, ts.TAGID as ChanId, t.`VoiceId` ' +
	'FROM allmessages a ' +
	'left join `mftm-Mess` m on m.`ID` = a.`id` && m.TBID = a.`db` ' +
	'left join `TTS` t on t.`MID` = m.`MID` ' +
	'left join TTS_TAG ts ' +
	'on ts.TTSID = t.TTSID ' +	
	'where ts.TAGID = (:tagGroupId)' + 
	` order by ts.SORTID LIMIT ${startRow ? Math.max(parseInt(startRow), 0) + ',' : ''}25`;

	const retdata = await db.sequelize.query(query, {
		replacements: {tagGroupId: tagGroupId},
		type: db.sequelize.QueryTypes.SELECT, logging: (sql, queryObject) => {
			sendToElasticAndLogToConsole(sql, queryObject)
		}
	});

	return retdata;
}

// admin edit tts
async function getAdminTts(args, pool) {

	let query = "SELECT a.db, a.id, a.annotation, CONVERT(UNHEX(a.`data`) USING utf8mb4) as utf8_data, " +
	"m.`MID`, t.`SSML`, t.`VoiceId`, ts.TAGID as ChanId " +
	"FROM allmessages a  " +
	"left join `mftm-Mess` m " +
	"on m.`ID` = a.`id` && m.TBID = a.`db` " +
	"left join `TTS` t  " +
	"on t.`MID` = m.`MID` " +
	"left join `TTS_TAG` ts on ts.TTSID = t.`TTSID` " +
	"where ts.TAGID = ?" +
	" order by m.`MID`";

	let retval = await dbquery(query, args, pool)
	return retval
}

function sendToElasticAndLogToConsole(sql, queryObject) {
	// save the `sql` query in Elasticsearch
	console.log(sql);
	console.log('-------------------------------------------');
	console.log(queryObject);
	// use the queryObject if needed (e.g. for debugging)
}

const dbquery = (sql, args, pool) => {
    return new Promise((resolve, reject) => {
        pool.query(sql, args, (err, rows, fields) => {
            if (err) reject(err);
            else resolve(rows);
        })
    })
}

module.exports = {	
	getSeqChannels,
	getAdminTts,
	writeToFile
}