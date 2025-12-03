import { useFormik } from "formik";
import { useContext, useState } from "react";
import { FloatingLabel, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import axios from "axios";
import { UserContext } from "../../Context/UserContext";

export default function Login() {
  let navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  let { setUserLogin, setUserType, setUserName } = useContext(UserContext);

  function handleLogin(formValues) {
    setIsLoading(true);
    axios
      .post(
        "http://localhost:8100/api/auth/login",
        {
          userName: formValues.identifier,
          email: formValues.identifier,
          password: formValues.password,
        },
        {
          headers: { "Accept-Language": "en" },
        }
      )
      .then((apiResponse) => {
        setIsLoading(false);

        const token = apiResponse?.data?.data?.token;
        const type = apiResponse?.data?.data?.userType;
        const userName = apiResponse?.data?.data?.fullName
          .split(" ")
          .splice(0, 2)
          .join(" ");

        localStorage.setItem("userToken", token);
        localStorage.setItem("userType", type);
        localStorage.setItem("userName", userName);

        if (type === "admin") {
          localStorage.setItem("adminToken", token);
        }

        setUserLogin(token);
        setUserType(type);
        setUserName(userName);
        navigate("/home");
        console.log(apiResponse);
      })
      .catch((err) => {
        setApiError(err?.response?.data?.message || "Login failed");
        setIsLoading(false);
        console.log(err);
      });
  }

  // Validation schema
  let signinSchema = Yup.object().shape({
    identifier: Yup.string()
      .required("Username or Email is required")
      .test("is-valid", "Invalid username or email", (value) => {
        const usernameRegex = /^[A-Za-z][A-Za-z0-9_]{2,15}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return usernameRegex.test(value) || emailRegex.test(value);
      }),
    password: Yup.string()
      .matches(
        /^.{8,}$/,
        "Password must be at least 8 characters with first letter uppercase"
      )
      .required("Password is required"),
  });

  let formik = useFormik({
    initialValues: {
      identifier: "",
      password: "",
    },
    validationSchema: signinSchema,
    onSubmit: handleLogin,
  });

  return (
    <div className="py-5 mt-5 col-md-5 col-10 mx-auto formContainer row">
      {apiError && <div className="alert alert-danger py-2">{apiError}</div>}
      <h2 className="text-center py-2 mb-0 fw-bold heading">Welcome Back</h2>
      <p className="text-center fw-medium mb-5">
        Login to continue your journey
      </p>
      <Form
        onSubmit={formik.handleSubmit}
        className="form shadow bg-light rounded"
      >
        <FloatingLabel
          controlId="identifier"
          label="Username or Email"
          className="mb-3"
        >
          <Form.Control
            type="text"
            name="identifier"
            value={formik.values.identifier}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder="mostafa123 or example@gmail.com"
            className="pt-4 pb-0"
          />
        </FloatingLabel>
        {formik.errors.identifier && formik.touched.identifier && (
          <div className="alert alert-danger py-2">
            {formik.errors.identifier}
          </div>
        )}

        <FloatingLabel
          controlId="userPassword"
          label="Password"
          className="mb-3"
        >
          <Form.Control
            type={showPassword ? "text" : "password"}
            name="password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            placeholder="Fady.."
            className="pt-4 pb-0"
          />
          <i
            className={`fa-solid ${
              showPassword ? "fa-eye-slash" : "fa-eye"
            } password-toggle`}
            onClick={() => setShowPassword(!showPassword)}
          ></i>
        </FloatingLabel>
        {formik.errors.password && formik.touched.password && (
          <div className="alert alert-danger py-2">
            {formik.errors.password}
          </div>
        )}

        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-start gap-2 justify-content-start my-4 remember">
            <input id="agree" type="checkBox" className="mt-2 ms-1 big-radio" />
            <label htmlFor="agree" className="text-muted">
              Remember me
            </label>
          </div>
          <Link to="/sendOTP" className="forget text-decoration-none">
            Forget Your Password ?
          </Link>
        </div>

        <button
          type="submit"
          className="border-0 w-100 py-1 fw-medium fs-5 btn submitBtn"
        >
          {isLoading ? <i className="fas fa-spinner fa-spin"></i> : "Log In"}
        </button>

        <p className="mt-4 text-center text-muted">
          Don't have an account?
          <span>
            <Link
              to={"/signup"}
              className="fw-medium text-decoration-none tologin"
            >
              {" "}
              Sign Up
            </Link>
          </span>
        </p>
      </Form>
    </div>
  );
}
