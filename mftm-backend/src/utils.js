const _ = require('underscore')

function getDataCounts(table, dataHashes, connection, countCb, doneCb) {

	let pairs = dataHashes.map(hash => {
		return {
			hash,
			query: `SELECT COUNT(id) FROM ${connection.escapeId(table)} WHERE data_hash = ${connection.escape(hash)};`
		}
	})

	let numQueriesReturned = 0
	pairs.forEach(pair => {
		connection.query(pair.query, (error, results, fields) => {
			numQueriesReturned++
			if (error) {
				countCb(error, null, null)
				doneCb(error)
			} else {
				countCb(null, pair.hash, results.map(x => x['COUNT(id)'])[0])
				if (numQueriesReturned == dataHashes.length) {
					doneCb(null)
				}
			}
		})
	})
}

function getResultsCount(params, connection, callback) {
	let query = buildSQLSelectQuery(params, connection)
	query = query.replace(/^SELECT \*/, 'SELECT COUNT(*)')
	query = query.replace(/ LIMIT .+;$/, ';')
	connection.query(query, (error, results, fields) => {
		if (error) callback(error, null)
		else callback(null, results.map(x => x['COUNT(*)'])[0])
	})
}

// get an array of all of the messages from a certain block (using it's index)
// from the mysql database. searches three tables:
//     - coinbase_messages
//     - address_messages
//     - op_return_messages
function getBlockMessages(index, connection, callback) {

	const done = _.after(3, callback)
	let messages = []

	var params = { block_height: index, table: 'coinbase_messages' }
	let query = buildSQLSelectQuery(params, connection)
	connection.query(query, (e, r, f) => cb(e, r, f, 'coinbase message'))

	params.table = 'address_messages'
	query = buildSQLSelectQuery(params, connection)
	connection.query(query, (e, r, f) => cb(e, r, f, 'address message'))

	params.table = 'op_return_address_messages'
	query = buildSQLSelectQuery(params, connection)
	connection.query(query, (e, r, f) => cb(e, r, f, 'OP_RETURN address message'))

	function cb(error, results, fields, type) {
		if (error) callback(error, null)
		results = _processMessageResults(results, type)
		messages = messages.concat(results)
		done(null, messages)
	}
}

// transform mysql database results into a format 
// more friendly for the front-end to receive
function _processMessageResults(results, type) {
	return results.map(result => {
		let data = result.utf8_data
		// format by adding a \n at every 20th character
		if (result.format) data = _formatUTF8(data)
		return {
			transaction_hash: result.transaction_hash,
			data: data,
			annotation: result.annotation,
			nsfw: result.nsfw == 1,
			block_timestamp: result.block_timestamp,
			type: type,
			tags: result.tags.split(',')
				.map(tag => tag.trim())
				.filter(x => x != ''),
			valid: result.valid == 1,
			format: result.format == 1
		}
	})
}

// get a list of block height indicies that contain address messages. 
// nsfw and bookmarked params act as a filter. nsfw actually == !nsfw (whoops!)
function getBlocklist(params, connection, callback) {

	const done = _.after(3, callback)
	let blocklist = []

	_getBlocklist(params, 'coinbase_messages_unique', connection, cb)
	_getBlocklist(params, 'address_messages_unique', connection, cb)
	_getBlocklist(params, 'op_return_address_messages_unique', connection, cb)

	function cb(err, res) {
		if (err) done(err, null)
		else {
			blocklist = blocklist.concat(res)
			done(null, blocklist)
		}
	}
}

// internal method to extract blocklist from a single table
function _getBlocklist(params, table, connection, callback) {

	let query = `SELECT DISTINCT block_height FROM ${table} `

	if (params.sfw || params.bookmarked || params.valid || params.search || params.tags) {

		query += 'WHERE '

		if (params.sfw) {
			query += `nsfw = 0 AND `
		}

		if (params.bookmarked) {
			query += `bookmarked = 1 AND `
		}

		if (params.valid) {
			query += `valid = 1 AND `
		}

		if (params.search) {
			query += `\`data\` LIKE CONCAT('%', HEX(${connection.escape(params.search)}), '%') AND `
		}

		if (params.tags && params.tags.length > 0) {
			query += '('
			query += params.tags.map(tag => {
				return `tags LIKE ${connection.escape('%' + tag + '%')} OR `
			}).join('').replace(/OR $/, '')
			query += ') '
		}
	}

	// remove the trailing "AND " and "OR "
	query = query.replace(/AND $/, '')

	query += 'ORDER BY block_height;'
	console.log(query)
	connection.query(query, (error, results, fields) => {
		if (error) {
			callback(error, null)
		} else {
			callback(null, results.map(res => res.block_height))
		}
	})
}

// build a semi-complex mysql query from a params object (usually GET url params)
function buildSQLSelectQuery(params, connection) {

	const supportedTables = ['coinbase_messages',
		'address_messages',
		'file_address_messages',
		'op_return_address_messages',
		'op_return_file_address_messages',
		'coinbase_messages_unique',
		'address_messages_unique',
		'op_return_address_messages_unique']

	const table = (params.table && supportedTables.indexOf(params.table) > -1)
		? params.table : 'coinbase_messages'
	// use utf8mb4 as per:
	// https://stackoverflow.com/questions/34637105/the-ultimate-emoji-encoding-scheme
	let query = `SELECT *, CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data FROM ${connection.escapeId(table)} `

	if (params.valid ||
		params.reviewed ||
		params.bookmarked ||
		params.annotated ||
		params.transaction ||
		params.search ||
		params.nsfw ||
		params.tags ||
		typeof params.block_height !== 'undefined') {

		query += `WHERE `

		if (params.valid) {
			query += `valid = ${params.valid === 'true' ? 1 : 0} AND `
		}

		if (params.reviewed) {
			query += `reviewed = ${params.reviewed === 'true' ? 1 : 0} AND `
		}

		if (params.bookmarked) {
			query += `bookmarked = ${params.bookmarked === 'true' ? 1 : 0} AND `
		}

		if (params.nsfw) {
			query += `nsfw = ${params.nsfw === 'true' ? 1 : 0} AND `
		}

		if (params.annotated === 'true') {
			query += `annotation != '' `
		} else if (params.annotated === 'false') {
			query += `annotation = '' `
		}

		if (params.transaction) {
			query += `transaction_hash = ${connection.escape(params.transaction)} AND `
		}

		if (params.search) {
			query += `\`data\` LIKE ${connection.escape('%' + params.search + '%')} AND `
		}

		if (typeof params.block_height !== 'undefined') {
			query += `block_height = ${connection.escape(params.block_height)} AND `
		}

		if (params.tags && params.tags.length > 0) {
			query += '( '
			params.tags.forEach(tag => {
				query += `tags LIKE '%,${tag},%' OR `
			})
			query = query.replace(/ OR $/, ' ) ')
		}

		// remove the trailing "AND "
		query = query.replace(/AND $/, '')
	}

	query += 'ORDER BY `id` '
	if (params.limit) {
		query += `LIMIT ${params.offset ? Math.max(parseInt(params.offset), 0) + ',' : ''}${params.limit}`
	}
	query += ';'

	return query
}

function buildAll(params, connection) {
	
	let pageNumber = params.offset 
	let pageSize = 25;
	//offset = (page - 1) * itemsPerPage
	var endRow = 0;
	let startRow = ((pageNumber -1) * pageSize) +1
	if(params.offset!=0) {
		endRow = pageNumber * pageSize
	}
	else {
		endRow = 25
	}
    
	
	console.log(startRow + " " + endRow)

	let query = 'SELECT "address_messages_unique" as db, block_height,block_hash, block_timestamp, transaction_hash, data_hash, address_messages_unique.id, tags, CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data, `mftm-Mess`.`MID`, `TTS`.`SSML`, `TTS`.`VoiceId` ' +
		`FROM address_messages_unique ` +
		'left join `mftm-Mess` on `mftm-Mess`.`ID` = `address_messages_unique`.`id` ' +
		'left join `TTS` on `TTS`.`MID` = `mftm-Mess`.`MID` '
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
		query += `UNION ` 
		query += 'SELECT "coinbase_messages_unique" as db, block_height,block_hash, block_timestamp, transaction_hash, data_hash, coinbase_messages_unique.id, tags, CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data , `mftm-Mess`.`MID`, `TTS`.`SSML`, `TTS`.`VoiceId` '
		query += `FROM coinbase_messages_unique ` +
		'left join `mftm-Mess` on `mftm-Mess`.`ID` = `coinbase_messages_unique`.`id` ' +
		'left join `TTS` on `TTS`.`MID` = `mftm-Mess`.`MID` '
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
		query +=`UNION ` 
		query += 'SELECT "op_return_address_messages_unique" as db, block_height, block_hash, block_timestamp, transaction_hash, data_hash, op_return_address_messages_unique.id, tags, CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data, `mftm-Mess`.`MID`, `TTS`.`SSML`, `TTS`.`VoiceId` ' 
		query += `FROM op_return_address_messages_unique ` +
		'left join `mftm-Mess` on `mftm-Mess`.`ID` = `op_return_address_messages_unique`.`id` ' +
		'left join `TTS` on `TTS`.`MID` = `mftm-Mess`.`MID` '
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
	// if (params.limit) {
	// 	query += `LIMIT ${startRow ? Math.max(parseInt(startRow), 0) + ',' : ''}${endRow}`
	// }

	query += `LIMIT ${startRow ? Math.max(parseInt(startRow), 0) + ',' : ''}${endRow}`

	query += ';'

	console.log(query)
	return query
}


function unionCount(params, connection) {
	let query = `SELECT COUNT(*) as namesCount FROM  (`
	query += `SELECT block_height, CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data ` +
		`FROM address_messages_unique `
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
		query += `UNION ` 
		query += `SELECT block_height,CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data ` 
		query += `FROM coinbase_messages_unique ` 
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
		query +=`UNION ` 
		query += `SELECT block_height, CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data ` 
		query += `FROM op_return_address_messages_unique `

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
	
	query += ') AS t1;'
	//console.log("-------------- union count --------------")
	//console.log(query)
	return query
}

// build a simple mysql UPDATE query from a limited params object
function buildSQLUpdateQuery(params, connection) {

	let updateVal = params.value
	if (updateVal === true) updateVal = 1
	else if (updateVal === false) updateVal = 0

	let query = `UPDATE ${connection.escapeId(params.table)} `
	query += `SET ${connection.escapeId(params.update)} = ${connection.escape(updateVal)} `
	query += `WHERE \`data\` = ${connection.escape(params.data)};`
	return query
}


// function getchaninfo(params, connection) {		

// 	let query = 'select TTS.VoiceId, TTS.SSML, TagGroup.TagName, `mftm-Mess`.`MID` from TTS ' +
// 	'left join `mftm-Mess` ' +
// 	'on TTS.MID = `mftm-Mess`.`MID` ' +
// 	`left join TTS_TAG ` +
// 	`on TTS_TAG.TTSID = TTS.TTSID ` +
// 	`left join TagGroup ` +
// 	`on TagGroup.TagGroupID = TTS_TAG.TAGID ` +
// 	'where `mftm-Mess`.`ID` = ' + params.id +
// 	`;`

// 	console.log(query)

// 	return query;	
// }

// some people format the data they save in the blockchain neatly into 20 byte
// sections to fit in the size of each address. If they do that, and we concatenate
// all addresses together, we essentially "unformat" their implied "\n" characters.
// this function returns a new string with "\n" characters injected every 20 bytes
// of the input data to re-format messages to be how the author would have originally
// intended them
function _formatUTF8(data) {
	if (data.length < 20) return
	let formatted = ''
	for (let i = 0; i < data.length - 20; i += 20) {
		formatted += data.slice(i, i + 20) + '\n'
	}
	return formatted
}

// d.f. comment
// build a semi-complex mysql query from a params object - GET url params
// 1 of 4 'unique' database tables returned
function buildSelectQueryDB(params, connection) {

	if (params == "1") {
		let query2 = `SELECT id,block_height,data,valid,tags,bookmarked,reviewed,annotation FROM coinbase_messages_unique order by id`
		query2 += ';'
		return query2
	}
	else if (params == "2") {
		let query2 = `SELECT id, block_height,data,valid,tags,bookmarked,reviewed,annotation FROM address_messages_unique order by id`
		query2 += ';'

		return query2
	}
	else if (params == "3") {
		let query2 = `SELECT id, block_height,data,filetype,valid,tags,bookmarked,reviewed,annotation FROM file_address_messages order by id`
		query2 += ';'

		return query2
	}
	else {
		let query2 = `SELECT id, block_height,data,valid,tags,bookmarked,reviewed,annotation FROM op_return_address_messages_unique order by id`
		query2 += ';'

		return query2
	}
}

// d.f. comment
// params table and id 
// form sql query using 1 of 4 'DISTINCT' unique tables  
function getDbTable(params, connection) {

	let query = `SELECT *, CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data FROM ${params.table} `
	//let query = `SELECT * FROM ${params.table}`
	query += ` WHERE id = ${params.id}`

	query += ';'

	return query
}

// d.f. comment - get uff8 data query
function getRowData(params, connection) {

	let query = `SELECT CONVERT(UNHEX(\`data\`) USING utf8mb4) as utf8_data FROM ${params.table} `
	//let query = `SELECT * FROM ${params.table}`
	query += ` WHERE id = ${params.id}`

	query += ';'

	return query
}

// df - get list of drop down options for tss Tag groups
function getTagDll(connection) {
	let query = `SELECT * FROM messages_from_the_mines.TagGroup;`
	return query;
}

// d.f. - comment
// returns a query that holds id, dat_hash and filetype for all gif, png, jpeg images in file table
function getImages(connection) {
	let query = `SELECT id, data_hash, filetype FROM messages_from_the_mines.file_address_messages `
	//let query = `SELECT * FROM ${params.table}`
	query += ` WHERE filetype = 'jpeg' OR filetype = 'gif' OR filetype = 'png'`

	query += ';'
	return query;
}


function getTagSsml(connection, taggroupid) {
	let query = "select TTS.SSML, TTS.VoiceId, TTS.MID, TTS_TAG.SORTID FROM TTS " +
		"left join TTS_TAG " +
		"on TTS_TAG.TTSID = TTS.TTSID " +
		"left join TagGroup " +
		"on TagGroup.TagGroupID = TTS_TAG.TAGID " +
		"where TagGroup.TagGroupID = " + taggroupid +
		" order by TTS_TAG.SORTID"
	";"
	return query;
}

function getDbSsml(connection, mid) {
	let query = "select TTS.SSML, TTS.VoiceId, TTS.MID, TTS_TAG.SORTID FROM TTS " +
		"left join TTS_TAG " +
		"on TTS_TAG.TTSID = TTS.TTSID " +
		"left join TagGroup " +
		"on TagGroup.TagGroupID = TTS_TAG.TAGID " +
		"where TTS.MID = " + mid +
		";"
	return query;
}

function saveTts(connection, params) {
	let query = `CALL insert_channel(?,?,?,?,?)` +
		";"
	return query;
}

function editTts(connection, params) {
	let query = `CALL edit_channel(?,?,?,?,?,?)` +
		";"
	return query;
}

//df - check for redundancy - dry (getDdSsml)
function getEditData(connection, params) {
	let query = "select TTS.SSML, TTS_TAG.SORTID, TTS.VoiceId , TTS_TAG.TAGID, " +
		"(select max(TTS_TAG.SORTID) from TTS_TAG " +
		"where TTS_TAG.TAGID = ?) as maxsort " +
		"FROM TTS  " +
		"left join TTS_TAG " +
		"on TTS_TAG.TTSID = TTS.TTSID " +
		"where TTS.MID = ?" +
		";"
	return query;
}


function delpolly(connection) {
	//let query = "delete from `mftm-Mess` where `mftm-Mess`.MID = ?"
	let query = `CALL delete_tts(?,@tagoutid)` +
		"; select @tagoutid" +
		";"
	return query;
}

module.exports = {
	buildSQLSelectQuery,
	buildSQLUpdateQuery,
	getBlocklist,
	getBlockMessages,
	getDataCounts,
	getResultsCount,
	buildSelectQueryDB,
	getDbTable,
	getImages,
	getRowData,
	getTagDll,
	getTagSsml,
	getDbSsml,
	saveTts,
	getEditData,
	delpolly,
	editTts,
	buildAll,
	unionCount
}