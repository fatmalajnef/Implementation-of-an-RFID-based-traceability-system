const Rfid = require('../models/rfid.model');

const getRfidData = async (req, res, next) => {
  try {
    const data = await Rfid.findAll();
    res.json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = { getRfidData };
