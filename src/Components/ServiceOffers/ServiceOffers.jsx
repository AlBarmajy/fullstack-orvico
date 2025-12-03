import "./ServiceOffers.css";
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import api from "../../Pages/Api";

export default function ServiceOffers() {
    const [view, setView] = useState({});
    const [viewNote, setViewNote] = useState(null);
    const { id } = useParams();

    // const token =
    //     "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjdXN0b21lcklEIjoxLCJpYXQiOjE3NjQ1MjY3MzUsImV4cCI6MTc2NDc4NTkzNX0.z3o1RPAube3jsguDa7Q02BCb-Atqxke8R4xI9LOrmqQ";


        const token = localStorage.getItem('userToken');

    const loadService = async () => {
        try {
            const response = await api.get(`/services/getService/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setView(response.data.data);
            console.log(response.data.data);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadService();
    }, []);

    return (
        <main className="container py-5 mt-4">
            <div className="card shadow-lg p-4 offers-big-card">
                <h3 className="fw-bold mb-4">Worker Offers</h3>

                <div className="offers-table-header d-flex justify-content-between px-3 py-2">
                    <div className="col-2 fw-bold">Worker Name</div>
                    <div className="col-2 fw-bold">Coming Date</div>
                    <div className="col-2 fw-bold">Starting Price</div>
                    <div className="col-3 fw-bold">Notes</div>
                    <div className="col-2 fw-bold text-center">Accept</div>
                </div>
                {view.bookedDetails?.map((item, index) => (
                    <div key={index} className="offer-row card p-3 mb-3 shadow-sm">
                        <div className="d-flex justify-content-between align-items-center flex-wrap">
                            <div className="col-2 worker-name">{item.workerName}</div>
                            <div className="col-2">{item.comingdate}</div>
                            <div className="col-2">{item.startingPrice} EGP</div>

                            <div className="col-3">
                                <span
                                    className="notes-btn"
                                    onClick={() => setViewNote(item.notesToClient)}
                                >
                                    View Notes
                                </span>
                            </div>

                            <div className="col-2 text-center">
                                <button className="btn accept-btn px-4 py-1">
                                    Accept
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
                {viewNote && (
                    <div
                        className="view-notes-backdrop"
                        onClick={() => setViewNote(null)}
                    >
                        <div
                            className="view-notes-box"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h5>Notes</h5>
                            <p>{viewNote}</p>
                            <button
                                className="btn close-btn mt-2"
                                onClick={() => setViewNote(null)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
