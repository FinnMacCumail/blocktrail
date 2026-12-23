const fs = require('fs')
const mysql = require('mysql')
const utils = require('../src/vue-utils')
// LOAD config.js
const config = JSON.parse(fs.readFileSync('config.json', 'utf8'))
const dbPool = mysql.createPool(config.mysql)
const db = require("../models");
const { role } = require('../models')
const tagGroup = db.tagGroup;
const user = db.user;
const Role = db.role;
const Op = db.Sequelize.Op;
const installation = db.installation;
const installationChannels = db.installationChannels;

// TEST READ get aws messages for the channels asociated with an installation
// will replace above  exports.getMessageTts and utils.getAdminTts([chid], dbPool) function
// NB - this now wiill be replaced by nstmesstts
exports.getinstawsmessages = async (req, res) => {

  const instid = req.params.instid;
  const am = await db.allMessages.findAll({
    offset: 0, limit: 25,
    order: [['block_height']],
    attributes: ['rownum', 'db', 'block_height', 'block_hash', 'block_timestamp', 'transaction_hash', 'data_hash', 'data', 'tags'],
    include: [{
      model: db.awsmessage,
      attributes: ['ssml', 'voiceid'],
      include: {
        model: db.installationchannel,
        as: 'installationchannel',
        attributes: ['id', 'channelname', 'installationid'],
        where: {
          installationid: instid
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
}

exports.instmesstts = async (req, res) => {

  let params = req.query;
  const installationid = params.installationid;
  const instchannelid = params.instchannelid

  const am = await db.allMessages.findAll({
    //order: [['block_height']],
    attributes: ['rownum', 'db', 'block_height', 'block_hash', 'block_timestamp', 'transaction_hash', 'data_hash', 'data', 'tags'],
    include: [{
      model: db.awsmessage,
      order: [['id']],
      attributes: ['id', 'ssml', 'voiceid'],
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
    tags: item.tags,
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

// retrieve all users
exports.getAllUsers = async (req, res) => {

  const users = await user.findAll({
    attributes: ['id', 'username', 'email'],
    //order: ['id'],
    include: [
      {
        model: role,
        attributes: ["name"],
        through: {
          attributes: ["name"]
        }
      }
    ]
  });

  console.log("users", users);

  let sentusers = users.map((user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    
    roles: user.roles.map((role) => ({
      name: role.name
    }))
  }));

  res.send(sentusers);
};

// retrieve userby Id
exports.getUser = (req, res) => {

  const id = req.params.id;

  user.findOne({
    where: { id: id },
    attributes: ['id', 'username', 'email'],
    include: [
      {
        model: role,
        attributes: ["name"],
        through: {
          attributes: ["name"]
        }
      }
    ]
  }).then(data => {
    res.send(data);
  })
};

exports.deleteuser = (req, res) => {
  const id = req.params.id
  db.user.destroy({
    where: { id: id }
  }).then(userdel => {
    console.log(`Has the Max been deleted? 1 means yes, 0 means no: ${userdel}`);
    res.send()
  });
}

exports.deleteinst = (req, res) => {
  const id = req.params.id
  installation.destroy({
    where: { id: id }
  }).then(instdel => {
    console.log(`Has the Max been deleted? 1 means yes, 0 means no: ${instdel}`);
    res.send()
  });
}

exports.updateuser = (req, res) => {
  userUpdate(req, res);
}

exports.updateins = async (req, res) => {
  try {
    await installation.update({
      isActive: req.body.isActive
    }, { where: { id: req.body.id } })

    res.send({ message: "Installation updated successfully!" });
  }
  catch (err) {
    res.status(500).send({ message: err.message });
  }
}

async function userUpdate(req, res) {
  try {
    await user.update({
      username: req.body.username,
      email: req.body.email
    }, { where: { id: req.body.id } })

    let user1 = await user.findOne({
      where: { id: req.body.id },
      include: [
        {
          model: role,
          attributes: ["name"],
          through: {
            attributes: ["name"]
          }
        },
        {
          model: installation
        }
      ]
    })

    let roles = await Role.findAll({
      where: {
        name: {
          [Op.or]: req.body.roles
        }
      }
    })

    await user1.setRoles(roles)
    if (req.body.roles.some(item => item.name = "moderator")) {
      req.body.installation.forEach(async item => {
        // if new installation id = 0 
        if (item.id === 0) {
          await installation.create({ name: item.name, userId: user1.id })
        }
        else {
          var toUpdate = await installation.findOne({
            where: { id: item.id }
          });
          toUpdate.update({ name: item.name });
        }
      });
    }
    res.send({ email: user1.email, id: user1.id, installations: user1.installations, roles: user1.roles, username: user1.username });
  }
  catch (err) {
    res.status(500).send({ message: err.message });
  }
}

// retrieve userby Id
// will be replaced by function below
// exports.getuserinst 

exports.userinstallations = async (req, res) => {
  const id = req.params.id;
  const attributes = ["id", "username"];
  const instAttributes = ["id", "name", "isActive"];
  const chanAttributes = ["id", "channelname"];

  let userinstallations = await user.findOne({
    where: { id: id },
    attributes: attributes,
    include: [
      {
        model: installation,
        attributes: instAttributes,
        include: [{
          model: db.installationchannel,
          as: "userinstchannels",
          attributes: chanAttributes
        }]
      }
    ]
  });

  res.send(userinstallations);
}

// READ test getuserinst
exports.getuserinst = async (req, res) => {

  const id = req.params.id;
  const userattributes = ["username"];
  const instAttributes = ["id", "name", "isActive"];
  const instchanattributes = ['id', 'channelname', 'installationid'];

  let getuser = await user.findOne({
    where: { id: id },
    attributes: userattributes,
    include: [
      {
        model: installation,
        attributes: instAttributes,
        include: [
          {
            model: db.installationchannel,
            as: 'installationchannels',
            attributes: instchanattributes,
          }
        ]
      }
    ]
  });

  res.send(getuser);
}


// set installation channel slider on/off
exports.updateActiveChannel = async (req, res) => {
  const association = await installationChannels.findOne({
    where: {
      installationId: req.body.InstId,
      tagGroupId: req.body.TagGroupID
    }
  })

  if (association === null) {
    await installationChannels.create({ installationId: req.body.InstId, tagGroupId: req.body.TagGroupID })
  }
  else {
    await association.destroy()
  }

  const chanAttributes = ["TagGroupID", "TagName"]
  var inschans = await installation.findOne({
    where: { id: req.body.InstId },
    include: [{
      model: tagGroup,
      as: "instChannels",
      attributes: chanAttributes
    }]
  });

  res.send(inschans.instChannels);
};

// delete channel associated to an installation
// will replace above exports.updateActiveChannel  function 
exports.deletechannel = async (req, res) => {

  const id = req.body.id;
  const instid = req.body.instid;
  const association = await db.installationchannel.destroy({
    where: {
      id: id
    }
  });

  var inschans = await installation.findOne({
    where: { id: instid },
    include: [{
      model: db.installationchannel,
      as: "installationchannels",
    }]
  });

  res.send(inschans.installationchannels);
}


// selectinstchannel 
// select channels from existing installations
// will replace above exports.updateActiveChannel function
exports.selectinstchannel = async (req, res) => {

  //const instid = req.body.instid;
  const id = req.body.id;
  const installationid = req.body.installationid;

  const attr = ["id", "channelname", "installationid"];

  // get the channel name, id & instid from a chosen installation
  const ic = await db.installationchannel.findOne({
    where: { id: id },
    attributes: attr
  });

  // add the installationchannel to sequelize model
  const newinstchannel = await db.installationchannel.create({
    channelname: ic.channelname,
    installationid: installationid
  });


  //console.log("instid: " + instid);

  const selectedmess = await db.awsmessage.findAll({
    where: { instchanid: ic.id }
  });

  const updatedmess = selectedmess.map(mess => {
    return {
      rownum: mess.rownum,
      ssml: mess.ssml,
      voiceid: mess.voiceid,
      tableid: mess.tableid,
      instchanid: newinstchannel.id
    }
  })

  //console.log(selmess);

  const bulkadd = await db.awsmessage.bulkCreate(updatedmess);
  res.send(bulkadd);
}



exports.addNewChannel = async (req, res) => {

  const tgResult = await tagGroup.create({
    TagName: req.body.newChName.replace(" ", "-").replace(/\b\w/g, function (c) {
      return c.toLowerCase();
    })
  });

  const allChannels = await tagGroup.findAll();

  res.send(allChannels);
}

// retrieve all existing roles
// for admin api when registering a new user
exports.getAllRoles = async (req, res) => {
  let roles = await Role.findAll();
  let rolesArray = roles.map(item => item.name);
  res.send(rolesArray);
}
