import mongoose from "mongoose";

const ServiceSchema = mongoose.Schema({
    serviceId:{ type: Number, required: true, unique: true },
    serviceTitle: { type: String, required: true, trim: true, unique: true },
    serviceDetails:{type: String, required: true, trim: true},
    serviceAbout: { type: String, trim: true },
    serviceImage: { type: String, required: true, trim: true, unique: true },
    puplishDate: { type:Date, default: Date.now },
    puplisherId: { type: Number, required: true, default: 1},//refers to adminId in Admin collection
    puplisherName: { type: String, required: true, trim: true },//refers to fullName in Admin collection
    clintPhone: { type: String, required: true , trim:true },
    clintAddress: { type: String, required: true, trim: true },
    serviceAddress: { type: String, required: true, trim: true },
    servicecity: { type: String, required: true, trim: true },
    typeOfPlace: { type: String, required: true, trim: true },
    categoryOfService: { type: String, required: true, trim: true },
    PreferredDate: { type:String, required: true },
    budget: { type: Number, required: true },
    ////////////////////////////////////////
    // offersOnService: { type: Number, required: false }, //offerSchema from worker
    bookedDetails: { type: Array , default:[] },//offersdetails from workers
    acceptedOffer: { type: Object , default: null },
    doneStatus: { type: String, default: "Open", trim: true, enum: ["Open", "InProgress","Done"] },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    // doneOtp: { type: Number, default: null },
    // doneDate: { type: String, default: null, trim: true },
    // finalPrice: { type: Number, default: null  },
    // notesToServiceProvider: { type: String, default: null, trim: true  },
    donedetails: { type: Object, default: null },//doneDetails from DoneService collection
    ////////////////////////////////////////
    reviewsOfService: { type: Array, default: [] },
    
});


const Service = mongoose.model("Service", ServiceSchema);
export { Service };