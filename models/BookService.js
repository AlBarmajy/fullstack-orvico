import mongoose from "mongoose";

const BookServiceSchema = mongoose.Schema({
    serviceId:{ type: Number, require:true},//refers to serviceId in Service collection
    bookerId: { type: Number, require:true },//refers to workerId in Worker collection
    bookerName: { type: String, require:true, trim:true },//refers to workerId in Worker collection
    bookerPhone: { type: String, required: true, trim:true },
    bookerAddress: { type: String, required: true, trim: true },
    comingDate: { type: Date, required: true },
    startingPrice: { type: Number, required: true },
    notesToClient: { type: String, default: null, trim: true },
    bookingDate: { type: Date, default: Date.now },
    doneStatus: { type: String, default: "Open", trim: true, enum: ["Open", "InProgress","Done"] },
    acceptStatus: { type: Boolean, default: false },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
});


const BookService = mongoose.model("BookService", BookServiceSchema);
export { BookService };