const db = require("../models");

const tagGroup  = db.tagGroup;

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
  tagGroup.update( { TagName: req.body.name }, 
            { where: {id: req.params.channelId} }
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

