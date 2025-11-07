import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const userId = sessionStorage.getItem("user");

  if (!userId.id) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;