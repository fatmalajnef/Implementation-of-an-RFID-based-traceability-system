const Admin = require('../models/model.admin');
const bcryptjs = require('bcryptjs');
const { errorHandler } = require('../utiles/error');
const jwt = require('jsonwebtoken');

const signup = async (req, res, next) => {
  const { adminname, email, password } = req.body;

  if (!adminname || !email || !password || adminname === "" || email === "" || password === "") {
    return next(errorHandler(400, "all fields are required"));
  }

  const hashedPassword = bcryptjs.hashSync(password, 10);

  try {
    const newAdmin = await Admin.create({ adminname, email, password: hashedPassword });
    res.json("Signup successful");
  } catch (error) {
    return next(error);
  }
};

const signin = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password || email === "" || password === "") {
    return next(errorHandler(400, "all fields are required!"));
  }

  try {
    const validAdmin = await Admin.findOne({ where: { email } });

    if (!validAdmin) {
      return next(errorHandler(404, "admin not found!"));
    }

    const validPassword = bcryptjs.compareSync(password, validAdmin.password);

    if (!validPassword) {
      return next(errorHandler(400, "invalid password!"));
    }

    const token = jwt.sign({ id: validAdmin.id }, process.env.JWT_SECRET);

    const { password: pass, ...rest } = validAdmin.toJSON();

    res.status(200).cookie("access_token", token, {
      httpOnly: true,
    }).json(rest);
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, signin };
