import React, { useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import axios from "axios";
import "../css/import.css";

const initialData = {
  projname: "",
  projdes: "",
};

export const Import = () => {
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const [state, setState] = useState(initialData);

  const { projname, projdes } = state;

  const handleSubmit = (e) => {
    e.preventDefault();
    let newprojdetail = new FormData();
    let file = e.target.projfile.files[0];
    let fileext = file.name.substring(
      file.name.indexOf(".") + 1,
      file.name.length
    );
    if (fileext === "zip") {
      newprojdetail.append("projdes", projdes);
      newprojdetail.append("projfile", file);
      setShow(false);
      if (!projname) {
        alert(`Please give the project a name`);
      } else {
        const config = { Headers: { "content-type": "multipart/form-data" } };
        axios
          .post(
            `http://localhost:5000/api/allproject/${projname}`,
            newprojdetail,
            config
          )
          .then((response) => {
            setState({ projname: "", projdes: "" });
            window.location.reload(false);
          })
          .catch((err) => console.log(`Error:\n${err.response.data}`));
      }
    } else {
      alert(`Please only import Zip file`);
    }
  };
  const handleInputChange = (e) => {
    var { name, value } = e.target;
    if (name === "projname") {
      const limit = 45;
      if (e.target.value.length === limit+1) {
        window.alert("Username shouldn't exceed 45 characters");
      }
      value = value.slice(0, limit);
    }
    setState({ ...state, [name]: value });
  };

  return (
    <>
      <Button className="importButton" variant="primary" onClick={handleShow}>
        Import File
      </Button>

      <Modal
        className="myModal"
        show={show}
        onhide={handleClose}
        size="lg"
        aria-labelledby="contained-modal-title-vcenter"
        centered
      >
        <Modal.Header>
          <Modal.Title id="contained-modal-title-vcenter">
            New Project
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit} name="newproject">
            <Form.Group id="Projectname" className="mb-3 mw-100">
              <Form.Label>
                Project Name
                <input
                  name="projname"
                  type={"text"}
                  value={state['projname']}
                  onChange={handleInputChange}
                ></input>
              </Form.Label>
            </Form.Group>
            <Form.Group>
              <Form.Label>
                Project Description
                <textarea
                  name="projdes"
                  rows={3}
                  onChange={handleInputChange}
                ></textarea>
              </Form.Label>
            </Form.Group>
            <Form.Group controlId="formFile" className="mb-3">
              <Form.Label>
                Project Zip <input name="projfile" type="file"></input>
                {/* work on check if the file is a zip (oni accept zip file) */}
              </Form.Label>
            </Form.Group>
            <Form.Group>
              <input className="bttn" type="submit" value="Upload"></input>
              <input
                className="bttn"
                type="button"
                value="Cancel"
                onClick={handleClose}
              ></input>
            </Form.Group>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};
