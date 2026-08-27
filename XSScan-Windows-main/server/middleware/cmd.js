var exec = require("child_process").exec;
const fs = require("fs");
const decompress = require("decompress");
const path = require("path");
const db = require("./databasecontroller");

let Gprojid, Gprojfilepath;

// create ProjFolder folder to store project#
function CreateProjFolder() {
  exec("mkdir ../server/projfolder", (error, stdout, stderr) => {
    if (error) {
      console.log(`error: ${error.message}`);
      return;
    }
  });
}

// Check for ProjFolder folder
function CheckProjFolder(projname) {
  //Check for ../projfolder in server
  exec(`cd ../server/projfolder`, (error, stdout, stderr) => {
    if (error) {
      CreateProjFolder();
      CheckProjFolder(projname);
      return;
    }
  });
  projname = projname.replace(/[^A-Z0-9]+/ig, "_");
  // if ProjFolder is present --> run create indiv project
  Gprojfilepath = `..\\server\\projfolder\\${projname}\\`;
  return Gprojfilepath;
}

//unzip given zip file
function unzip_projfile(projfilepath,projid) {
  // let filepath = `./projfolder/${projname}/`;
  Gprojid = projid
  const files = fs.readdirSync(projfilepath); //check into the directory to put
  const zippedFiles = files.filter((file) => {
    return path.extname(file) === ".zip";
  });
  const firstZippedFile = zippedFiles[0];
  const zip_name = firstZippedFile.substring(0, firstZippedFile.length - 4);

  decompress(`${projfilepath}${firstZippedFile}`, `${projfilepath}${zip_name}`)
    .then((files) => {
      create_db(projfilepath, zip_name);
    })
    .catch((error) => {
      console.log(`decompress: ${error}`);
      delprojfolder(Gprojid, Gprojfilepath);
    });
}

//create db for codeql
function create_db(filepath, zip_name) {
  let command = `codeql database create ${filepath}/server.db --language=javascript --source-root=${filepath}/${zip_name}`;
  exec(command, (error, stdout, stderr) => {
    if (!error) {
      execute_QL(filepath);
      return;
    }
    console.log(`error: ${error.message}`);
    delprojfolder(Gprojid, Gprojfilepath);
    // console.log(`stderr: ${stderr} \n stdout: ${stdout}`);
  });
}

function execute_QL(filepath) {
  let command = `codeql database analyze ${filepath}server.db ./QL_files --format=sarif-latest --output=${filepath}server.sarif --download`;
  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.log(`execute_QL() error: ${error}`);
      delprojfolder(Gprojid, Gprojfilepath);
      return;
    }
    console.log("execute_QL completed");
  });
}

function delprojfolder(projid,filepath) {
  if (projid != null){
    deletefromdb(projid)
  }
  exec(`rmdir /s /q ${filepath}`, (error, stdout, stderr) => {
    if (error) {
      console.log(`Error in delprojfolder: ${error}`);
      return false;
    } else {
      // console.log(`stderr: ${stderr} \n stdout: ${stdout}`);
      return true;
    }
  });
}

function deletefromdb(projid) {
  const sqli = `delete from xsscan.projectlist where projid = ?`;
  db.query(sqli, projid, (err, result) => {
    if (err) {
      console.log(`Error: ${err}`);
    }
  });
}

module.exports = {
  CheckProjFolder,
  unzip_projfile,
  delprojfolder,
  deletefromdb
};
