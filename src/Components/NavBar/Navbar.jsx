import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../../Context/UserContext";
import axios from "axios";

export default function Navbar() {
  const navigate = useNavigate();
  const { userLogin, setUserLogin, userType, setUserType, userName } =
    useContext(UserContext);

  // Logout function
  function logOut() {
    const token = localStorage.getItem("userToken");

    axios
      .post(
        "http://localhost:8100/api/auth/logout",
        {},
        {
          headers: {
            "Accept-Language": "en",
            Authorization: `Bearer ${token}`,
          },
        }
      )
      .then((res) => {
        console.log("Logout success:", res.data);

        setUserLogin(null);
        setUserType(null);

        localStorage.removeItem("userToken");
        localStorage.removeItem("userType");
        localStorage.removeItem("userName");

        if (token === localStorage.getItem("adminToken")) {
          localStorage.removeItem("adminToken");
        }

        navigate("/login");
      })
      .catch((err) => {
        console.log(err.response?.data || err);
        console.error("Logout error:", err.response?.data || err);
      });
  }

  localStorage.setItem("userLoginState", userLogin ? true : false);

  return (
    <nav className="navbar shadow navbar-expand-lg navbar-light bg-white fixed-top">
      <div className="container">
        {/* Logo */}
        <Link className="d-flex align-items-center logo me-lg-5" to="#">
          <h3 className="m-0">
            <i className="fa-regular fa-handshake"></i> ORVICO
          </h3>
        </Link>

        <button
          className="navbar-toggler d-lg-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#collapsibleNavId"
          aria-controls="collapsibleNavId"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="collapsibleNavId">
          {/* Nav Links */}
          <ul
            className={`navbar-nav mx-auto mt-2 mt-lg-0 fs-5 gap-lg-3`}
            style={{ margin: userLogin ? " 0 10% 0 0 " : "0 auto" }}
          >
            <li className="nav-item">
              <Link className="nav-link" to="/home">
                Home
              </Link>
            </li>

            {userLogin ? (
              <li className="nav-item">
                <Link className="nav-link" to="/services">
                  Services
                </Link>
              </li>
            ) : null}

            <li className="nav-item">
              <Link className="nav-link" to="/contacts">
                Contact
              </Link>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-5 ms-auto">
            {userLogin ? (
              <>
                {/* Notifications */}
                <div className="btn-group">
                  <li data-bs-toggle="dropdown" aria-expanded="false">
                    <Link className="nav-link notifications-icon">
                      <i className="fa-solid fs-4 fa-bell"></i>
                      <span className="badge notifications-badge">3</span>
                    </Link>
                  </li>

                  <ul className="dropdown-menu message-menu dropdown-menu-lg-end p-2">
                    <li>
                      <Link to="services/details">
                        <div className="d-flex gap-3 shadow-lg p-2 rounded-3">
                          <i className="fa-regular main-text fs-4 fa-bell"></i>
                          <p>
                            Congratulations! Your order is selected by the
                            client, please contact him
                          </p>
                        </div>
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="btn-group">
                  <button
                    className="btn secondary-btn dropdown-toggle text-capitalize"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {userName || "profile"}
                  </button>

                  <ul className="dropdown-menu">
                    <li>
                      <Link
                        className="dropdown-item text-center fw-medium fs-5 py-0"
                        to="/myprofile"
                      >
                        Profile
                      </Link>
                    </li>

                    {userType === "admin" && (
                      <li>
                        <Link className="dropdown-item" to="/workerForm">
                          Create Worker Account
                        </Link>
                      </li>
                    )}
                    <hr />
                    <li onClick={logOut}>
                      <span className="dropdown-item main-btn d-block w-75 mx-auto text-center rounded py-2 fw-semibold">
                        Logout
                      </span>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <Link className="text-decoration-none text-light" to="/login">
                  <button className="btn main-btn px-4">Login</button>
                </Link>
                <Link className="text-decoration-none text-dark" to="/signup">
                  <button className="btn secondary-btn px-3">Register</button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
