import axios from "axios";
import { useFormik } from "formik";
import { useState } from "react";
import { FloatingLabel, Form } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import "@fortawesome/fontawesome-free/css/all.min.css";

export default function SendOtp() {
  let navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function sendOtp(formValues) {
    setIsLoading(true);
    axios
      .post("http://Localhost:8100/api/auth/forget-pass", formValues, {
        headers: {
          "Accept-Language": "en",
        },
      })
      .then((apiResponse) => {
        setIsLoading(false);
        navigate("/forgetPass");
        console.log(apiResponse);
      })
      .catch((apiResponse) => {
        setApiError(apiResponse.response.data.message);
        setIsLoading(false);
        console.log(apiResponse);
      });
  }

  let signupSchema = Yup.object().shape({
    email: Yup.string().email("Invalid Email").required("Email is required"),
  });

  let formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: signupSchema,
    onSubmit: sendOtp,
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
            controlId="userEmail"
            label="Email Address"
            className="mb-3"
          >
            <Form.Control
              type="email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder="Fady12@gmail.com"
              className="pt-4 pb-0"
            />
          </FloatingLabel>
          {formik.errors.email && formik.touched.email && (
            <div className="alert alert-danger py-2">{formik.errors.email}</div>
          )}

          <button
            type="submit"
            className="border-0 w-100 py-1 fw-medium fs-5 btn submitBtn"
          >
            {isLoading ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              "Send OTP Code"
            )}
          </button>
        </Form>
      </div>
    </>
  );
}
