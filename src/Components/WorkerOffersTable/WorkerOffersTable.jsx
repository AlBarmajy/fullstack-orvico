import React, { useState } from "react";
import { Table, Badge, Button } from "react-bootstrap";

const NotesViewer = ({ note, onClose }) => {
  return (
    <div className="view-notes-backdrop" onClick={onClose}>
      <div className="view-notes-box" onClick={(e) => e.stopPropagation()}>
        <h5>Worker's Note</h5>
        <p>{note}</p>
        <button className="btn close-btn mt-2" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
};

export default function WorkerOffersTable({ offers = [] }) {
  const [viewNote, setViewNote] = useState(null);

  const getStatusBadge = (offer) => {
    if (offer.acceptStatus) {
      return (
        <Badge bg="success" className="fw-semibold px-3 py-2 rounded-pill">
          Accepted
        </Badge>
      );
    } else {
      return (
        <Badge bg="secondary" className="fw-semibold px-3 py-2 rounded-pill">
          Pending
        </Badge>
      );
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="card shadow-lg p-4 offers-big-card">
      <h3 className="fw-bold mb-4">My Sent Offers</h3>

      {offers.length === 0 ? (
        <p className="text-muted text-center">
          You haven't sent any offers yet.
        </p>
      ) : (
        <Table responsive hover className="mb-0 align-middle">
          <thead className="table-light offers-table-header">
            <tr>
              <th className="py-3 text-start">Service</th>
              <th className="py-3">My Price</th>
              <th className="py-3">Coming Date</th>
              <th className="py-3">Notes</th>
              <th className="py-3">Sent Date</th>
              <th className="py-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {offers.map((offer, index) => (
              <tr key={index} className="offer-row">
                <td className="text-start fw-bold">
                  {offer.serviceTitle || `Service #${offer.serviceId}`}
                </td>

                <td>{offer.startingPrice} EGP</td>
                <td>{formatDate(offer.comingdate)}</td>
                <td>
                  {offer.notesToClient ? (
                    <span
                      className="notes-btn"
                      onClick={() => setViewNote(offer.notesToClient)}
                    >
                      View Notes
                    </span>
                  ) : (
                    <span className="text-muted small">No notes</span>
                  )}
                </td>
                <td>{formatDate(offer.bookingDate)}</td>
                <td className="text-center">{getStatusBadge(offer)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {viewNote && (
        <NotesViewer note={viewNote} onClose={() => setViewNote(null)} />
      )}
    </div>
  );
}
