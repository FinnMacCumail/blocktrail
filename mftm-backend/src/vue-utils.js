const _ = require('underscore')
const fs = require('fs')

// save tts message - vue client
// app.use('/api/savetags',
async function someFunc(sql, args, pool) {

	// use stored proc to update mysql db
	let getval = await asyQuery (sql, args, pool)

	let query = "select TTS.SSML, TTS.VoiceId, TTS.MID, TTS_TAG.SORTID FROM TTS " +
			"left join TTS_TAG " +
			"on TTS_TAG.TTSID = TTS.TTSID " +
			"left join TagGroup " +
			"on TagGroup.TagGroupID = TTS_TAG.TAGID " +
			"where TagGroup.TagGroupID = ?" + 
			" order by TTS_TAG.SORTID"
		";"

	let rows = await dbquery(query, args[0], pool)
	var jsonContent = JSON.stringify(rows, null, "\n");

	let chnamequery = 'select TagGroup.TagName FROM TagGroup where TagGroup.TagGroupID = ?;' 
	let gettn = await dbquery(chnamequery, args[0], pool);
	var retrows = await writePromise(jsonContent, gettn[0].TagName)
}

const dbquery = (sql, args, pool) => {
    return new Promise((resolve, reject) => {
        pool.query(sql, args, (err, rows, fields) => {
            if (err) reject(err);
            else resolve(rows);
        })
    })
}

async function asyQuery (sql, args, pool) {
	let retval = await dbquery(sql, args, pool)
	return retval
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
// app.get('/api/listchannels'

async function getAsyncChan(args, startRow, pool) {

	let sql = 'SELECT a.db, a.block_height, a.block_hash, a.block_timestamp, a.transaction_hash, a.data_hash, a.id, a.tags, a.annotation, ' +
	'CONVERT(UNHEX(a.`data`) USING utf8mb4) as utf8_data, m.`MID`, t.`SSML`, ts.TAGID as ChanId, t.`VoiceId` ' +
	'FROM allmessages a ' +
	'left join `mftm-Mess` m on m.`ID` = a.`id` && m.TBID = a.`db` ' +
	'left join `TTS` t on t.`MID` = m.`MID` ' +
	'left join TTS_TAG ts ' +
	'on ts.TTSID = t.TTSID ' +	
	'where ts.TAGID = ?' + 
	`order by ts.SORTID LIMIT ${startRow ? Math.max(parseInt(startRow), 0) + ',' : ''}25`

	let retval = await dbquery(sql, args, pool)
	return retval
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

module.exports = {	
	dbquery,
	asyQuery,
	someFunc,
	getAsyncChan,
	getAdminTts
}