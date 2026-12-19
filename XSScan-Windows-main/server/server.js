const express = require("express");
const multer = require("multer");
const app = express();
const bodyParser = require("body-parser");
const cors = require("cors");
const {
  CheckProjFolder,
  unzip_projfile,
  delprojfolder,
  deletefromdb,
} = require("./middleware/cmd");
const { allxssresult } = require("./middleware/sarif_reader");
const db = require("./middleware/databasecontroller");

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/api/allproject", (req, res) => {
  const sqli = `SELECT projid,projname,projdes,projfilepath FROM xsscan.projectlist;`;
  db.query(sqli, (err, result) => {
    if (err) {
      console.log(`Error: ${err}`);
    } else {
      // console.log(result)
      res.send(result);
    }
  });
});

/*delete project */
app.delete("/api/project/:id", (req, res) => {
  let projid = req.params.id;
  let projfilepath = req.body.projfilepath;
  delprojfolder(projid, projfilepath);
  res.status(200).send("done");
});

app.post("/api/allproject/:name", function (req, res) {
  var projname = req.params.name;
  var projfilepath = CheckProjFolder(projname);
  console.log(projfilepath);
  var uploadTo = multer({
    storage: multer.diskStorage({
      destination: projfilepath,
      filename: (req, file, callback) => {
        callback(null, file.originalname);
      },
      fileFilter: function (req, file, callback) {
        // Only accept zip files
        if (file.mimetype !== "application/zip") {
          return callback(new Error("Invalid file type"));
        }
        callback(null, true);
      },
    }),
  });
  var uploadfile = uploadTo.single("projfile");
  uploadfile(req, res, function (err) {
    if (err) {
      console.log(`uploadfile error: ${err}`);
      delprojfolder(null, projfilepath);
    } else {
      var projdes = req.body.projdes;
      const sqli = `insert into xsscan.projectlist (projname,projdes,projfilepath) values (?,?,?)`;

      db.query(sqli, [projname, projdes, projfilepath], (err, result) => {
        if (err) {
          console.log(`Error: ${err}`);
          delprojfolder(null, projfilepath);
          res.status(500).send(err);
        } else {
          unzip_projfile(projfilepath, result.insertId);
          // unzip_projfile(projname, result.insertId);
          res.send(result);
        }
      });
    }
  });
});

//Sarif Reader
app.post("/api/results", (req, res) => {
  results = allxssresult(req.body.projfilepath);
  if (results == null) {
    res.sendStatus(425);
  } else if (results == "Folder not found") {
    deletefromdb(req.body.projid);
    res.status(404).send("Folder not found");
  } else {
    res.status(200).send(results);
  }
});
app.get("/api/scan-status/:id", (req, res) => {
  const sql = `
    SELECT ScanStatus, ScanError
    FROM xsscan.projectlist
    WHERE ProjID = ?
  `;

  db.query(sql, [req.params.id], (error, rows) => {
    if (error) {
      return res.status(500).json({
        error: "Database error",
      });
    }

    if (rows.length === 0) {
      return res.status(404).json({
        error: "Project not found",
      });
    }

    res.json({
      status: rows[0].ScanStatus,
      error: rows[0].ScanError,
    });
  });
});
app.listen(5000, () => {
  console.log(`Server is running on port 5000`);
});
