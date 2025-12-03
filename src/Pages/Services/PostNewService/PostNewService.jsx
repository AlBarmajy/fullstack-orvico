import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  InputGroup,
  FloatingLabel,
  Dropdown,
  DropdownButton,
  FormLabel,
} from "react-bootstrap";
// هستخدم formik, yup like asmaa ++++++++++++++++
import { useFormik } from "formik";
import * as Yup from "yup";

import { usePosts } from "../../../Context/PostService";
import { useNavigate } from "react-router-dom";
import InputGroupText from "react-bootstrap/esm/InputGroupText";

// (Categories and Cities)
const serviceCategories = [
  "Carpentry",
  "Plumbing",
  "Electrical",
  "Painting",
  "Landscaping",
  "Mechanical",
  "Tailoring",
  "Culinary",
];

const egyptianCities = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Qalyubia",
  "Sharqia",
  "Dakahlia",
  "Behira",
  "Kafr El Sheikh",
  "Gharbia",
  "Monufia",
  "Damietta",
  "Port Said",
  "Suez",
  "Ismailia",
  "North Sinai",
  "South Sinai",
  "Red Sea",
  "Fayoum",
  "Beni Suef",
  "Minya",
  "Assiut",
  "Sohag",
  "Qena",
  "Luxor",
  "Aswan",
  "New Valley",
  "Matrouh",
];

export default function PostNewServicePage() {
  // --------------------const { createPost, isLoading: isPosting } = usePosts();
  const { createPost, isLoading } = usePosts();
  const navigate = useNavigate();

  // Validation Schema using Yup
  const validationSchema = Yup.object({
    title: Yup.string()
      .min(5, "Title must be at least 5 chars")
      .required("Title is required"),
    description: Yup.string()
      .min(15, "Description must be at least 15 chars")
      .required("Description is required"),
    categoryOfService: Yup.string().required("Please select a category"),
    servicecity: Yup.string().required("Please select a city"),
    typeOfPlace: Yup.string()
      .min(3, "Type of place is required")
      .required("Required"),
    serviceAddress: Yup.string()
      .min(10, "Detailed address is required")
      .required("Address is required"),
    PreferredDate: Yup.date()
      .min(new Date(), "Date must be in the future")
      .required("Preferred date is required"),
    budget: Yup.number()
      .positive("Must be a positive number")
      .required("Budget is required"),
    // Note: validate image, i'll do it manual
  });

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      about: "",
      categoryOfService: "",
      servicecity: "",
      typeOfPlace: "",
      serviceAddress: "",
      PreferredDate: "",
      budget: "",
      images: null, // File object
    },
    validationSchema,
    onSubmit: async (values) => {
      // Check for image manually
      if (!values.images) {
        alert("Please upload an image for the service.");
        return;
      }

      const formData = {
        ...values,
        currency: "EGP",
      };

      try {
        await createPost(formData); // Use Context function
        alert("Service posted successfully! 🚀");
        navigate("/services"); // navigate to services page
      } catch (error) {
        alert("Failed to post service. Please try again.");
        console.error(error);
      }
    },
  });

  const handleFileChange = (event) => {
    formik.setFieldValue("images", event.currentTarget.files);
  };

  // ------------------const [formData, setFormData] = useState({
  // ------------------  title: "",
  // ------------------  description: "",
  // ------------------  about: "",
  // ------------------  categoryOfService: "",
  // ------------------  servicecity: "",
  // ------------------  typeOfPlace: "",
  // ------------------  serviceAddress: "",
  // ------------------  PreferredDate: "",
  // ------------------  budget: "",
  // ------------------  currency: "EGP",
  // ------------------  images: [],
  // ------------------});

  // ------------------// Validation State
  // ------------------const [validationErrors, setValidationErrors] = useState({});
  // ------------------// Handle changes
  // ------------------const handleChange = (e) => {
  // ------------------  const { name, value, files } = e.target;

  // ------------------  if (name === "images" && files) {
  // ------------------    setFormData((prevData) => ({
  // ------------------      ...prevData,
  // ------------------      images: Array.from(files),
  // ------------------    }));
  // ------------------  } else {
  // ------------------    setFormData((prevData) => ({
  // ------------------      ...prevData,
  // ------------------      [name]: value,
  // ------------------    }));
  // ------------------  }

  // ------------------  // Clear validation error instantly when user types
  // ------------------  if (validationErrors[name]) {
  // ------------------    setValidationErrors((prevErrors) => ({
  // ------------------      ...prevErrors,
  // ------------------      [name]: undefined,
  // ------------------    }));
  // ------------------  }
  // ------------------};

  // ------------------// Form validation
  // ------------------const validateForm = (data) => {
  // ------------------  const errors = {};
  // ------------------  const today = new Date();
  // ------------------  today.setHours(0, 0, 0, 0);

  // ------------------  // --- 1. Title ---
  // ------------------  if (!data.title || data.title.length < 5) {
  // ------------------    errors.title = "Title required with minimum 5 characters.";
  // ------------------  }

  // ------------------  // --- 2. Description ---
  // ------------------  if (!data.description || data.description.length < 15) {
  // ------------------    errors.description =
  // ------------------      "Please provide a description of at least 15 characters.";
  // ------------------  }

  // ------------------  // --- 3. Categories & City Validation ---
  // ------------------  if (!data.categoryOfService) {
  // ------------------    errors.categoryOfService = "Service category must be selected.";
  // ------------------  }
  // ------------------  if (!data.servicecity) {
  // ------------------    errors.servicecity = "Governorate must be selected.";
  // ------------------  }
  // ------------------  if (!data.typeOfPlace || data.typeOfPlace.length < 3) {
  // ------------------    errors.typeOfPlace = "Location type required (e.g., Home, Office).";
  // ------------------  }

  // ------------------  // --- 4. Address ---
  // ------------------  if (!data.serviceAddress || data.serviceAddress.length < 10) {
  // ------------------    errors.serviceAddress =
  // ------------------      "Address required with a minimum of 10 characters.";
  // ------------------  }

  // ------------------  // --- 5. Preferred Date ---
  // ------------------  if (!data.PreferredDate) {
  // ------------------    errors.PreferredDate = "A preferred date must be specified.";
  // ------------------  } else {
  // ------------------    const selectedDate = new Date(data.PreferredDate);
  // ------------------    if (selectedDate <= today) {
  // ------------------      errors.PreferredDate = "The preferred date should be in the future.";
  // ------------------    }
  // ------------------  }

  // ------------------  // --- 6. Budget ---
  // ------------------  const budgetValue = parseFloat(data.budget);
  // ------------------  if (!budgetValue || budgetValue <= 0) {
  // ------------------    errors.budget = "The budget is required and must be a positive value.";
  // ------------------  }

  // ------------------  // --- 7. Images ---
  // ------------------  if (!data.images || data.images.length === 0) {
  // ------------------    errors.images = "You must upload at least one file.";
  // ------------------  }

  // ------------------  return errors;
  // ------------------};

  // ------------------// Handle form submission
  // ------------------const handleSubmit = async (e) => {
  // ------------------  e.preventDefault();

  // ------------------  // 1. Verification application
  // ------------------  const errors = validateForm(formData);

  // ------------------  // 2. Update error status
  // ------------------  setValidationErrors(errors);

  // ------------------  // 3. Check for errors before submitting
  // ------------------  if (Object.keys(errors).length > 0) {
  // ------------------    console.log("Validation Errors:", errors);
  // ------------------    console.log("Please correct errors in the form before submitting.");
  // ------------------    return;
  // ------------------  }

  // ------------------  // Call fun Context to sent data
  // ------------------  try {
  // ------------------    console.log("Submitting Form Data to Context:", formData);
  // ------------------    await createPost(formData);
  // ------------------    console.log("Service request posted successfully!");
  // ------------------  } catch (error) {
  // ------------------    // Context.createPost() -> err msg
  // ------------------    console.error("Error Posting Service:", error.message);
  // ------------------    console.log(`Error posting service: ${error.message}`);
  // ------------------  }
  // ------------------};

  // --------------- RETURN JSX --------------- //
  return (
    <Container className="my-5 pt-5">
      <div className="text-center mb-5">
        <h2 class="display-5 fw-bolder text-center pb-3">
          <span class="text-gradient">Post a Service Request</span>
        </h2>
        <p className="lead">Let's find the right professional for your job.</p>
      </div>

      <Row className="justify-content-center p-4 p-md-5 m-1 m-md-3 shadow-lg rounded border-warning border-opacity-25">
        <Col lg={8}>
          {/* <Form onSubmit={handleSubmit}> */}
          <Form onSubmit={formik.handleSubmit}>
            {/* 1. Title */}
            <Form.Group className="mb-4">
              <Form.Label>Title</Form.Label>
              <FloatingLabel controlId="title" label="Title">
                <Form.Control
                  type="text"
                  placeholder="e.g., Custom Bookshelf Installation"
                  // size="lg"
                  // name="title"
                  // value={formData.title}
                  // onChange={handleChange}
                  // isInvalid={!!validationErrors.title}
                  {...formik.getFieldProps("title")}
                  isInvalid={formik.touched.title && !!formik.errors.title}
                  className="rounded"
                />
                <Form.Control.Feedback type="invalid">
                  {/* {validationErrors.title} */}
                  {formik.errors.title}
                </Form.Control.Feedback>
              </FloatingLabel>
            </Form.Group>

            {/* 2. Description */}
            <Form.Group className="mb-4">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Describe the service you need in detail..."
                // name="description"
                // value={formData.description}
                // onChange={handleChange}
                // className="large-radius custom-form-control"
                // isInvalid={!!validationErrors.description}
                {...formik.getFieldProps("description")}
                isInvalid={
                  formik.touched.description && !!formik.errors.description
                }
                className="rounded"
              />
              <Form.Control.Feedback type="invalid">
                {/* {validationErrors.description} */}
                {formik.errors.description}
              </Form.Control.Feedback>
            </Form.Group>

            {/* category and city dropdowns */}
            <Row>
              <Col md={6} className="mb-4">
                {/* <Form.Group> */}
                {/* <Form.Label>Service Category</Form.Label> */}
                <Form.Select
                  // aria-label="Service Category Select"
                  // name="categoryOfService"
                  // value={formData.categoryOfService}
                  // onChange={handleChange}
                  // isInvalid={!!validationErrors.categoryOfService}
                  {...formik.getFieldProps("categoryOfService")}
                  isInvalid={
                    formik.touched.categoryOfService &&
                    !!formik.errors.categoryOfService
                  }
                  className="rounded py-3"
                >
                  <option value="">Select Category...</option>
                  {serviceCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Form.Select>
                <div className="text-danger small mt-1">
                  {formik.touched.categoryOfService &&
                    formik.errors.categoryOfService}
                </div>
                {/* <Form.Control.Feedback type="invalid">
                  {validationErrors.categoryOfService}
                </Form.Control.Feedback> */}
                {/* </Form.Group> */}
              </Col>

              <Col md={6} className="mb-4">
                {/* <Form.Group as={Col} md={6} className="mb-4"> */}
                {/* <Form.Label>Governorate</Form.Label> */}
                <Form.Select
                  // aria-label="City Select"
                  // name="servicecity"
                  // value={formData.city}
                  // onChange={handleChange}
                  // className="custom-form-control rounded"
                  // isInvalid={!!validationErrors.servicecity}
                  // ------------- FIX HERE: Replaced the spread string error with getFieldProps -------------
                  {...formik.getFieldProps("servicecity")}
                  isInvalid={
                    formik.touched.servicecity && !!formik.errors.servicecity
                  }
                  className="rounded py-3"
                >
                  <option value="">Select City...</option>
                  {egyptianCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </Form.Select>
                {/* <Form.Control.Feedback type="invalid">
                  {validationErrors.servicecity}
                </Form.Control.Feedback> */}
                <div className="text-danger small mt-1">
                  {formik.touched.servicecity && formik.errors.servicecity}
                </div>
              </Col>
              {/* </Form.Group> */}
            </Row>

            {/* type of place Input */}
            <Row>
              {/* <Col md={6} className="mb-4"> */}
              <Form.Group className="mb-4">
                <Form.Label>Job Location Type</Form.Label>
                <FloatingLabel
                  controlId="typeOfPlace"
                  label="e.g., Home, Restaurant, Office"
                >
                  <Form.Control
                    type="text"
                    placeholder="e.g., Home, Restaurant, Office"
                    // name="typeOfPlace"
                    // value={formData.typeOfPlace}
                    // onChange={handleChange}
                    // className="custom-form-control rounded"
                    // isInvalid={!!validationErrors.typeOfPlace}
                    {...formik.getFieldProps("typeOfPlace")}
                    isInvalid={
                      formik.touched.typeOfPlace && !!formik.errors.typeOfPlace
                    }
                    className="rounded"
                  />
                  <Form.Control.Feedback type="invalid">
                    {/* {validationErrors.typeOfPlace} */}
                    {formik.errors.typeOfPlace}
                  </Form.Control.Feedback>
                </FloatingLabel>
              </Form.Group>
              {/* </Col> */}

              {/* <Col md={6} className="mb-4"> */}
              {/* 5. Address */}
              <Form.Group className="mb-4">
                <Form.Label>Detailed Address</Form.Label>
                <FloatingLabel
                  controlId="serviceAddress"
                  label="Detailed Address..."
                >
                  <Form.Control
                    type="text"
                    placeholder="Enter your full address"
                    // name="serviceAddress"
                    // value={formData.serviceAddress}
                    // onChange={handleChange}
                    // className="custom-form-control rounded"
                    // isInvalid={!!validationErrors.serviceAddress}
                    // ------------- FIX HERE: Used proper getFieldProps syntax -------------
                    {...formik.getFieldProps("serviceAddress")}
                    isInvalid={
                      formik.touched.serviceAddress &&
                      !!formik.errors.serviceAddress
                    }
                    className="rounded"
                  />
                  <Form.Control.Feedback type="invalid">
                    {/* {validationErrors.serviceAddress} */}
                    {formik.errors.serviceAddress}
                  </Form.Control.Feedback>
                </FloatingLabel>
              </Form.Group>
              {/* </Col> */}
            </Row>

            {/* 6. Observations */}
            <Form.Group className="mb-4">
              <Form.Label>Observations (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="Are there any specific details, obstacles, or access instructions?"
                // name="about"
                // value={formData.about}
                // onChange={handleChange}
                // className="large-radius custom-form-control"
                {...formik.getFieldProps("about")}
                className="rounded"
              />
            </Form.Group>

            <Row>
              {/* 7. Preferred Date */}
              <Col md={6} className="mb-4">
                {/* <Form.Group as={Col} md={6} className="mb-4"> */}
                <Form.Label>Preferred Date</Form.Label>
                <Form.Control
                  type="date"
                  // name="PreferredDate"
                  // value={formData.PreferredDate}
                  // onChange={handleChange}
                  // className="rounded custom-form-control"
                  // isInvalid={!!validationErrors.PreferredDate}
                  {...formik.getFieldProps("PreferredDate")}
                  isInvalid={
                    formik.touched.PreferredDate &&
                    !!formik.errors.PreferredDate
                  }
                  className="rounded"
                />
                <Form.Control.Feedback type="invalid" className="d-block">
                  {/* {validationErrors.PreferredDate} */}
                  {formik.errors.PreferredDate}
                </Form.Control.Feedback>
                {/* </Form.Group> */}
              </Col>

              {/* 8. Budget */}
              {/*
              <Form.Group as={Col} md={6} className="mb-4">
                <Form.Label>Budget</Form.Label>
                <InputGroup hasValidation>
                --Currency Select
                  <DropdownButton
                    variant="outline-warning"
                    title={formData.currency}
                    as={InputGroup.Prepend}
                    id="input-group-currency-select"
                    className="currency-dropdown"
                  >
                    {["EGP", "USD", "SAR"].map((currency) => (
                      <Dropdown.Item
                        key={currency}
                        onClick={() =>
                          handleChange({
                            target: { name: "currency", value: currency },
                          })
                        }
                        active={formData.currency === currency}
                      >
                        {currency}
                      </Dropdown.Item>
                    ))}
                  </DropdownButton>

                --Budget Input
                  <Form.Control
                    type="text"
                    placeholder="0.00"
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    className="custom-form-control"
                    isInvalid={!!validationErrors.budget}
                  />
                  <Form.Control.Feedback type="invalid" tooltip>
                    {validationErrors.budget}
                  </Form.Control.Feedback>
                </InputGroup>
              </Form.Group>
              */}
              <Col md={6} className="mb-4">
                <Form.Label>Budget</Form.Label>
                <InputGroup>
                  <InputGroup.Text className="fw-bold text-warning border-end-0 rounded-start px-3">
                    EGP
                  </InputGroup.Text>
                  <Form.Control
                    type="number"
                    placeholder="0.00"
                    {...formik.getFieldProps("budget")}
                    isInvalid={formik.touched.budget && !!formik.errors.budget}
                    className="border-strat-0 rounded-end"
                  ></Form.Control>
                  <Form.Control.Feedback type="invalid">
                    {formik.errors.budget}
                  </Form.Control.Feedback>
                </InputGroup>
              </Col>
            </Row>

            {/* 9. Image Upload */}
            {/* <Form.Group className="mb-4">
              <Form.Label>Image Upload</Form.Label>
              <div
                className={`border border-2 rounded p-5 text-center file-upload-box ${
                  validationErrors.images ? "border-danger" : "border-secondary"
                }`}
              >
                <i className="fas fa-image fa-3x text-muted mb-3"></i>

                <input
                  className="d-none"
                  id="file-upload"
                  name="images"
                  type="file"
                  accept="image/png, image/jpeg, image/gif"
                  onChange={handleChange}
                />

                <label
                  htmlFor="file-upload"
                  style={{ cursor: "pointer" }}
                  className="d-block mb-1 text-primary fw-bold"
                >
                  Upload a file
                </label>

                {formData.images.length > 0 ? (
                  <small className="d-block text-success">
                    {formData.images.length} file selected.
                  </small>
                ) : (
                  <small className="d-block text-muted">
                    or drag and drop (PNG, JPG, GIF - Single File up to 10MB){" "}
                  </small>
                )}
              </div>
              {validationErrors.images && (
                <div className="invalid-feedback d-block">
                  {validationErrors.images}
                </div>
              )}
            </Form.Group> */}
            <Form.Group className="mb-4">
              <Form.Label>Service Image</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="pt-2"
              />
              <Form.Text>
                Upload a clear image describing the service.
              </Form.Text>
            </Form.Group>

            {/* 10. Submit Button */}
            <Button
              variant="warning"
              type="submit"
              className="w-100 main-btn py-3 mt-4 fw-bold rounded shadow-sm"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Posting...
                </>
              ) : (
                "Post Service Request"
              )}
            </Button>
          </Form>
        </Col>
      </Row>
    </Container>
  );
}
