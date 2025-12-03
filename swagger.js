// import { version } from "mongoose";
import swaggerJSDoc from "swagger-jsdoc";

const swaggerDefinition = {
    openapi:"3.0.0",
    info:{
        title:"ORVICO",
        version: "1.0.0",
        description: "API docmentation"  
    },
    
    servers: [
        {url: 'http://localhost:8100/api'}
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        }
    },
    security: [
        {
            bearerAuth: [],
        }
    ],
    tags: [ 
        {
            name: 'Customer',
            description: 'customer api'
        },
        {
            name: 'Worker',
            description: 'warker api'
        },
        {
            name: 'Admin',
            description: 'admin api'
        },
        {
            name: 'Book_Service',
            description: 'bookService api'
        },
        {
            name: 'Done_Service',
            description: 'doneService api'
        },
        {
            name: 'Services',
            description: 'services api'
        },
        {
            name: 'Categories',
            description: 'categories api'
        },
        {
            name: 'Contacts',
            description: 'contacts api'//contact infos and message
        },
        {
            name: 'Notification',
            description: 'notifications api'
        },
    ]
}


const optoins = {
    swaggerDefinition,
    apis: ["./routes/*.js"]
}

const swaggerSpec = swaggerJSDoc(optoins);

export default swaggerSpec;