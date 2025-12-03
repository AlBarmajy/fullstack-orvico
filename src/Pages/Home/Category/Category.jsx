import { useEffect, useState } from "react";
import "./Category.css"
import axios from 'axios';
import { Link } from "react-router-dom";

export default function Category() {
    

    const [categories,setCategories] = useState([]);

    const headers = {
        
        "Accept-Language": "en"
    };

    async function getAllCategories() {

        let {data} = await axios.get("http://localhost:8100/api/categories/getAllCategories",{
            headers:headers
        })
        setCategories(data.data);

    }

    useEffect(()=>{
        getAllCategories()
    },[])
    
    
    const userLoginState = localStorage.getItem("userLoginState") === "true";
    // console.log("🚀 ~ Category ~ userLoginState:", userLoginState)

    return (
        <section className="category-section container py-5  ">
            <div className="text-center py-5 title">
                <h2 class="display-5 fw-bolder text-center pb-4 w-50 mx-auto ">
                    <span class="text-gradient">Explore Services</span>
                </h2>
            </div>
            {userLoginState ? (
                <div className="row g-4 ">
                {categories.map((ele, index) => (
                    <Link to={`/services/${ele.categoryName}`} key={index} className="col-12 col-sm-6 col-md-4 col-lg-3">
                        <div className="card text-bg-dark category-card ">
                            <img
                                src={`http://localhost:8100${ele.categoryImage}`}
                                className="card-img"
                                alt={`${ele.categoryName} Image`}
                            />
                            <div className="card-img-overlay d-flex flex-column justify-content-center text-center bg-dark bg-opacity-50 rounded  ">
                                <h5 className="card-title">{ele.categoryName}</h5>
                            </div>
                        </div>
                    </Link>
                ))}
                </div>) 
                : (<div className="row g-4 ">
                {categories.map((ele, index) => (
                    <div  key={index} className="col-12 col-sm-6 col-md-4 col-lg-3">
                        <div className="card text-bg-dark category-card ">
                            <img
                                src={`http://localhost:8100${ele.categoryImage}`}
                                className="card-img"
                                alt={`${ele.categoryName} Image`}
                            />
                            <div className="card-img-overlay d-flex flex-column justify-content-center text-center bg-dark bg-opacity-50 rounded  ">
                                <h5 className="card-title">{ele.categoryName}</h5>
                            </div>
                        </div>
                    </div>
                ))}
                </div>)}
            
        </section>
    )
}
