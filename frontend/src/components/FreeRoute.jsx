import React from "react";
import { Navigate } from "react-router-dom";

const FreeRoute = ({ children }) => {
  const userId = JSON.parse(sessionStorage.getItem("user"));
  if (userId.id) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default FreeRoute;