import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { MyContext } from "../Context";

const AdminRoute = ({ children }) => {
  const { user, isAdmin, authLoading } = useContext(MyContext);

  if (authLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
