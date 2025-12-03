import mongoose from "mongoose";

const DoneServiceSchema = mongoose.Schema({
    // serviceId:{ type: mongoose.Schema.Types.ObjectId, ref:'Services', default: null },//refers to serviceId in Service collection
    serviceId:{ type: Number, require:true, unique:true },//refers to serviceId in Service collection
    // donerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', default: null },//refers to workerId in Worker collection
    donerId: { type: String, require:true},//refers to workerId in Worker collection
    donerName: { type: String, require:true, trim:true },//refers to workerId in Worker collection
    donerPhone: { type: String, required: true , trim:true },
    donerAddress: { type: String, required: true, trim: true },
    doneDate: { type: String, default: null, trim: true },
    finalPrice: { type: Number, default: null  },
    notesToServiceProvider: { type: String, default: null, trim: true  },
    doneOtp: { type: Number, default: null },
    doneStatus: { type: Boolean, default: false },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
});


const DoneService = mongoose.model("DoneService", DoneServiceSchema);
export { DoneService };
