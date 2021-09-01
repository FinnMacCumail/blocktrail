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

function sendToElasticAndLogToConsole(sql, queryObject) {
	// save the `sql` query in Elasticsearch
	console.log(sql);
	console.log('-------------------------------------------');
	console.log(queryObject);
	// use the queryObject if needed (e.g. for debugging)
}

module.exports = {
	writeToFile
}