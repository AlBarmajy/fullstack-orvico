import { Link } from "react-router-dom";
import image from "../../assets/Contact/pexels-marcus-aurelius-4064227.jpg";
import { FaFacebookSquare } from "react-icons/fa";
import { FaSquareInstagram } from "react-icons/fa6";
import { FaLinkedin } from "react-icons/fa6";
import { FaTwitterSquare } from "react-icons/fa";
import { IoShareSocialSharp } from "react-icons/io5";

import axios from "axios";
import { useEffect, useState } from "react";

export default function Contacts() {
  const [userPhone, setUserPhone] = useState("");
  const [userLinkedin, setUserLinkedin] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userFace, setUserFace] = useState("");
  const [userInsta, setUserInsta] = useState("");
  const [userTwiter, setUserTwiter] = useState("");
  const [userOffice, setUserOffice] = useState("");
  const [userTime, setUserTime] = useState("");
  async function getData() {
    try {
      const { data } = await axios.get(
        "http://localhost:8100/api/contacts/getContactData",
        {
          headers: { "Accept-Language": "en" },
        }
      );
      console.log(data);

      setUserPhone(data?.data?.contactphone);
      setUserLinkedin(data?.data?.LinkedinLink);
      setUserEmail(data?.data?.contactEmail);
      setUserFace(data?.data?.facebookLink);
      setUserInsta(data?.data?.instagramLink);
      setUserTwiter(data?.data?.twitterLink);
      setUserOffice(data?.data?.officeAddress);
      setUserTime(data?.data?.onlineTime);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    getData();
  }, []);

  return (
    <>
      <div className="container-fluid p-md-5 px-4 py-5 mt-5 ">
        <h2 class="display-5 fw-bolder text-center">
          <span class="text-gradient">Get in touch</span>
        </h2>
        <p className=" text-center contact-p">
          We're here to help you connect with the best craftspeople.
          <br /> Reach out with any questions or for support.
        </p>
        <div className="contacts-Container row pt-3 g-5 justify-content-between align-items-center">
          <div className="left col-md-5 order-3 order-md-0">
            <div className="email shadow-sm rounded-4 p-4 mb-4 d-flex align-items-start gap-3 bg-light">
              <i class="fa-solid fa-envelope"></i>
              <div className="email-caption">
                <h5 className="mb-1">Email</h5>
                <p className="mb-0 text-muted">
                  Our team will get back to you within 24 hours.
                </p>
                <Link
                  to={`mailto:${userEmail}`}
                  className="text-decoration-none link"
                >
                  {userEmail}
                </Link>
              </div>
            </div>
            <div className="phone shadow-sm bg-light rounded-4 p-4 mb-4 d-flex align-items-start gap-3">
              <i class="fa-solid fa-phone"></i>
              <div className="phone-caption">
                <h5 className="mb-1">Phone</h5>
                <p className="mb-0 text-muted">{userTime}</p>
                <Link to="#" className="text-decoration-none link">
                  {userPhone}
                </Link>
              </div>
            </div>
            <div className="office shadow-sm bg-light rounded-4 p-4 d-flex align-items-start gap-3">
              <i class="fa-solid fa-location-dot"></i>
              <div className="office-caption">
                <h5 className="mb-1">Office</h5>
                <p className="mb-0 text-muted">
                  Com say hello at our workshop.
                </p>
                <p className="mb-0 link">{userOffice}</p>
              </div>
            </div>
            <div className="office shadow-sm bg-light rounded-4 p-4 d-flex align-items-start gap-3">
              <i class="fa-solid fa-share-nodes"></i>

              <div className="office-caption">
                <h5 className="mb-1">Social Links</h5>

                <Link
                  to={`${userFace}`}
                  className="text-decoration-none  fs-4 "
                >
                  <FaFacebookSquare />
                </Link>
                <Link
                  to={`${userInsta}`}
                  className="text-decoration-none fs-4 ms-3"
                >
                  <FaSquareInstagram />
                </Link>
                <Link
                  to={`${userLinkedin}`}
                  className="text-decoration-none  fs-4 ms-3"
                >
                  <FaLinkedin />
                </Link>
                <Link
                  to={`${userTwiter}`}
                  className="text-decoration-none  fs-4 ms-3"
                >
                  <FaTwitterSquare />
                </Link>
              </div>
            </div>
          </div>
          <div className="right col-md-6 order-1">
            <img src={image} className="w-100 rounded-5" alt="contact image" />
          </div>
        </div>
      </div>
    </>
  );
}
