const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../db');

const Rfid = sequelize.define('Rfid', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  tag: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  time: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  ip: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'rfid',
  timestamps: false,
});

module.exports = Rfid;
