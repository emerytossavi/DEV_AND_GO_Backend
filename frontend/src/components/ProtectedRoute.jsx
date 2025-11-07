import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const userId = JSON.parse(sessionStorage.getItem("user"));
  if (!userId.id) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;