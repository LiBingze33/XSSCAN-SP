import React from "react";
import "../css/xssformat.css";
import { Accordion,Table } from "react-bootstrap";


function Incompletehtmlattributesanitization() {
  if (sessionStorage.getItem("xssattack") === null) {
    window.location.reload();
  } else {
    const xssresult = JSON.parse(sessionStorage.getItem("xssattack"))["Incompletehtmlattributesanitization"];
    if (xssresult === undefined) {
      return null;
    } else {
      var data = xssresult["locations"];

      return (
        <>
          <div className="sarifInfo">
            <h3>{xssresult.ruleid}</h3>
            <p>
              <b>Recommendation</b>: {xssresult.recommendations}
            </p>
            <p>
              <b>Problem-severity</b>: {xssresult["problem severity"]}
            </p>
            <p>
              <b>Kind</b>: {xssresult.kind}
            </p>
            <p>
              <b>Description</b>: {xssresult.description}
            </p>
          </div>
          <div className="wrapper">
          <Accordion defaultActiveKey={0} flush>
              {data.map((item, i) => (
                <Accordion.Item eventKey={i}>
                  <Accordion.Header>
                    <b>Vulnerability {i + 1}</b>
                  </Accordion.Header>
                  <Accordion.Body className="d-flex justify-content-end">
                    <b>File Path :</b>
                    {Object.keys(item)}
                  </Accordion.Body>
                  <Accordion.Body>
                    <Table className="border border-dark">
                      <thead>
                        <tr>
                          <th className="border-end border-dark">Step #</th>
                          <th className="border-end border-dark">Line #</th>
                          <th className="border-end border-dark">Code</th>
                        </tr>
                      </thead>
                      <tbody>
                      {item[Object.keys(item)].map((textlist, counter) => (
                        <tr>
                          <td className="border-end border-dark">{counter + 1}</td>
                          <td className="border-end border-dark">{textlist[0]}</td>
                          <td className="border-end border-dark text-start">
                            {textlist[1]}
                          </td>
                        </tr>
                      ))}
                      </tbody>
                    </Table>
                  </Accordion.Body>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        </>
      );
    }
  }
}


export default Incompletehtmlattributesanitization;
