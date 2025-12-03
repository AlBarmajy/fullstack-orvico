import { Customer } from "../models/Customers.js";
import {Worker} from "../models/Workers.js"
import { hashPassword } from "../utils/helper.js";
import {Admin} from "../models/Admins.js"
import { Contact } from "../models/Contacts.js";


//============set defCustomer==================
export async function defCustomer() {
    const records = await Customer.findOne();
    if (records != null ) {
        // console.log("🚀 ~ defUser ~ records:", records)
        return ;
    }
    const hashedPassword = await hashPassword('mostafa123')
    const customerData = {
        customerId:1,
        userName: "mostafa_21",
        fullName: "mostafa mohammed abdelsatar",
        email: "sasaeldarsh234567@gmail.com",
        password: hashedPassword,
        phone: "01144949268",
        address: "salaam, benha",
        city: "qalubia",
        doneOTP:null,
        token: null,
        // activeStatus: true,
        // deletedStatus: false,
    }

    await Customer.insertOne(customerData);
    console.log("customer added successfully");
    
    // await Customer.updateOne(customerData);
    // console.log("customer updated successfully");
}


//============set defWorker===================
export async function defWorker() {
    const records = await Worker.findOne();
    if (records != null ) {
        // console.log("🚀 ~ defUser ~ records:", records)
        return ;
    }
    // const appliedByadmin = defAdmin().forignAdminId;
    const hashedPassword = await hashPassword('myNameis_3BS')
    const workerData = {
        workerId:1,
        userName: "mostafa_worker21",
        fullName: "qasem mostafa",
        email: "callcentre11111@gmail.com",
        password: hashedPassword,
        NIDnumber:30606151409865,
        age:21,
        phone: "01144949268",
        address: "123 benha",
        city: "qalubia",
        workerskills:"chef",
        appliedBy: "mohammed ibrahim",
        // activeStatus: true,
        // deletedStatus: false,
    }

    await Worker.insertOne(workerData);
    console.log("worker added successfully");
    
    // await Worker.updateOne(workerData);
    // console.log("Worker updated successfully");
}


//==============set defAdmin================
export async function defAdmin() {
    const records = await Admin.findOne();
    if (records != null ) {
        // console.log("🚀 ~ defUser ~ records:", records)
        return ;
    }
    const hashedPassword = await hashPassword('mostafa_admin')
    const fullName = "mohammed ibrahim";
    // Extract first name from fullName
    const firstName = fullName.split(' ')[0].toLowerCase();
    // Generate random 3 digits
    const randomDigits = Math.floor(100 + Math.random() * 900); // Generates 100-999
    const userName = firstName + randomDigits;
    
    const adminData = {
        adminId:1,
        userName: userName,
        fullName: fullName,
        email: "mosasa1112@gmail.com",
        password: hashedPassword,
        phone: "01144949268",
        // activeStatus: true,
        // deletedStatus: false,
    }
    await Admin.insertOne(adminData);
    console.log("admin added successfully");
    
    // await Admin.updateOne(adminData);
    // console.log("admin updated successfully");
}


//==============set defcontacter=================
export async function defcontacter() {
    const records = await Contact.findOne();
    if (records != null ) {
        // console.log("🚀 ~ defUser ~ records:", records)
        return ;
    }
    // const appliedByadmin = defAdmin().forignAdminId;
    const hashedPassword = await hashPassword('mostafa_contacter')
    const contactData = {
        contactId:1,
        adminUserName: "mostafa_worker21",
        contactEmail: "callcentre11111@gmail.com",
        contactEmailPassword: hashedPassword,
        onlineTime:"8:00 AM - 11:00 PM everyday",
        contactphone: "01144949268",
        officeAddress: "faculty of Computer science and AI, Benha university",
        facebookLink: "https://www.facebook.com/",
        twitterLink: "https://x.com/",
        instagramLink: "https://www.instagram.com",
        LinkedinLink: "https://www.linkedin.com/in/mostafa-mohammed-abdelsatar-089566330?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
        // activeStatus: true,
        // deletedStatus: false,
    }

    await Contact.insertOne(contactData);
    console.log("contacter added successfully");
    
    // await Worker.updateOne(workerData);
    // console.log("Worker updated successfully");
}
