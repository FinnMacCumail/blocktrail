const _ = require('underscore')
const fs = require('fs')

// save tts message - vue client
// app.use('/api/savetags',
async function someFunc(sql, args, channelname, pool) {

	await asyQuery (sql, args, pool)
	let query = "select TTS.SSML, TTS.VoiceId, TTS.MID, TTS_TAG.SORTID FROM TTS " +
			"left join TTS_TAG " +
			"on TTS_TAG.TTSID = TTS.TTSID " +
			"left join TagGroup " +
			"on TagGroup.TagGroupID = TTS_TAG.TAGID " +
			"where TagGroup.TagGroupID = " + currentchannel +
			" order by TTS_TAG.SORTID"
		";"

	let rows = await dbquery(query, null, pool)
	var jsonContent = JSON.stringify(rows, null, "\n");
	var retrows = await writePromise(jsonContent, channelname)
}

const dbquery = (sql, args, pool) => {
    return new Promise((resolve, reject) => {
        pool.query(sql, args, (err, rows, fields) => {
            //console.log(rows);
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
	'CONVERT(UNHEX(a.`data`) USING utf8mb4) as utf8_data, m.`MID`, t.`SSML`, tg.TagName, t.`VoiceId` ' +
	'FROM allmessages a ' +
	'left join `mftm-Mess` m on m.`ID` = a.`id` && m.TBID = a.`db` ' +
	'left join `TTS` t on t.`MID` = m.`MID` ' +
	'left join TTS_TAG ts ' +
	'on ts.TTSID = t.TTSID ' +
	'left join TagGroup tg ' +
	'on tg.TagGroupID = ts.TAGID  ' +
	'where tg.TagGroupID = ?' + 
	//'order by ts.SORTID LIMIT 0,25;'
	`order by ts.SORTID LIMIT ${startRow ? Math.max(parseInt(startRow), 0) + ',' : ''}25`

	//query += `LIMIT ${startRow ? Math.max(parseInt(startRow), 0) + ',' : ''}25`

	let retval = await dbquery(sql, args, pool)
	return retval
}

module.exports = {	
	dbquery,
	asyQuery,
	someFunc,
	getAsyncChan
}