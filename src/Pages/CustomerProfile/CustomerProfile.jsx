import React, { useState, useEffect, useContext } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  ListGroup,
  Table,
  Badge,
  Spinner,
  Button,
  Pagination,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import api from "../../Pages/Api";

// Constants
const DEFAULT_AVATAR =
  "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
const SERVER_IMAGE_URL =
  import.meta.env.VITE_IMAGE_BASE_URL || "http://localhost:8100";

// Rating Stars Component
const RatingStars = ({ rating }) => {
  if (rating === null || rating === undefined)
    return <span className="text-muted">—</span>;

  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <i
        key={i}
        className={`fa-star ${
          i <= rating ? "fa-solid text-dark" : "fa-regular text-muted"
        }`}
        style={{ fontSize: "1rem", marginRight: "2px" }}
      ></i>
    );
  }
  return <div>{stars}</div>;
};

// Helper to format status badge
const getStatusBadge = (status) => {
  const normalizedStatus = status
    ? status.toLowerCase().replace(/\s/g, "")
    : "";

  let badgeBg = "secondary";
  let displayText = status;

  if (normalizedStatus === "done" || normalizedStatus === "completed") {
    badgeBg = "success";
    displayText = "Completed";
  } else if (normalizedStatus === "inprogress") {
    badgeBg = "warning";
    displayText = "In Progress";
  } else if (normalizedStatus === "open") {
    badgeBg = "primary";
    displayText = "Open";
  }

  return (
    <Badge
      className="px-3 py-2 rounded-pill fw-normal"
      bg={badgeBg}
      style={{ minWidth: "100px", fontSize: "0.85rem" }}
    >
      {displayText}
    </Badge>
  );
};

export default function CustomerProfilePage() {
  const { userName, userType } = useContext(UserContext);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  // Fetch Profile Data
  useEffect(() => {
    const fetchProfile = async () => {
      if (!userName || !userType) return;

      setLoading(true);
      try {
        let endpoint = "";
        if (userType === "customer")
          endpoint = `/users/getCustomerByUsername/${userName}`;
        else if (userType === "worker")
          endpoint = `/users/getWorkerByUsername/${userName}`;
        else if (userType === "admin")
          endpoint = `/users/getAdminByUsername/${userName}`;

        const res = await api.get(endpoint);
        setProfileData(res.data.data);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load profile data.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userName, userType]);

  // Pagination Logic
  const serviceList = profileData?.serviceHistory || [];
  const totalItems = serviceList.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = serviceList.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="warning" />
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <Container className="my-5 text-center pt-5">
        <h3 className="text-danger">{error || "User not found"}</h3>
        <Link to="/home" className="btn main-btn mt-3">
          Go Home
        </Link>
      </Container>
    );
  }

  return (
    <Container className="pt-5">
      <Row className="justify-content-center g-4 mt-3">
        {/* Sidebar Section */}
        <Col lg={4} className="mb-4">
          <Card className="p-4 shadow-lg rounded-4 border-0 text-lg-start">
            <div className="d-flex flex-column flex-lg-row align-items-center mb-4 gap-3">
              <div
                className="rounded-circle shadow-sm border p-1"
                style={{
                  width: "80px",
                  height: "80px",
                  overflow: "hidden",
                  flexShrink: 0,
                  backgroundColor: "#f8f9fa",
                }}
              >
                <img
                  src={DEFAULT_AVATAR}
                  alt="Profile"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <h2
                  className="fs-5 fw-bold text-dark mb-1"
                  style={{
                    wordWrap: "break-word",
                    whiteSpace: "normal",
                    lineHeight: "1.4",
                  }}
                >
                  {profileData.fullName}
                </h2>
                <div className="text-center text-lg-start">
                  <Badge
                    bg={userType === "worker" ? "info" : "warning"}
                    className="text-uppercase px-3 py-1"
                  >
                    {userType}
                  </Badge>
                </div>
              </div>
            </div>

            <ListGroup variant="flush" className="gap-3">
              <ListGroup.Item className="d-flex align-items-center p-0 border-0 bg-transparent">
                <i className="fa-solid fa-envelope me-3 text-muted fs-5"></i>
                <div className="text-truncate w-100">
                  <p
                    className="fw-medium m-0 text-truncate"
                    title={profileData.email}
                  >
                    {profileData.email}
                  </p>
                  <p className="text-muted m-0" style={{ fontSize: "0.75rem" }}>
                    Email
                  </p>
                </div>
              </ListGroup.Item>

              <ListGroup.Item className="d-flex align-items-center p-0 border-0 bg-transparent">
                <i className="fa-solid fa-phone me-3 text-muted fs-5"></i>
                <div>
                  <p className="fw-medium m-0">{profileData.phone}</p>
                  <p className="text-muted m-0" style={{ fontSize: "0.75rem" }}>
                    Phone Number
                  </p>
                </div>
              </ListGroup.Item>

              {profileData.address && (
                <ListGroup.Item className="d-flex align-items-center p-0 border-0 bg-transparent">
                  <i className="fa-solid fa-location-dot me-3 text-muted fs-5"></i>
                  <div>
                    <p className="fw-medium m-0">
                      {profileData.city}, {profileData.address}
                    </p>
                    <p
                      className="text-muted m-0"
                      style={{ fontSize: "0.75rem" }}
                    >
                      Address
                    </p>
                  </div>
                </ListGroup.Item>
              )}

              {userType === "worker" && profileData.workerskills && (
                <ListGroup.Item className="d-flex align-items-center p-0 border-0 bg-transparent">
                  <i className="fa-solid fa-briefcase me-3 text-muted fs-5"></i>
                  <div>
                    <p className="fw-medium m-0">{profileData.workerskills}</p>
                    <p
                      className="text-muted m-0"
                      style={{ fontSize: "0.75rem" }}
                    >
                      Skills
                    </p>
                  </div>
                </ListGroup.Item>
              )}
            </ListGroup>
          </Card>
        </Col>

        {/* Main Content Section */}
        <Col lg={8}>
          {userType === "customer" && (
            <>
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-3 mb-4">
                <div>
                  <h2 className="display-6 fw-bold pb-2">
                    <span className="text-gradient">Service History</span>
                  </h2>
                  <p className="mt-1 text-muted m-0">
                    Review your past service requests and book again.
                  </p>
                </div>
                <Link to="/services/postservice">
                  <Button className="main-btn rounded fw-bold px-4 py-2 shadow-sm border-0">
                    <i className="fa-solid fa-plus me-2"></i> New Request
                  </Button>
                </Link>
              </div>

              <Card className="shadow-lg border-0 rounded-4 overflow-hidden mb-4">
                <div className="table-responsive">
                  <Table className="mb-0 text-center align-middle" hover>
                    <thead className="bg-light">
                      <tr>
                        <th className="py-3 text-start ps-4">Service</th>
                        <th className="py-3">Date</th>
                        <th className="py-3">Status</th>
                        <th className="py-3">Rating</th>
                        <th className="py-3 text-end pe-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.length > 0 ? (
                        currentItems.map((service, index) => (
                          <tr key={index} style={{ height: "60px" }}>
                            <td className="text-start ps-4 fw-bold text-dark">
                              {service.serviceTitle}
                            </td>
                            <td className="text-muted">
                              {service.PreferredDate}
                            </td>
                            <td>{getStatusBadge(service.doneStatus)}</td>
                            <td>
                              {/* Only show stars for completed services */}
                              {service.doneStatus?.toLowerCase() === "done" ||
                              service.doneStatus?.toLowerCase() ===
                                "completed" ? (
                                <RatingStars rating={service.rating || 0} />
                              ) : (
                                <span className="text-muted">—</span>
                              )}
                            </td>
                            <td className="text-end pe-4">
                              <Link
                                to={`/services/details/${service.serviceId}`}
                                className="text-decoration-underline fw-bold"
                                style={{ color: "#eb7c2d" }}
                              >
                                View Details
                              </Link>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="py-5 text-muted">
                            No service history found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>

                {/* Pagination */}
                {totalItems > itemsPerPage && (
                  <div className="p-3 border-top d-flex justify-content-end align-items-center">
                    <div className="d-flex align-items-center gap-1">
                      <Button
                        variant="light"
                        className="p-2 rounded-2"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        <i className="fa-solid fa-chevron-left"></i>
                      </Button>

                      {[...Array(totalPages)].map((_, idx) => {
                        const pageNum = idx + 1;
                        const isActive = pageNum === currentPage;
                        return (
                          <Button
                            key={pageNum}
                            variant={isActive ? "" : "light"}
                            className={`w-8 h-8 rounded-2 text-sm fw-bold ${
                              isActive ? "main-botton active" : ""
                            }`}
                            style={{
                              height: "32px",
                              width: "32px",
                              padding: 0,
                            }}
                            onClick={() => handlePageChange(pageNum)}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}

                      <Button
                        variant="light"
                        className="p-2 rounded-2"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        <i className="fa-solid fa-chevron-right"></i>
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </>
          )}

          {/* Worker Offers Table */}
          {userType === "worker" && (
            <div className="mt-2">
              <div className="mb-4">
                <h2 className="display-6 fw-bold pb-2">
                  <span className="text-gradient">My Offers</span>
                </h2>
                <p className="mt-1 text-muted m-0">
                  View and manage the offers you have sent to clients.
                </p>
              </div>
              <WorkerOffersTable offers={profileData.workerOffers || []} />
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
}
