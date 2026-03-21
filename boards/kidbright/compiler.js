const codegen = require("./codegen");
const path = require("path");
const fs = require("fs");
const log = require("./log");
const { ipcRenderer } = require("electron");

var engine = Vue.prototype.$engine;
var G = Vue.prototype.$global;
const mkdirp = engine.util.requireFunc("mkdirp");
const moment = engine.util.requireFunc("moment");

//---- setup dir and config ----//
var boardDirectory = `${engine.util.boardDir}/${G.board.board}`;

var context = JSON.parse(
    fs.readFileSync(boardDirectory + "/context.json", "utf8"));
var config = require(boardDirectory + "/config");

var platformDir = `${engine.util.platformDir}/${config.platform}`;
var pluginDir = `${boardDirectory}/plugin`;
var toolDir = `${platformDir}/tools`;

var platformCompiler = require(platformDir + "/compiler");

function is_null(val) {
  return ((val == null) || (typeof (val) == "undefined"));
}

function is_not_null(val) {
  return (!((val == null) || (typeof (val) == "undefined")));
}

function requestMainSerialPorts() {
  return new Promise((resolve, reject) => {
    if (!ipcRenderer) {
      reject("ipc_renderer_unavailable");
      return;
    }

    const requestId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const responseChannel = `serialport-list-response:${requestId}`;
    const timeout = setTimeout(() => {
      ipcRenderer.removeAllListeners(responseChannel);
      reject("serialport_list_timeout");
    }, 10000);

    ipcRenderer.once(responseChannel, (_event, payload = {}) => {
      clearTimeout(timeout);
      if (payload && payload.ok) {
        resolve(Array.isArray(payload.ports) ? payload.ports : []);
      } else {
        reject((payload && payload.error) || "serialport_list_failed");
      }
    });

    ipcRenderer.send("serialport-list", { requestId });
  });
}

function requestMainSetClock(portname, tx_str) {
  return new Promise((resolve, reject) => {
    if (!ipcRenderer) {
      reject("ipc_renderer_unavailable");
      return;
    }

    const requestId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const responseChannel = `serialport-set-clock-response:${requestId}`;
    const timeout = setTimeout(() => {
      ipcRenderer.removeAllListeners(responseChannel);
      reject("serialport_set_clock_timeout");
    }, 15000);

    ipcRenderer.once(responseChannel, (_event, payload = {}) => {
      clearTimeout(timeout);
      if (payload && payload.ok) {
        resolve(true);
      } else {
        reject((payload && payload.error) || "serialport_set_clock_failed");
      }
    });

    ipcRenderer.send("serialport-set-clock", {
      requestId,
      portname,
      tx_str,
    });
  });
}

function listPort() {
  return new Promise(function(resolve, reject) {
    try {
      requestMainSerialPorts().then((ports) => {
        if (!Array.isArray(ports) || ports.length === 0) {
          reject("No COM PORT found");
          return;
        }

        var port_list_str = "none";
        var port_list = [];
        for (var i in ports) {
          const port = ports[i] || {};
          const comName = port.comName || port.path;
          const productId = String(port.productId || "").replace(/^0x/i, "");
          const vendorId = String(port.vendorId || "").replace(/^0x/i, "");
          if (is_not_null(comName) &&
              is_not_null(productId) &&
              is_not_null(vendorId)) {
            var uid = (vendorId + ":" + productId).toLowerCase();
            if (context.port_vid_pid.indexOf(uid) >= 0) {
              port_list.push(comName);
              if (port_list.length === 1) {
                port_list_str = comName;
              } else {
                port_list_str += ", " + comName;
              }
            }
          }
        }

        log.i("serial port enumerated (" + port_list_str + ")");
        if (port_list.length === 0) {
          reject("no COM port found");
        } else {
          resolve(port_list);
        }
      }).catch((err) => {
        log.e("port read error : " + err);
        reject(err);
      });
    } catch (err) {
      log.e("port read error : " + err);
      reject(err);
    }
  });
}

function compile(rawCode, boardName, config, cb) {
  return new Promise((resolve, reject) => {
    //--- init ---//
    var app_dir = `${boardDirectory}/build/${boardName}`;
    //--- step 1 load template and create full code ---//
    var template = fs.readFileSync(`${boardDirectory}/template.c`, "utf8");
    var {sourceCode, codeContext} = codegen.codeGenerate(rawCode, template,
                                                         config);
    //!fs.existsSync(app_dir) && fs.mkdirSync(app_dir, {recursive: true}); //create app_dir if not existing
    mkdirp.sync(app_dir);

    fs.writeFileSync(`${app_dir}/user_app.cpp`, sourceCode, "utf8");
    //--- step 3 load variable and flags ---//
    var cflags = context.cflags.map(
        f => f.replace("-Ilib", `-I"${boardDirectory}/lib`) + "\"");
    var ldflags = context.ldflags.map(
        f => f.startsWith("-Llib") ? (f.replace("-Llib",
                                                `-L"${boardDirectory}/lib`) +
            "\"") : f);
    ldflags = ldflags.map(f => f.startsWith("lib/") ? ("\"" +
        f.replace("lib/", `${boardDirectory}/lib/`) + "\"") : f);
    //--- step 4 compile
    var contextBoard = {
      board_name: boardName,
      app_dir: app_dir,
      process_dir: boardDirectory,
      cb,
    };
    var sourceFiles = codeContext.plugins_sources;
    sourceFiles.push(`${app_dir}/user_app.cpp`);
    var includeSwitch = codeContext.plugins_includes_switch;
    platformCompiler.setConfig(contextBoard);
    //(sources, boardCppOptions, boardcflags, plugins_includes_switch)
    platformCompiler.compileFiles(sourceFiles, [], cflags, includeSwitch).
    then(() => {
      return platformCompiler.archiveProgram(sourceFiles);
    }).
    then(() => {
      return platformCompiler.linkObject(ldflags);
    }).
    then(() => {
      return platformCompiler.createBin();
    }).
    then(() => {
      resolve();
    }).
    catch(msg => {
      console.log("error msg : " + msg);
      reject(msg);
    });

  });
}

function setClock(portname) {
  return new Promise((resolve, reject) => {
    var tx_str = moment().format("YYMMDD0eHHmmss");
    console.log("setting board real time clock... : " + tx_str);
    requestMainSetClock(portname, tx_str)
      .then(() => resolve())
      .catch((err) => reject(err));
  });
}

var exp = {};
Object.assign(exp, platformCompiler);
Object.assign(exp,
              {
                setClock,
                listPort,
                compile,
              },
);
//console.log(exp);
module.exports = exp;
