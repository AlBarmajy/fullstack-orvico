import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import "./ServiceDesc.css";
import WDoneservice from "../../Pages/Services/WDoneServicePage/WDoneservice";
import api from "../../Pages/Api";

export default function ServiceDesc() {
    const [showDoneForm, setShowDoneForm] = useState(false);
    const [view,setView] = useState([]);
    const handleDoneServiceClick = () => {
        setShowDoneForm(true);
    };
    const getStateBgColor = (state) => {
    if (!state) return "gray";

    const s = state.toLowerCase();

    if (s === "open") return "#28a745"; 
    if (s === "in progress") return "#ffc107";
    if (s === "done") return "#343a40"; 

    return "gray";
};

       const { id } = useParams();
    // const token = localStorage.getItem("token");
    // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjdXN0b21lcklEIjoxLCJpYXQiOjE3NjQ1MjY3MzUsImV4cCI6MTc2NDc4NTkzNX0.z3o1RPAube3jsguDa7Q02BCb-Atqxke8R4xI9LOrmqQ";
    
        const token = localStorage.getItem('userToken');

    
    const loadService = async () => {
        try {
            const response = await api.get(`/services/getService/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const result = response.data.data;
            setView(result)
            console.log(result);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadService();
    }, []);
    return (
        <main className="container py-5 mt-5">
            <div className="card shadow-lg mb-5 border-0">
                <div className="position-relative">
                    <img
                        src={`http://localhost:8100${view.serviceImage}`}
                        className="card-img-top"
                        alt="Interior Design Service"
                    />
                    <div className="service-overlay position-absolute bottom-0 start-0 p-4 text-white">
                        <div className="d-flex gap-2 flex-wrap align-items-center mb-2">
                            <span className="badge home-badge text-uppercase fw-bold">
                                {view.typeOfPlace}
                            </span>
                            <span 
                                className="badge text-uppercase fw-bold"
                                style={{
                                    backgroundColor: getStateBgColor(view.doneStatus),
                                    color: "white"
                                }}
                            >
                                {view.doneStatus}
                            </span>
                            <span 
                                className="badge text-uppercase fw-bold"
                                style={{
                                    backgroundColor: "#ff7300",
                                    color: "white"
                                }}
                            >
                                {view.categoryOfService}
                            </span>
                        </div>
                        <h2 className="fw-bold">{view.serviceTitle}</h2>
                    </div>
                </div>

                <div className="card-body">
                    <div className="row g-4">
                        <div className="col-md-8">
                            <h4 className="fw-bold">About this service</h4>
                            <p>
                                {view.serviceAbout}
                            </p>

                            <h4 className="fw-bold mt-4">Description</h4>
                            <p>
                                {view.serviceDetails}
                            </p>
                        </div>

                        <div className="col-md-4">
                            <h5 className="fw-bold mb-2">Budget</h5>
                            <div className="d-flex align-items-center text-secondary mb-3">
                                <span className="material-symbols-outlined mx-2">
                                    <i class="fa-solid fa-money-check-dollar"></i>
                                </span>
                                {view.budget} EGP
                            </div>

                            <h5 className="fw-bold mb-2">Location</h5>
                            <div className="d-flex align-items-center text-secondary mb-3">
                                <span className="material-symbols-outlined mx-2">
                                    {/* <i class="bi bi-geo-alt"></i> */}
                                    <i class="fa-solid fa-location-dot"></i>
                                </span>
                                    {view.servicecity} {view.serviceAddress}
                            </div>

                            <h5 className="fw-bold fs-5 mt-4 mb-2">Implementation date</h5>
                            <div className="d-flex align-items-center text-secondary mb-4">
                                <span className="material-symbols-outlined mx-2">
                                    {/* <i class="bi bi-calendar-event"></i> */}
                                    <i class="fa-solid fa-calendar"></i>
                                </span>
                                {view.PreferredDate}
                            </div>
                            <Link to={`/services/details/${view.serviceId}/bookservice`}>
                            <button className="btn main-btn w-100 rounded-pill fw-bold shadow">
                                Book Now
                            </button>
                            </Link>
                            {/* <Link to="/services/details/doneservice" >
                            <button className="btn main-btn w-100 rounded-pill fw-bold shadow mt-3">
                                Done This Service
                            </button>
                            </Link> */}
                                <button className="btn main-btn w-100 rounded-pill fw-bold shadow mt-3" onClick={handleDoneServiceClick}>Done service</button>
                                    {showDoneForm && (
                                        <WDoneservice
                                        showDoneForm={showDoneForm}
                                        setShowDoneForm={setShowDoneForm}
                                        />
                                    )}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
