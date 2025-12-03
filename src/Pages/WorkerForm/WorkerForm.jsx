import axios from "axios";
import { useFormik } from "formik";
import { useContext, useState } from "react";
import { FloatingLabel, Form, FormGroup, Row } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { UserContext } from "../../Context/UserContext";
import { useEffect } from "react";

export default function WorkerForm() {
  let navigate = useNavigate();
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { userType } = useContext(UserContext);

  useEffect(() => {
    if (userType !== "admin") {
      navigate("/");
    }
  }, [userType]);

  function handleRegister(formValues) {
    const adminToken = localStorage.getItem("adminToken");
    console.log(formValues);

    setIsLoading(true);
    axios
      .post("http://Localhost:8100/api/auth/createWorkeraccount", formValues, {
        headers: {
          "Accept-Language": "en",
          Authorization: `Bearer ${adminToken}`,
        },
      })
      .then((apiResponse) => {
        setIsLoading(false);
        navigate("/");
        console.log(apiResponse);
      })
      .catch((apiResponse) => {
        setApiError(apiResponse?.response?.data?.message);
        setIsLoading(false);
        console.log(apiResponse);
      });
  }

  let signupSchema = Yup.object().shape({
    fullName: Yup.string()
      .matches(
        /^[A-Z][a-z]{1,20}( [A-Z][a-z]{1,20}){2}$/,
        "Name must start with uppercase letter then lowercase"
      )
      .required("Name is required"),
    userName: Yup.string()
      .matches(
        /^[A-Za-z][A-Za-z0-9_]{2,15}$/,
        "UserName must start with uppercase letter then lowercase"
      )
      .required("Name is required"),
    email: Yup.string().email("Invalid Email").required("Email is required"),
    address: Yup.string()
      .matches(/^[A-Za-z0-9À-ÖØ-öø-ÿ\s,.'/-]{5,100}$/, "Invalid address format")
      .required("Address is required"),
    city: Yup.string()
      .matches(/^[A-Za-zÀ-ÖØ-öø-ÿ\s-]{3,20}$/, "Invalid City")
      .required("City is required"),
    phone: Yup.string()
      .matches(/^01[0,1,2,5][0-9]{8}$/, "Accept only Egyptian phone numbers")
      .required("Phone is required"),
    password: Yup.string()
      .matches(
        /^[A-Z](?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=\\[\]{};':"\\|,.<>\\/?`~]{7,}$/,
        "Password must be at least 8 characters starts with uppercase letter"
      )
      .required("Password is required"),
    age: Yup.string()
      .matches(
        /^(1[8-9]|[2-5][0-9]|60)$/,
        "Invalid age. Must be a number between 18 and 60"
      )
      .required("Age is required"),
    NIDnumber: Yup.string()
      .matches(
        /^[23]\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(0[1-9]|1[0-9]|2[0-9]|3[1-5])\d{5}$/,
        "Invalid National ID"
      )
      .required("NID is required"),
    workerskills: Yup.string().required("Please select a Service"),
  });

  let formik = useFormik({
    initialValues: {
      userName: "",
      fullName: "",
      email: "",
      address: "",
      city: "",
      phone: "",
      password: "",
      age: "",
      NIDnumber: "",
      workerskills: "",
    },
    validationSchema: signupSchema,
    onSubmit: handleRegister,
  });

  return (
    <>
      <div className="py-5 mt-5 px-md-0 px-3 col-md-10 col-lg-8 mx-auto formContainer">
        {apiError ? (
          <div className="alert alert-danger py-2" role="alert">
            {apiError}
          </div>
        ) : null}

        <h2 className="text-center py-2 mb-0 fw-bold heading">
          Create Worker Account
        </h2>
        <p className="text-center fw-medium mb-4">
          Join a community of skilled artisans and clients
        </p>

        <Form
          onSubmit={formik.handleSubmit}
          className="shadow bg-light rounded p-4 "
        >
          <Row className="gy-3">
            <FormGroup className="col-md-6">
              <FloatingLabel controlId="fullName" label="Full Name">
                <Form.Control
                  type="text"
                  name="fullName"
                  value={formik.values.fullName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Full Name"
                />
              </FloatingLabel>
              {formik.errors.fullName && formik.touched.fullName && (
                <div className="alert alert-danger py-2 mt-1">
                  {formik.errors.fullName}
                </div>
              )}
            </FormGroup>

            <FormGroup className="col-md-6">
              <FloatingLabel controlId="email" label="Email Address">
                <Form.Control
                  type="email"
                  name="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Email"
                />
              </FloatingLabel>
              {formik.errors.email && formik.touched.email && (
                <div className="alert alert-danger py-2 mt-1">
                  {formik.errors.email}
                </div>
              )}
            </FormGroup>
          </Row>

          <Row className="gy-3 mt-1">
            <FormGroup className="col-md-6">
              <FloatingLabel controlId="userName" label="User Name">
                <Form.Control
                  type="text"
                  name="userName"
                  value={formik.values.userName}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="User Name"
                />
              </FloatingLabel>
              {formik.errors.userName && formik.touched.userName && (
                <div className="alert alert-danger py-2  mt-1">
                  {formik.errors.userName}
                </div>
              )}
            </FormGroup>

            <FormGroup className="col-md-6 position-relative">
              <FloatingLabel controlId="password" label="Password">
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
                <i
                  className={`fa-solid ${
                    showPassword ? "fa-eye-slash" : "fa-eye"
                  } password-toggle`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </FloatingLabel>
              {formik.errors.password && formik.touched.password && (
                <div className="alert alert-danger py-2 mt-1">
                  {formik.errors.password}
                </div>
              )}
            </FormGroup>
          </Row>

          <Row className="gy-3 mt-1">
            <FormGroup className="col-md-6">
              <FloatingLabel controlId="city" label="City">
                <Form.Control
                  type="text"
                  name="city"
                  value={formik.values.city}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </FloatingLabel>
              {formik.errors.city && formik.touched.city && (
                <div className="alert alert-danger py-2  mt-1">
                  {formik.errors.city}
                </div>
              )}
            </FormGroup>

            <FormGroup className="col-md-6">
              <FloatingLabel controlId="NIDnumber" label="National ID Number">
                <Form.Control
                  type="text"
                  name="NIDnumber"
                  value={formik.values.NIDnumber}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </FloatingLabel>
              {formik.errors.NIDnumber && formik.touched.NIDnumber && (
                <div className="alert alert-danger py-2  mt-1">
                  {formik.errors.NIDnumber}
                </div>
              )}
            </FormGroup>
          </Row>

          <Row className="gy-3 mt-1">
            <FormGroup className="col-md-6">
              <FloatingLabel controlId="age" label="Age">
                <Form.Control
                  type="number"
                  name="age"
                  value={formik.values.age}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </FloatingLabel>
              {formik.errors.age && formik.touched.age && (
                <div className="alert alert-danger py-2 mt-1">{formik.errors.age}</div>
              )}
            </FormGroup>

            <FormGroup className="col-md-6">
              <FloatingLabel controlId="address" label="Address">
                <Form.Control
                  type="text"
                  name="address"
                  value={formik.values.address}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </FloatingLabel>
              {formik.errors.address && formik.touched.address && (
                <div className="alert alert-danger py-2 mt-1">
                  {formik.errors.address}
                </div>
              )}
            </FormGroup>
          </Row>

          <Row className="gy-3 mt-1">
            <FormGroup className="col-md-6">
              <select
                id="workerskills"
                name="workerskills"
                className={` form-select py-3`}
                value={formik.values.workerskills}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              >
                <option value="" disabled>
                  Select…
                </option>
                <option className="option"  value="Plumbing">Plumbing</option>
                <option className="option" value="Electrical">Electrical</option>
                <option className="option" value="Painting">Painting</option> 
                <option className="option" value="Landscaping">Landscaping</option> 
                <option className="option" value="Mechanical">Mechanical</option> 
                <option className="option" value="Tailoring">Tailoring</option> 
                <option className="option" value="Culinary">Culinary</option> 
                <option className="option" value="Carpentry">Culinary</option> 
              </select>

              {formik.errors.workerskills && formik.touched.workerskills ? (
                <div className="alert alert-danger py-2 mt-1">
                  {formik.errors.workerskills}
                </div>
              ) : null}
            </FormGroup>
            <FormGroup className="col-md-6">
              <FloatingLabel controlId="phone" label="Phone Number">
                <Form.Control
                  type="tel"
                  name="phone"
                  value={formik.values.phone}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                />
              </FloatingLabel>
              {formik.errors.phone && formik.touched.phone && (
                <div className="alert alert-danger py-2 mt-1">
                  {formik.errors.phone}
                </div>
              )}
            </FormGroup>
          </Row>

          <div className="d-flex align-items-start gap-3 justify-content-center my-2">
            <input id="agree" type="checkbox" className="mt-2 big-check" />
            <label htmlFor="agree" className="text-muted agreePolicy">
              I agree to the <span>Terms of Service</span> and{" "}
              <span>Privacy Policy</span>.
            </label>
          </div>
          <button
            type="submit"
            className="border-0 w-100 py-2 fw-medium fs-5 btn submitBtn mt-4"
          >
            {isLoading ? <i className="fas fa-spinner fa-spin"></i> : "Sign Up"}
          </button>

          <p className="mt-3 text-center text-muted">
            Already have an account?
            <Link
              to="/login"
              className="fw-medium text-decoration-none tologin"
            >
              {" "}
              Login
            </Link>
          </p>
        </Form>
      </div>
    </>
  );
}
