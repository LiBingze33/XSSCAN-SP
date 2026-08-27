import React from "react";
import { Import } from "../component/import";
import { NoOfProject } from "../component/noofproject";


export const AllProjects = () => {
  if (sessionStorage.getItem("xssattack")!==undefined){
    sessionStorage.removeItem("xssattack")
  }
  if(sessionStorage.getItem("alert")==="onhold"){
    sessionStorage.removeItem("alert")
    alert("Hi, unfortunately server process is still not complete. Please try again later")
  }else if(sessionStorage.getItem("alert")==="Missing"){
    sessionStorage.removeItem("alert")
    alert("Hi, unfortunately there's a problem with the backend. Do try again later")
  }
  return (
    <div className="d-grid gap-3">
      <NoOfProject />
      <div>
        <Import/>
      </div>
    </div>
  );
};
