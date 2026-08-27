const fs = require("fs");
const path = require("path");



// external function
function removeDuplicates(arr) {
  return arr.filter((item, index) => arr.indexOf(item) === index);
}
function findFilesByExtension(dir) {
  const files = [];
  try{
    fs.readdirSync(dir).forEach(file => {
      if (file.endsWith(`sarif`)) {
        files.push(file);
      }
    });
    if (files.length===0){
      return null
    }else{
      return dir+"/"+files[0];
    }
  }
  catch (err){
    return "Folder not found"
  }
}

function readfiledata(filepath,srcfile,line){
  const files = fs.readdirSync(filepath); //check into the directory to put
  const zippedFiles = files.filter((file) => {
    return path.extname(file) === ".zip";
  });
  const firstZippedFile = zippedFiles[0];
  const zip_name = firstZippedFile.substring(0, firstZippedFile.length - 4);
  filepath += `/${zip_name}/${srcfile}`
  var text = fs.readFileSync(filepath).toString().split('\n');
  return (text[line-1])
}


function breakdownsarif(folder,type){
  var sarifFiles = findFilesByExtension(folder)
  if (sarifFiles === null){
    return null
  }
  else if(sarifFiles == "Folder not found"){
    return sarifFiles
  }
  let xssdict = {};
  
  let fileString = fs.readFileSync(`${sarifFiles}`, "utf8");
  let sarifFile = JSON.parse(fileString);
  let xss_data = [];

  for (let i = 0;i<sarifFile["runs"][0]["tool"]["driver"]["rules"].length;i++){
      if (sarifFile["runs"][0]["tool"]["driver"]["rules"][i]["id"] == type){
      xssdict["ruleid"] = sarifFile["runs"][0]["tool"]["driver"]["rules"][i]["id"]
      xssdict["description"]=sarifFile["runs"][0]["tool"]["driver"]["rules"][i]["properties"]["description"]
      xssdict["kind"]=sarifFile["runs"][0]["tool"]["driver"]["rules"][i]["properties"]["kind"]
      xssdict["problem severity"]=sarifFile["runs"][0]["tool"]["driver"]["rules"][i]["properties"]["problem.severity"]
      xssdict["recommendations"]=sarifFile["runs"][0]["tool"]["driver"]["rules"][i]["properties"]["recommendations"]
    }
  }
  //store xss attack data
  for (let i = 0; i < sarifFile["runs"][0]["results"].length; i++) {
    if(sarifFile["runs"][0]["results"][i]["rule"]["id"] === xssdict["ruleid"]){
      xss_data.push(sarifFile["runs"][0]["results"][i])
    }
  }
  xssdict["locations"]=xss_data
  return xssdict
}
function allxssresult(projfile) {
  const xsstype = ["stored-xss", "reflected-xss", "xss-through-dom", "bad-tag-filter","xss-through-exception","xss-unsafe-plugin","html-constructed-from-input","incomplete-html-attribute-sanitization","client-side-xss","code-injection"];
  let allxssdict={}
  for (let o = 0; o < xsstype.length; o++) {
    const xsstypedata = breakdownsarif(projfile,xsstype[o])
    if (xsstypedata===null){
      return null
    }
    else if(xsstypedata == "Folder not found"){
      return "Folder not found"
    }
    let xsslocationdict = xsstypedata["locations"]
    let allcodelocator = [];
    if (xsslocationdict.length > 0) {
      for (let i = 0; i < xsslocationdict.length; i++) {
        let locodatalist = [];
        let locodatadict = {};
        for (let x = 0;x <xsslocationdict[i]["codeFlows"][0]["threadFlows"][0]["locations"].length;x++) {
          let filepath = xsslocationdict[i]["codeFlows"][0]["threadFlows"][0]["locations"][x]["location"]["physicalLocation"]["artifactLocation"]["uri"]
          let startline=xsslocationdict[i]["codeFlows"][0]["threadFlows"][0]["locations"][x]["location"]["physicalLocation"]["region"]["startLine"]
          locodatalist.push(filepath);
          locodatalist.push(startline);
          locodatalist.push(readfiledata(projfile,filepath,startline));
        }
        locodatalist = removeDuplicates(locodatalist)
        let keyname = locodatalist.shift()
        var finalresult=[]

        for (let i = 0; i<locodatalist.length;i = i+2){
          let linelist = []
          linelist.push(locodatalist[i])
          linelist.push(locodatalist[i+1])
          finalresult.push(linelist)
        }
        locodatadict[keyname]=finalresult
        allcodelocator.push(locodatadict);
      }
      xsstypedata["locations"] = allcodelocator;
      allxssdict[renamevar(xsstype[o])]=xsstypedata
    }
  }
  return allxssdict
}
const renamevar =(name)=>{
  name = name.replace(/\W/g,"")
  name = name.charAt(0).toUpperCase() + name.slice(1)
  return name
}

module.exports = {
  allxssresult
};

