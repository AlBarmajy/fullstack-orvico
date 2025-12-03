import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Form from 'react-bootstrap/Form';
import { Row, Col } from "react-bootstrap";
import CardsPage from '../../../Components/Cards/card.jsx';
import axios from "axios";

export default function ServicesPage() {
  const [cardsData, setCardsData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const params = useParams();

  useEffect(() => {
    // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjdXN0b21lcklEIjoxLCJpYXQiOjE3NjQ1MjY3MzUsImV4cCI6MTc2NDc4NTkzNX0.z3o1RPAube3jsguDa7Q02BCb-Atqxke8R4xI9LOrmqQ";
        const token = localStorage.getItem('userToken')
    
    axios
      .get("http://localhost:8100/api/services/getAllServices", {
        headers: {
          "Accept-language": "en",
          Authorization: token,
        },
      })
      .then((res) => setCardsData(res.data.data))
      .catch((err) => console.log("API ERROR:", err));
  }, []);

  useEffect(() => {
    setSelectedCategory(params.categoryName || "All");
  }, [params.categoryName]);
  
  console.log("🚀 ~ ServicesPage ~ cardsData:", cardsData)
  
  const filteredCards = cardsData.filter((card) => {
    const matchSearch = card.serviceTitle
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchCategory =
      selectedCategory === "All" ||
      card.categoryOfService  === selectedCategory
      

    return matchSearch && matchCategory;
  });

  return (
    <section className="container mt-5 pt-5">
      <div className="service-title mt-3 text-center">
        <h2 className="display-5 fw-bolder pb-3">
          <span className="text-gradient">Explore Professions</span>
        </h2>
        <p className="fw-medium fs-5 mb-4">
          Find the right craftsperson for your needs.
        </p>

        <Link to="/services/postservice">
          <button className="post-button rounded border-0 py-2 px-4">
            Post Service <i className="fa-solid fa-plus"></i>
          </button>
        </Link>
      </div>

      <Form.Control
        type="text"
        placeholder="Search for Professions like 'carpenter' or 'electrician'"
        className="rounded service-search mt-4"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <nav className="service-filter row gap-5 pt-4 justify-content-center">
        <Row className="justify-content-center g-3" style={{ marginTop: "-10px" }}>
          {[
            "All",
            "Carpentry",
            "Plumbing",
            "Electrical",
            "Painting",
            "Landscaping",
            "Mechanical",
            "Tailoring",
            "Culinary",
          ].map((cat) => (
            <Col xs={6} md="auto" key={cat}>
              <button
                className={`main-botton ${
                  selectedCategory === cat ? "active-btn" : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === "All" ? "All Professions" : cat}
              </button>
            </Col>
          ))}
        </Row>
      </nav>

      <div className="mt-5 mb-5">
        <Row className="g-4 justify-content-center">
          {filteredCards.map((card, index) => {
            const img = card.serviceImage
              ? `http://localhost:8100${card.serviceImage}`
              : "https://via.placeholder.com/150";

            return (
              <Col
                key={index}
                xs={12}
                sm={6}
                md={4}
                lg={3}
                className="d-flex justify-content-center"
              >
                <CardsPage
                  image={img}
                  path={`/services/details/${card.serviceId}`}
                  title={card.serviceTitle}
                  description={card.serviceAbout}
                  status={card.doneStatus}
                  preferredDate={card.PreferredDate}
                />
              </Col>
            );
          })}
        </Row>
      </div>
    </section>
  );
}