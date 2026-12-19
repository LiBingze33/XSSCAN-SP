const fs = require("fs");
const path = require("path");
const os = require("os");
const { spawn } = require("child_process");
const decompress = require("decompress");
const db = require("./databasecontroller");

// Directories
const SERVER_DIR = path.resolve(__dirname, "..");
const PROJECTS_DIR = path.join(SERVER_DIR, "projfolder");
const QUERIES_DIR = path.join(SERVER_DIR, "QL_files");

// Keep the CodeQL database outside the Desktop on Windows.
const CODEQL_WORK_DIR =
  process.platform === "win32"
    ? "C:\\CodeQL-Work"
    : path.join(os.tmpdir(), "xsscan-codeql");

// Use the installed Windows CodeQL executable if available.
// Otherwise use CodeQL from PATH.
const CODEQL =
  process.env.CODEQL_PATH ||
  (process.platform === "win32" && fs.existsSync("C:\\codeql\\codeql.exe")
    ? "C:\\codeql\\codeql.exe"
    : "codeql");

// Run CodeQL and display its output in the terminal.
function runCodeQL(args) {
  return new Promise((resolve, reject) => {
    console.log("\n[CodeQL] Running:", args.join(" "));

    const child = spawn(CODEQL, args, {
      cwd: SERVER_DIR,
      stdio: "inherit",
      shell: false,
    });

    child.on("error", (error) => {
      reject(error);
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`CodeQL exited with code ${code}`));
      }
    });
  });
}

// Create the upload directory for a project.
// Returns a short relative path suitable for the
// existing MySQL ProjFilePath column.
function CheckProjFolder(projname) {
  const safeName = projname.replace(/[^a-zA-Z0-9_-]/g, "_");

  if (!safeName) {
    throw new Error("Invalid project name");
  }

  const relativePath = path.join("projfolder", safeName);

  // Existing MySQL schema uses varchar(45).
  if (relativePath.length > 45) {
    throw new Error("Project name is too long");
  }

  const absolutePath = path.join(SERVER_DIR, relativePath);

  fs.mkdirSync(absolutePath, { recursive: true });

  console.log("[XSScan] Project folder:", absolutePath);

  return relativePath;
}
function setScanStatus(projid, status, errorMessage = null) {
  return new Promise((resolve, reject) => {
    db.query(
      `UPDATE xsscan.projectlist
       SET ScanStatus = ?, ScanError = ?
       WHERE ProjID = ?`,
      [status, errorMessage, projid],
      (error) => {
        if (error) reject(error);
        else resolve();
      },
    );
  });
}
// Receive an uploaded ZIP and start the scan.
async function unzip_projfile(projfilepath, projid) {
  const projectDir = path.resolve(SERVER_DIR, projfilepath);

  try {
    const files = fs.readdirSync(projectDir);

    const zipFile = files.find((file) => file.toLowerCase().endsWith(".zip"));

    if (!zipFile) {
      throw new Error("No ZIP file found");
    }

    const zipName = path.parse(zipFile).name;
    const zipPath = path.join(projectDir, zipFile);
    const sourceDir = path.join(projectDir, zipName);

    console.log(`[XSScan ${projid}] Extracting ZIP...`);

    fs.mkdirSync(sourceDir, { recursive: true });

    await decompress(zipPath, sourceDir);

    console.log(`[XSScan ${projid}] ZIP extracted`);

    // Continue to CodeQL.
    await create_db(projectDir, sourceDir, projid);
  } catch (error) {
    console.error(`[XSScan ${projid}] Scan failed:`, error);

    try {
      await setScanStatus(projid, "failed", error.message);
    } catch (dbError) {
      console.error("Failed to save scan status:", dbError);
    }
  }
}

// Create a CodeQL database from extracted source.
async function create_db(projectDir, sourceDir, projid) {
  fs.mkdirSync(CODEQL_WORK_DIR, { recursive: true });

  // Unique temporary location for each scan.
  const workDir = path.join(CODEQL_WORK_DIR, `xsscan-${projid}-${Date.now()}`);

  const databaseDir = path.join(workDir, "server.db");

  fs.mkdirSync(workDir, { recursive: true });

  console.log(`[XSScan ${projid}] Creating CodeQL database...`);

  try {
    await runCodeQL([
      "database",
      "create",
      databaseDir,
      "--language=javascript-typescript",
      `--source-root=${sourceDir}`,
    ]);

    console.log(`[XSScan ${projid}] Database created`);

    await execute_QL(databaseDir, projectDir, projid);
  } finally {
    // Only remove the temporary database after CodeQL
    // has finished. Keep the uploaded files and SARIF.
    try {
      fs.rmSync(workDir, {
        recursive: true,
        force: true,
        maxRetries: 3,
        retryDelay: 500,
      });
    } catch (error) {
      console.warn(
        `[XSScan ${projid}] Temporary cleanup failed:`,
        error.message,
      );
    }
  }
}

// Run XSScan's custom security queries.
async function execute_QL(databaseDir, projectDir, projid) {
  const reportPath = path.join(projectDir, "server.sarif");

  console.log(`[XSScan ${projid}] Running security analysis...`);

  await runCodeQL([
    "database",
    "analyze",
    databaseDir,
    QUERIES_DIR,
    "--format=sarif-latest",
    `--output=${reportPath}`,
  ]);
  await setScanStatus(projid, "completed");
  console.log(`[XSScan ${projid}] SARIF generated: ${reportPath}`);
}

// Delete project metadata.
function deletefromdb(projid) {
  db.query(
    "DELETE FROM xsscan.projectlist WHERE projid = ?",
    [projid],
    (error) => {
      if (error) {
        console.error("[XSScan] MySQL error:", error);
      }
    },
  );
}

// Delete a project and its uploaded files.
function delprojfolder(projid, filepath) {
  const target = path.resolve(SERVER_DIR, filepath);

  // Prevent deletion outside the projects directory.
  const relative = path.relative(PROJECTS_DIR, target);

  if (
    !relative ||
    relative === ".." ||
    relative.startsWith(".." + path.sep) ||
    path.isAbsolute(relative)
  ) {
    console.error("[XSScan] Invalid deletion path");
    return false;
  }

  try {
    fs.rmSync(target, {
      recursive: true,
      force: true,
    });

    if (projid != null) {
      deletefromdb(projid);
    }

    console.log("[XSScan] Project deleted:", target);

    return true;
  } catch (error) {
    console.error("[XSScan] Delete failed:", error);
    return false;
  }
}

module.exports = {
  CheckProjFolder,
  unzip_projfile,
  delprojfolder,
  deletefromdb,
};
