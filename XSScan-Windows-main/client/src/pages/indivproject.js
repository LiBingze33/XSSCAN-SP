import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Button, Spinner } from "react-bootstrap";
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

// Map SARIF result categories to existing React components.
const resultComponents = {
  Reflectedxss: Reflected,
  Storedxss: Stored,
  Xssthroughdom: Dom,
  Badtagfilter: Badtag,
  Htmlconstructedfrominput: Htmlconstructedfrominput,
  Incompletehtmlattributesanitization: Incompletehtmlattributesanitization,
  Xssthroughexception: Xssthroughexception,
  Xssunsafeplugin: Xssunsafeplugin,
  Clientsidexss: Clientsidexss,
  Codeinjection: Codeinjection,
};

function formatName(name) {
  return name
    .replaceAll("-", " ")
    .replaceAll(/xss/gi, "XSS")
    .replaceAll(/html/gi, "HTML");
}

export const IndivProject = () => {
  const location = useLocation();
  const projid = location.pathname.split("/").pop();

  const [results, setResults] = useState(null);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [activeTab, setActiveTab] = useState("projinfo");

  const projects = JSON.parse(sessionStorage.getItem("projectsinfo") || "[]");

  const projectdetails = projects.find(
    (project) => String(project.projid) === projid,
  );

  const projfilepath = projectdetails?.projfilepath;

  useEffect(() => {
    if (!projfilepath) {
      setStatus("error");
      setErrorMessage("Project details could not be found.");
      return;
    }

    let cancelled = false;
    let retryTimer;

    sessionStorage.removeItem("xssattack");

    setResults(null);
    setStatus("loading");

    async function checkScanStatus() {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/scan-status/${projid}`,
        );

        if (cancelled) return;

        const scanStatus = response.data.status;

        if (scanStatus === "failed") {
          setStatus("error");
          setErrorMessage(response.data.error || "CodeQL scanning failed.");
          return;
        }

        if (scanStatus === "completed") {
          const resultResponse = await axios.post(
            "http://localhost:5000/api/results/",
            {
              projid,
              projfilepath,
            },
          );

          if (cancelled) return;

          sessionStorage.setItem(
            "xssattack",
            JSON.stringify(resultResponse.data),
          );

          setResults(resultResponse.data);
          setStatus("completed");
          return;
        }

        // Still processing. Check again after 2 seconds.
        retryTimer = setTimeout(checkScanStatus, 2000);
      } catch (error) {
        if (cancelled) return;

        setStatus("error");
        setErrorMessage("Unable to check scan status. Check the backend.");
      }
    }

    checkScanStatus();

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [projid, projfilepath]);

  if (status === "loading") {
    return (
      <div className="container text-center mt-5">
        <Spinner animation="border" variant="primary" />

        <h3 className="mt-3">Scanning in progress...</h3>

        <p>XSScan is checking for the CodeQL SARIF report.</p>

        <p className="text-muted">
          Results will appear automatically when available.
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="container text-center mt-5">
        <h3>Unable to display results</h3>

        <p>{errorMessage}</p>

        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  const categories = Object.keys(results || {});

  // Render only the selected vulnerability component.
  const SelectedComponent = resultComponents[activeTab];

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-2 px-0">
          <dl>
            <dt>
              <h1 className="projtitle">{projectdetails?.projname}</h1>
            </dt>

            <dd>
              <Button
                className={
                  activeTab === "projinfo"
                    ? "vertBttnSelected"
                    : "vertBttnNotSelected"
                }
                onClick={() => setActiveTab("projinfo")}
              >
                Project Info
              </Button>
            </dd>

            {categories.map((item) => (
              <dd key={item}>
                <Button
                  className={
                    activeTab === item
                      ? "vertBttnSelected"
                      : "vertBttnNotSelected"
                  }
                  onClick={() => setActiveTab(item)}
                >
                  {formatName(results[item].ruleid)}
                </Button>
              </dd>
            ))}
          </dl>
        </div>

        <div className="col-10">
          {activeTab === "projinfo" && (
            <div className="projinfo">
              <h2>Project Description</h2>
              <p>{projectdetails?.projdes}</p>

              {categories.length === 0 && (
                <p>No vulnerabilities were reported.</p>
              )}
            </div>
          )}

          {SelectedComponent && <SelectedComponent />}
        </div>
      </div>
    </div>
  );
};
