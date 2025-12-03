import mongoose from "mongoose";

const notificationSchema = mongoose.Schema({
    notificationId:{ type: Number, required: true, unique: true },
    serviceId: { type: Number, required: true },
    // senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'senderModel', required: true, default:null },//
    senderName: { type: String, required: true, trim: true, unique: true },
    // receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'recevierModel', required: true, default:null },//
    receiverName: { type: String, required: true, trim: true, lowercase: true },
    notificationTitle: { type: String, required: true, trim: true },
    notificationContent: { type: String, required: true, trim: true },
    sentDate: { type: Date, default: Date.now },
    numberOfnotifications: { type: Number, default: 0 },
    readStatus: { type: Boolean, default: false },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    sendermodel: { type: String, required: true, trim: true, enum:["Customer","Worker","Admin"] },
    receviermodel: { type: String, required: true, trim: true, enum:["Customer","Worker","Admin"] },
    // abiltyareas: { type: Array, default: [] },
    // doneservices: { type: Array, default: [] },
});


const Notification = mongoose.model("Notification", notificationSchema);
export { Notification };