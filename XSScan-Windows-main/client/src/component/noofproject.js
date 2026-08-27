import React, { useState, useEffect } from "react";
import { Modal, Button, Container, ModalTitle } from "react-bootstrap";
import { Link } from "react-router-dom";
import axios from "axios";

export const NoOfProject = () => {
  const [projdata, setProjdata] = useState([]);
  const loadData = async () => {
    const response = await axios.get("http://localhost:5000/api/allproject");
    setProjdata(response.data);
    sessionStorage.setItem("projectsinfo", JSON.stringify(response.data));
    // console.log("test")
  };
  useEffect(() => {
    loadData();
  }, []);
  const getdata = (projid) => {
    let data = JSON.parse(sessionStorage.getItem("projectsinfo"));
    for (let i = 0; i < data.length; i++) {
      if (data[i].projid === projid) {
        data = data[i];
      }
    }
    return data;
  };
  const delproj = (no) => {
    let projfilepath = getdata(no).projfilepath;
    const result = async () => {
      await axios
        .delete(`http://localhost:5000/api/project/${no}`, {
          data: {
            projfilepath: projfilepath,
          },
        })
        .then((response) => {
          // console.log(response.data);
          window.location.reload(false);
        })
        .catch((err) => {
          console.log(err.response.data);
        });
    };
    result();
  };

  return (
    <>
      <Container>
        {projdata.map((project) => (
          <div
            xs={6}
            className="square border border-4 mt-3"
            key={project.projid}
          >
            <Modal.Dialog className="m-2">
              <Modal.Header>
                <ModalTitle>{project.projname}</ModalTitle>
              </Modal.Header>
              <Modal.Body>
                <p style={{height:"30px", overflow:"auto"}}>{project.projdes}</p>
              </Modal.Body>

              <Modal.Footer className="gap-2">
                <Link
                  to={{
                    pathname: `/Project/${project.projid}`,
                  }}
                >
                  <Button variant="secondary" name="projno">
                    Launch
                  </Button>
                </Link>
                <div className="vr" />
                <Button
                  variant="danger"
                  onClick={() => delproj(project.projid)}
                >
                  Remove
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </div>
        ))}
      </Container>
    </>
  );
};
