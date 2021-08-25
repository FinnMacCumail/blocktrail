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

exports.getMessageTts = (req, res) => {
  const chid = req.params.chanid;
  var retprom = utils.getAdminTts([chid], dbPool)
  retprom.then((results) => {
    res.send(results)
  })
};

// retrieve all users
exports.getAllUsers = (req, res) => {
  user.findAll({
    attributes: ['id', 'username', 'email'],
    //order: ['id'],
    include: [
      {
        model: role,
        attributes: ["name"],
        through: {
          attributes: ["name"]
        }
      },
      {
        model: installation,
        attributes: ["id", "name", "isActive"],
        order: ['id']
      }
    ]
  }).then(data => {
    res.send(data);
  })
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
  const chanAttributes = ["TagGroupID", "TagName"]


  let user1 = await user.findOne({
    where: { id: id },
    attributes: attributes,
    include: [
      {
        model: installation,
        attributes: instAttributes,
        include: [{
          model: tagGroup,
          as: "instChannels",
          attributes: chanAttributes
        }]
      }
    ]
  });

  res.send(user1);
};


// set Active property on channel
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

exports.addNewChannel = async (req, res) => {

  const tgResult = await tagGroup.create({
    TagName: req.body.newChName.replace(" ", "-").replace(/\b\w/g, function (c) {
      return c.toLowerCase();
    })
  });

  const allChannels = await tagGroup.findAll();

  res.send(allChannels);
}
