CREATE DATABASE  IF NOT EXISTS xsscan;
USE xsscan;

DROP TABLE IF EXISTS projectlist;
CREATE TABLE projectlist (
  ProjID int NOT NULL AUTO_INCREMENT,
  ProjName varchar(45) NOT NULL,
  ProjDes longtext,
  ProjFilePath varchar(45) NOT NULL,
  Timestamp datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (ProjID),
  UNIQUE KEY projID_UNIQUE (ProjID),
  UNIQUE KEY projName_UNIQUE (ProjName),
  UNIQUE KEY ProjFilePath_UNIQUE (ProjFilePath)
) ENGINE=InnoDB AUTO_INCREMENT=1; 

LOCK TABLES projectlist WRITE;
UNLOCK TABLES;
