const express = require('express');
const sequelize = require('./db');
const { signup, signin } = require('./controllers/auth.controller');
const { getRfidData } = require('./controllers/rfid.controller');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser'); 


dotenv.config();


const app = express();
app.use(cookieParser());


app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.send('Hello, World!');
});

app.post('/signup', signup);
app.post('/signin', signin);
app.get('/rfid', getRfidData);

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(statusCode).json({
    success: false,
    statusCode,
    message
  });
});

sequelize.sync({ force: true }).then(() => {
  console.log('Database & tables created!');
  app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
  });
}).catch(err => {
  console.error('Unable to connect to the database:', err);
});
