import mongoose from "mongoose";

const adminSchema = mongoose.Schema({
    adminId:{ type: Number, required: true, unique: true },
    userName: { type: String, required: true, trim: true, unique: true },
    fullName: { type: String, required: true, trim: true, lowercase: true },
    email: { type: String, required: true, trim: true, unique: true },
    password: { type: String, required: true, trim: true },
    phone: { type: String, required: true , unique: true, trim:true },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    token: { type: String, default: null, sparse: true, unique: true }, // Sparse unique allows multiple nulls
    // accountOtp: { type: Number, default: null },
    // serviceOtp: { type: Number, default: null },
});


const Admin = mongoose.model("Admin", adminSchema);
export { Admin };