const mysql = require("mysql");

var db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "1qwer$#@!",
  database: "xsscan",
});

module.exports = db;