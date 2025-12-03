import mongoose from "mongoose";

const MessageSchema = mongoose.Schema({
    messageId:{ type: Number, required: true, unique: true },
    senderName: { type: String, required: true, trim: true, lowercase: true },
    senderEmail: { type: String, required: true, trim: true},
    sendTime: { type: Date, default: Date.now },
    senderphone: { type: String, required: true , trim:true },
    sendedto: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', default: null },//contactEmail from Contact collection
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    messageSubject: { type: String, required: true, trim: true },
    messageContent: { type: String, required: true, trim: true },
});


const Message = mongoose.model("Message", MessageSchema);
export { Message };