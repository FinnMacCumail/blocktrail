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

exports.getMessageTts = (req, res) => {
  const chid = req.params.chanid;
  var retprom = utils.getAdminTts([chid], dbPool)
  retprom.then((results) => {
    res.send(results)
  })
};

// set Active property on channel
exports.updateActiveChannel = (req, res) => {
  tagGroup.update({ Active: req.body.Active },
    { where: { TagGroupID: req.body.TagGroupID } }
  ).then(() => {
    //res.status(200).send(tag);
    res.status(200).send();
  }).catch(err => {
    res.status(500).send("Error -> " + err);
  })
};

// retrieve all users
exports.getAllUsers = (req, res) => {
  user.findAll({
    attributes: ['id', 'username', 'email'],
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
        as: "installations",
        attributes: ['name']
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

exports.updateuser = (req, res) => {
  user.update({
    username: req.body.username,
    email: req.body.email
  }, { where: { id: req.body.id } })
  .then(() => {
  user.findOne({
    where: { id: req.body.id },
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
  }).then(user => {
    Role.findAll({
      where: {
        name: {
          [Op.or]: req.body.roles
        }
      }
    }).then(roles => {
      user.setRoles(roles).then(() => {
        res.send({ message: "User registered successfully!" });
      });
    })
  })
}).catch(err => {
  res.status(500).send("Error -> " + err);
});

}
