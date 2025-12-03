import { Category } from "../models/Categories.js";
import { Service } from "../models/Services.js";

//============set defCategories==================
export async function defCategories() {
    const records = await Category.find();
    if (records.length >= 7) {
        // console.log("🚀 ~ defCategories ~ records:", records)
        return;
    }

    const categoryData = [
        {
            categoryId: 1,
            categoryName: 'Carpentry',
            categoryImage: "/api/uploads/categories/Carpenter.png",
            activeStatus: true,
            deletedStatus: false,
        },
        {
            categoryId: 2,
            categoryName: 'Culinary',
            categoryImage: "/api/uploads/categories/Chef.png",
            activeStatus: true,
            deletedStatus: false,
        },
        {
            categoryId: 3,
            categoryName: 'Electrical',
            categoryImage: "/api/uploads/categories/Electrician.png",
            activeStatus: true,
            deletedStatus: false,
        },
        {
            categoryId: 4,
            categoryName: 'Landscaping',
            categoryImage: "/api/uploads/categories/Landscaper.png",
            activeStatus: true,
            deletedStatus: false,
        },
        {
            categoryId: 5,
            categoryName: 'Mechanical',
            categoryImage: "/api/uploads/categories/Mechanic.png",
            activeStatus: true,
            deletedStatus: false,
        },
        {
            categoryId: 6,
            categoryName: 'Painting',
            categoryImage: "/api/uploads/categories/Painter.png",
            activeStatus: true,
            deletedStatus: false,
        },
        {
            categoryId: 7,
            categoryName: 'Plumbing',
            categoryImage: "/api/uploads/categories/Plumber.png",
            activeStatus: true,
            deletedStatus: false,
        },
        {
            categoryId: 8,
            categoryName: 'Tailoring',
            categoryImage: "/api/uploads/categories/Tailor.png",
            activeStatus: true,
            deletedStatus: false,
        }
    ];

    await Category.insertMany(categoryData);
    console.log("categories added successfully");

    // for (const category of categoryData) {
    //     await Category.updateOne(
    //         { categoryId: category.categoryId },
    //         {
    //             $set: {
    //                 categoryName: category.categoryName,
    //                 categoryImage: category.categoryImage
    //             }
    //         }
    //     );
    // }

    // console.log("categories updated successfully");
}


//=========set defservice
export async function defService() {
    const records = await Service.findOne();
    if (records != null ) {
        // console.log("🚀 ~ defUser ~ records:", records)
        return ;
    }
    // const appliedByadmin = defAdmin().forignAdminId;
    // const hashedPassword = await hashPassword('Wmostafa123')
    const serviceData = {
        serviceId:1,
        serviceTitle:"Interior Design Consultation",
        serviceDetails: "Our process begins with an in-depth consultation to understand your needs, preferences, and lifestyle. We then develop a comprehensive design concept, including mood boards, color palettes, and furniture layouts. Once the design is finalized, we provide a detailed plan with product recommendations, a shopping list, and placement guidelines.",
        serviceAbout: "Professional interior design consultation to help you create the perfect living space. We'll work together to transform your vision into a beautiful and functional reality.",
        serviceImage: "/api/uploads/ServiceDetails/craftimg.png",
        puplisherId : 1,
        puplisherName: "mostafa_mohammed",
        clintPhone: "01144949268",
        clintAddress: "123 salaam",
        serviceAddress: "Kobry, benha",
        servicecity: "qalubia",
        typeOfPlace: "department",
        categoryOfService:"Plumbing" ,
        PreferredDate:"15/12/2016",
        budget: 150 ,
        doneStatus: "Open",
        }

    await Service.insertOne(serviceData);
    console.log("the service added successfully");
    
    // await Service.updateOne(serviceData);
    // console.log("the service updated successfully");
}

//=========set defManyServices - Add multiple example services for testing
export async function defManyServices() {
    const records = await Service.find();
    // If there are already 5 or more services, skip adding more
    if (records.length >= 5) {
        return;
    }

    // Get the last serviceId to continue numbering
    const lastService = await Service.findOne().sort({ serviceId: -1 });
    let nextServiceId = lastService ? lastService.serviceId + 1 : 1;

    const servicesData = [
        // {
        //     serviceId: nextServiceId++,
        //     serviceTitle: "Kitchen Plumbing Repair",
        //     serviceDetails: "Professional plumbing services for kitchen repairs including leak fixes, pipe installation, and faucet replacement. Experienced plumbers available for immediate service.",
        //     serviceAbout: "Expert kitchen plumbing solutions with guaranteed quality workmanship. We handle all types of kitchen plumbing issues efficiently.",
        //     serviceImage: "/api/uploads/services/kitchen-plumbing.jpg",
        //     puplisherId: 1,
        //     puplisherName: "mostafa_21",
        //     clintPhone: "01144949268",
        //     clintAddress: "salaam, benha",
        //     serviceAddress: "123 Main Street, Downtown",
        //     servicecity: "Cairo",
        //     typeOfPlace: "apartment",
        //     categoryOfService: "Plumbing",
        //     PreferredDate: "2024-12-25",
        //     budget: 500,
        //     bookedDetails: [],
        //     donedetails: [],
        //     activeStatus: true,
        //     deletedStatus: false,
        //     doneStatus: "Open"
        // },
        {
            serviceId: nextServiceId++,
            serviceTitle: "Electrical Wiring Installation",
            serviceDetails: "Complete electrical wiring installation for new construction or renovation. Includes safety inspections and code compliance. Licensed electricians only.",
            serviceAbout: "Safe and reliable electrical installation services. We ensure all work meets local building codes and safety standards.",
            serviceImage: "/api/uploads/services/electrical-wiring.jpg",
            puplisherId: 1,
            puplisherName: "mostafa_21",
            clintPhone: "01144949268",
            clintAddress: "salaam, benha",
            serviceAddress: "456 Oak Avenue",
            servicecity: "Alexandria",
            typeOfPlace: "house",
            categoryOfService: "Electrical",
            PreferredDate: "2024-12-30",
            budget: 1200,
            bookedDetails: [],
            donedetails: [],
            activeStatus: true,
            deletedStatus: false,
            doneStatus: "Open"
        },
        {
            serviceId: nextServiceId++,
            serviceTitle: "Interior House Painting",
            serviceDetails: "Professional interior painting services for homes and apartments. Includes surface preparation, primer application, and two coats of premium paint. Color consultation available.",
            serviceAbout: "Transform your living space with our expert painting services. We use high-quality paints and ensure clean, professional results.",
            serviceImage: "/api/uploads/services/interior-painting.jpg",
            puplisherId: 1,
            puplisherName: "mostafa_21",
            clintPhone: "01144949268",
            clintAddress: "salaam, benha",
            serviceAddress: "789 Pine Road",
            servicecity: "Giza",
            typeOfPlace: "apartment",
            categoryOfService: "Painting",
            PreferredDate: "2025-01-05",
            budget: 800,
            bookedDetails: [],
            donedetails: [],
            activeStatus: true,
            deletedStatus: false,
            doneStatus: "Open"
        },
        {
            serviceId: nextServiceId++,
            serviceTitle: "Custom Cabinet Installation",
            serviceDetails: "Custom kitchen and bathroom cabinet design and installation. We work with your space to create functional and beautiful storage solutions. Includes measurement, design consultation, and professional installation.",
            serviceAbout: "Expert cabinet makers with years of experience. We create custom solutions tailored to your needs and style preferences.",
            serviceImage: "/api/uploads/services/cabinet-installation.jpg",
            puplisherId: 1,
            puplisherName: "mostafa_21",
            clintPhone: "01144949268",
            clintAddress: "salaam, benha",
            serviceAddress: "321 Elm Street",
            servicecity: "Cairo",
            typeOfPlace: "apartment",
            categoryOfService: "Carpentry",
            PreferredDate: "2025-01-10",
            budget: 2000,
            bookedDetails: [],
            donedetails: [],
            activeStatus: true,
            deletedStatus: false,
            doneStatus: "Open"
        },
        {
            serviceId: nextServiceId++,
            serviceTitle: "Garden Landscaping Design",
            serviceDetails: "Complete garden landscaping design and implementation. Includes plant selection, irrigation system installation, pathway design, and outdoor lighting. We create beautiful, sustainable gardens.",
            serviceAbout: "Professional landscaping services to transform your outdoor space. From design to completion, we handle everything.",
            serviceImage: "/api/uploads/services/garden-landscaping.jpg",
            puplisherId: 1,
            puplisherName: "mostafa_21",
            clintPhone: "01144949268",
            clintAddress: "salaam, benha",
            serviceAddress: "555 Garden Lane",
            servicecity: "Cairo",
            typeOfPlace: "house",
            categoryOfService: "Landscaping",
            PreferredDate: "2025-01-15",
            budget: 1500,
            bookedDetails: [],
            donedetails: [],
            activeStatus: true,
            deletedStatus: false,
            doneStatus: "Open"
        },
        {
            serviceId: nextServiceId++,
            serviceTitle: "Car Engine Tune-Up",
            serviceDetails: "Complete engine tune-up service including spark plug replacement, oil change, air filter replacement, and engine diagnostics. Improves performance and fuel efficiency.",
            serviceAbout: "Expert automotive mechanics providing comprehensive engine maintenance. We keep your car running smoothly and efficiently.",
            serviceImage: "/api/uploads/services/car-tuneup.jpg",
            puplisherId: 1,
            puplisherName: "mostafa_21",
            clintPhone: "01144949268",
            clintAddress: "salaam, benha",
            serviceAddress: "777 Auto Street",
            servicecity: "Cairo",
            typeOfPlace: "garage",
            categoryOfService: "Mechanical",
            PreferredDate: "2025-01-20",
            budget: 600,
            bookedDetails: [],
            donedetails: [],
            activeStatus: true,
            deletedStatus: false,
            doneStatus: "Open"
        },
        {
            serviceId: nextServiceId++,
            serviceTitle: "Custom Suit Tailoring",
            serviceDetails: "Professional custom suit tailoring service. Includes fabric selection, measurements, fitting sessions, and final alterations. Perfect fit guaranteed for formal occasions.",
            serviceAbout: "Master tailors creating custom suits tailored to your exact measurements. Premium fabrics and expert craftsmanship.",
            serviceImage: "/api/uploads/services/suit-tailoring.jpg",
            puplisherId: 1,
            puplisherName: "mostafa_21",
            clintPhone: "01144949268",
            clintAddress: "salaam, benha",
            serviceAddress: "999 Fashion Avenue",
            servicecity: "Cairo",
            typeOfPlace: "shop",
            categoryOfService: "Tailoring",
            PreferredDate: "2025-01-25",
            budget: 900,
            bookedDetails: [],
            donedetails: [],
            activeStatus: true,
            deletedStatus: false,
            doneStatus: "Open"
        },
        {
            serviceId: nextServiceId++,
            serviceTitle: "Gourmet Cooking Class",
            serviceDetails: "Private cooking class with professional chef. Learn to prepare gourmet meals, master cooking techniques, and discover new recipes. Includes all ingredients and recipes to take home.",
            serviceAbout: "Interactive cooking classes for all skill levels. Learn from experienced chefs in a fun, hands-on environment.",
            serviceImage: "/api/uploads/services/cooking-class.jpg",
            puplisherId: 1,
            puplisherName: "mostafa_21",
            clintPhone: "01144949268",
            clintAddress: "salaam, benha",
            serviceAddress: "111 Culinary Street",
            servicecity: "Cairo",
            typeOfPlace: "kitchen",
            categoryOfService: "Culinary",
            PreferredDate: "2025-02-01",
            budget: 400,
            bookedDetails: [],
            donedetails: [],
            activeStatus: true,
            deletedStatus: false,
            doneStatus: "Open"
        }
    ];
    await Service.insertMany(servicesData);
    console.log(`${servicesData.length} example services added successfully`);

    // try {
    //     // Insert services one by one to handle potential duplicate key errors
    //     let successCount = 0;
    //     for (const serviceData of servicesData) {
    //         try {
    //             await Service.create(serviceData);
    //             successCount++;
    //         } catch (error) {
    //             // Skip if service already exists (duplicate key error)
    //             if (error.code === 11000) {
    //                 console.log(`Service "${serviceData.serviceTitle}" already exists, skipping...`);
    //             } else {
    //                 console.log(`Error inserting service "${serviceData.serviceTitle}":`, error.message);
    //             }
    //         }
    //     }
    //     if (successCount > 0) {
    //         console.log(`${successCount} example services added successfully`);
    //     }
    // } catch (error) {
    //     console.log("🚀 ~ defManyServices ~ error:", error);
    // }
}
