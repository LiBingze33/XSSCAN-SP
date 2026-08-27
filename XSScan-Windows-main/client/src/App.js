import "bootstrap/dist/css/bootstrap.min.css";
import { Container, Nav, Navbar, Image } from "react-bootstrap";
import { BrowserRouter, Route, Routes, Link } from "react-router-dom";
import "./App.css";
import { AllProjects } from "./pages/allprojects";
import { IndivProject } from "./pages/indivproject";


function App() {
    return (
    <BrowserRouter>
      <div className="App">
        <Navbar className="navbar" sticky="top">
          <Container>
            <Image src={require("./img/XSScan.png")} className="logo" />
            <Navbar.Brand href="#home"></Navbar.Brand>
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/">
                All Project
              </Nav.Link>
            </Nav>
          </Container>
        </Navbar>
        <div>
          <Routes>
            <Route path="/" element={<AllProjects />} />
            <Route exact path="/Project/:id" element={<IndivProject />}/>
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;