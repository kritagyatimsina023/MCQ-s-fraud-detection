// import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import cookies from "js-cookie";

const ProtectedRoute = ({ children, requiredRole }) => {
  const token = cookies.get("jwt");
  console.log("Protected", token);
  return token ? children : <Navigate to={"/"} replace />;
  // const user = useSelector((state) => state.user);
  // if (!user) return <p>Loading...</p>;
  // if (requiredRole && user.role !== requiredRole) {
  //   return <Navigate to="/login" replace />;
  // }
  // return children;
};

export default ProtectedRoute;
