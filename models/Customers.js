import mongoose from "mongoose";

const CustomerSchema = mongoose.Schema({
    customerId:{ type: Number, required: true, unique: true },
    userName: { type: String, required: true, trim: true, unique: true },
    fullName: { type: String, required: true, trim: true, lowercase: true },
    email: { type: String, required: true, trim: true, unique: true },
    password: { type: String, required: true, trim: true },
    phone: { type: String, required: true , unique: true, trim:true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    // profileimage: {type: String, default: "", trim: true},
    otp: { type: Number },
    serviceHistory: { type: Array, default: [] },
    doneOTP: {type: Number},
    token: { type: String }, // Sparse unique allows multiple nulls
});


const Customer = mongoose.model("Customer", CustomerSchema);

export { Customer };