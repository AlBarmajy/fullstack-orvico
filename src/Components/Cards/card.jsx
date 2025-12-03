import React from 'react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import { Link } from 'react-router-dom';

function CardsPage({ image, path, title, description, status, preferredDate }) {

  const truncateDescription = (text) => {
    const lowerText = text.toLowerCase();
    const index = lowerText.indexOf("we'll");
    if(index !== -1) {
      return text.substring(0, index+5) + '...';
    }
    return text;
  };

  const getStatusBgColor = (state) => {
    switch(state.toLowerCase()) {
      case "open": return "#28a745";
      case "in progress": return "#ffc107";
      case "done": return "#343a40";
      default: return "gray";
    }
  };

  return (
    <Card className='rounded-5 service-card' style={{ width: '18rem' }}>
      <Card.Img variant="top" src={image} />
      <Card.Body className="d-flex flex-column">
        <Card.Title style={{ fontSize: "1.29rem", fontWeight: "700", color: "#333" }}>
  {title}
</Card.Title>
        <Card.Text>{truncateDescription(description)}</Card.Text>

        <div 
          className="d-flex justify-content-between align-items-center mt-2 p-2 rounded-3"
          style={{ backgroundColor: "#ffffff" }}
        >
          <Link to={path}>
            <Button style={{background:"#eb7c2d", border:"none"}}>View Details</Button>
          </Link>

          <div className="d-flex flex-column align-items-end" style={{ fontSize: "0.85rem" }}>
            <div style={{ color: "#555" }}>{preferredDate}</div>
            <div 
              style={{
                marginTop: "4px",
                fontWeight: "bold",
                padding: "2px 8px",
                marginRight: "8px",
                borderRadius: "5px",
                backgroundColor: getStatusBgColor(status),
                color: "white",
                textTransform: "capitalize"
              }}
            >
              {status}
            </div>
          </div>
        </div>

      </Card.Body>
    </Card>
  );
}

export default CardsPage;