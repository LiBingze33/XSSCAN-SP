import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "react-bootstrap";
import axios from "axios";
import Dom from "../component/dom";
import Reflected from "../component/reflected";
import Stored from "../component/stored";
import Badtag from "../component/bad-tag";
import Htmlconstructedfrominput from "../component/html-constructed-from-input";
import Incompletehtmlattributesanitization from "../component/incomplete-html-attribute-sanitization";
import Xssthroughexception from "../component/xss-through-exception";
import Xssunsafeplugin from "../component/xss-unsafe-plugin";
import Clientsidexss from "../component/client-site-xss";
import Codeinjection from "../component/code-injection";
import "../css/indiv.css";

export const IndivProject = () => {
  const projid = useLocation().pathname.slice(
    useLocation().pathname.lastIndexOf("/") + 1,
    useLocation().pathname.length
  );

  const getdata = (projid) => {
    let data = JSON.parse(sessionStorage.getItem("projectsinfo"));
    for (let i = 0; i < data.length; i++) {
      if (JSON.stringify(data[i].projid) === projid) {
        data = data[i];
      }
    }
    return data;
  };

  var projectdetails = getdata(projid);
  const loadData = async () => {
    await axios
      .post("http://localhost:5000/api/results/", {
        projid: projid,
        projfilepath: projectdetails["projfilepath"],
      })
      .then((response) => {
        sessionStorage.setItem("xssattack", JSON.stringify(response.data));
      })
      .catch((err) => {
        if (err.response.status === 404){
          sessionStorage.setItem("alert", "Missing");
        }else if(err.response.status === 425){
          sessionStorage.setItem("alert", "onhold");
        }
        window.location.replace("/");
      });
  };
  loadData();
  const [isactive, setIsactive] = useState({ id: "projinfo" });
  useEffect(() => {
  }, [isactive]);

  const showdiv = (e) => {
    setIsactive({
      id: e.target.id,
    });
  };
  let xssdata, alldata;
  try {
    alldata = JSON.parse(sessionStorage.getItem("xssattack"));
    xssdata = Object.keys(JSON.parse(sessionStorage.getItem("xssattack")));
  } catch (TypeError) {
    setTimeout(() => {
      window.location.reload(false);
    }, 1000);
  }
  function rename(name) {
    name = name.replaceAll("-", " ");
    name = name.replaceAll("xss", "XSS");
    name = name.replaceAll("html", "HTML");
    name = name.split(" ");

    for (let i = 0; i < name.length; i++) {
      name[i] = name[i][0].toUpperCase() + name[i].substr(1);
    }

    return name.join(" ");
  }
  return (
    <>
      <div className="container-fluid">
        <div className="row">
          <div className="col-2 px-0 ">
            <dl>
              <dt>
                <h1 className="projtitle">{projectdetails.projname}</h1>
              </dt>
              {xssdata.map((item, i) => (
                <dd>
                  <Button
                    className={
                      isactive.id === rename(item)
                        ? "vertBttnSelected"
                        : "vertBttnNotSelected "
                    }
                    id={rename(item)}
                    onClick={showdiv}
                  >
                    {rename(alldata[item]["ruleid"])}
                  </Button>
                </dd>
              ))}
            </dl>
          </div>
          <div className="col-10">
            <div
              className={
                isactive.id === "projinfo" ? `projinfo` : "projinfo d-none"
              }
            >
              <h2 className="d-flex justify-content-start">
                Project Description
              </h2>
              <p>{projectdetails.projdes}</p>
            </div>
            <div
              className={isactive.id === "StoredXSS" ? `stored` : "stored d-none"}
            >
              <Stored />
            </div>
            <div
              className={
                isactive.id === "ReflectedXSS" ? `reflected` : "reflected d-none"
              }
            >
              <Reflected />
            </div>
            <div className={isactive.id === "Xssthroughdom" ? `dom` : "dom d-none"}>
              <Dom />
            </div>
            <div
              className={isactive.id === "Badtagfilter" ? `badtag` : "badtag d-none"}
            >
              <Badtag />
            </div>
            <div
              className={
                isactive.id === "Xssthroughexception"
                  ? `xssthroughexception`
                  : "xssthroughexception d-none"
              }
            >
              <Xssthroughexception />
            </div>
            <div
              className={
                isactive.id === "Xssunsafeplugin"
                  ? `xssunsafeplugin`
                  : "xssunsafeplugin d-none"
              }
            >
              <Xssunsafeplugin />
            </div>
            <div
              className={
                isactive.id === "Htmlconstructedfrominput"
                  ? `htmlconstructedfrominput`
                  : "htmlconstructedfrominput d-none"
              }
            >
              <Htmlconstructedfrominput />
            </div>
            <div
              className={
                isactive.id === "IncompleteHTMLattributesanitization"
                  ? `incompletehtmlattributesanitization`
                  : "incompletehtmlattributesanitization d-none"
              }
            >
              <Incompletehtmlattributesanitization />
            </div>
            <div
              className={
                isactive.id === "ClientsideXSS"
                  ? `Clientsidexss`
                  : "Clientsidexss d-none"
              }
            >
              <Clientsidexss />
            </div>
            <div
              className={
                isactive.id === "Codeinjection"
                  ? `Codeinjection`
                  : "Codeinjection d-none"
              }
            >
              <Codeinjection />
            </div>


          </div>
        </div>
      </div>
    </>
  );
};
