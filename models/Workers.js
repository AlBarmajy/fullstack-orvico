import mongoose from "mongoose";

const workerSchema = mongoose.Schema({
    workerId:{ type: Number, required: true, unique: true },
    userName: { type: String, required: true, trim: true, unique: true },
    fullName: { type: String, required: true, trim: true, lowercase: true },
    email: { type: String, required: true, trim: true, unique: true },
    password: { type: String, required: true, trim: true },
    NIDnumber: { type: Number, required: true , unique: true, trim:true },
    // workerImage: { type: String, require:true, trim:true,default:"" },
    age: { type: Number, required: true, trim: true },
    phone: { type: String, required: true , unique: true, trim:true },
    address:{type: String, required: true, trim: true},
    city: { type: String, required: true, trim: true },
    hiredate: { type: Date, default: Date.now },
    workerskills: { type: String, required: true },
    workerOffers: { type: Array, default:[] },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    otp: { type: Number, default:false },
    token: { type: String, unique:true }, // Sparse unique allows multiple nulls
    appliedBy: { type: String, required: true, trim: true},
    // appliedBy: { type: mongoose.Schema.Types.ObjectId , ref: 'Admins' },
    warningCount: { type: Number, default: 0 },
    warningMessages: { type: Array, default: [] },
    // abiltyareas: { type: Array, default: [] },
    // doneservices: { type: Array, default: [] },
});


const Worker = mongoose.model("Worker", workerSchema);
export { Worker };