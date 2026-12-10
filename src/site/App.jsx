import React,{useEffect,useState} from "react";
import {Routes,Route,useLocation,Navigate} from "react-router-dom";
import LegacyPage from "./LegacyPage.jsx";
import Admin from "../admin/Admin.jsx";
export default function App(){
 const loc=useLocation();
 useEffect(()=>{window.scrollTo(0,0)},[loc.pathname]);
 return <Routes>
  <Route path="/admin/*" element={<Admin/>}/>
  <Route path="*" element={<LegacyPage/>}/>
 </Routes>;
}