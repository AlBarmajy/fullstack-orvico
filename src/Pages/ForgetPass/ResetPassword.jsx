import axios from "axios";
import { useFormik } from "formik";
import { useState } from "react";
import { FloatingLabel, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function ResetPassword() {
  let navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  function resetPass(formValues) {
    setIsLoading(true);
    axios
      .post(
        "http://Localhost:8100/api/auth/reset-password",
        {
          userName: formValues.identifier,
          email: formValues.identifier,
          otp: formValues.otp,
          newPassword:formValues.newPassword
        },
        {
          headers: { "Accept-Language": "en" },
        }
      )
      .then((apiResponse) => {
        setIsLoading(false);
        navigate("/login");
        console.log(apiResponse);
      })
      .catch((apiResponse) => {
        setApiError(apiResponse.response.data.message);
        setIsLoading(false);
        console.log(apiResponse);

      });

  }

  let signupSchema = Yup.object().shape({
    identifier: Yup.string()
      .required("Username or Email is required")
      .test("is-valid", "Invalid username or email", (value) => {
        const usernameRegex = /^[A-Za-z][A-Za-z0-9_]{2,15}$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return usernameRegex.test(value) || emailRegex.test(value);
      }),
    newPassword: Yup.string()
      .matches(
        /^[A-Z](?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=\\[\]{};':"\\|,.<>\\/?`~]{7,}$/,
        "Password must be at least 8 characters starts with uppercase letter"
      )
      .required("New Password is required"),
    otp: Yup.string().required("OTP is required"),
  });

  let formik = useFormik({
    initialValues: {
      identifier: "",
      newPassword: "",
      otp: "",
    },
    validationSchema: signupSchema,
    onSubmit: resetPass,
  });

  return (
    <>
      <div className="py-5 mt-5 col-md-5 col-10 mx-auto formContainer row">
        {apiError ? (
          <div className="alert alert-danger py-2" role="alert">
            {apiError}
          </div>
        ) : null}

        <h2 className="text-center py-2 mb-0 fw-bold heading">
          Reset Your Password
        </h2>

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
            controlId="userNewPassword"
            label="New Password"
            className="mb-3 position-relative"
          >
            <Form.Control
              type={showNewPassword ? "text" : "password"}
              name="newPassword"
              value={formik.values.newPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="New Password"
              className="pt-4 pb-0"
            />
            <i
              className={`fa-solid ${
                showNewPassword ? "fa-eye-slash" : "fa-eye"
              } password-toggle`}
              onClick={() => setShowNewPassword(!showNewPassword)}
            ></i>
          </FloatingLabel>
          {formik.errors.newPassword && formik.touched.newPassword && (
            <div className="alert alert-danger py-2">
              {formik.errors.newPassword}
            </div>
          )}

          <FloatingLabel
            controlId="userOtp"
            label="OTP"
            className="mb-3 position-relative"
          >
            <Form.Control
              type="text"
              name="otp"
              value={formik.values.otp}
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              placeholder="OTP Number"
              className="pt-4 pb-0"
            />
          </FloatingLabel>
          {formik.errors.otp && formik.touched.otp && (
            <div className="alert alert-danger py-2">{formik.errors.otp}</div>
          )}
          <button
            type="submit"
            className="border-0 w-100 py-1 fw-medium fs-5 btn submitBtn"
          >
            {isLoading ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              "Reset Password"
            )}
          </button>
        </Form>
      </div>
    </>
  );
}
