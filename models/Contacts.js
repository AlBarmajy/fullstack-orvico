import mongoose from "mongoose";

const ContactSchema = mongoose.Schema({
    contactId:{ type: Number, required: true, unique: true },
    adminUserName: { type: String, required: true, trim: true, lowercase: true },
    contactEmail: { type: String, required: true, trim: true, unique: true },
    contactEmailPassword: { type: String, required: true, trim: true },
    onlineTime: { type: String, required: true, trim: true },
    contactphone: { type: String, required: true , unique: true, trim:true },
    officeAddress: { type: String, required: true, trim: true },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    facebookLink: { type: String, default: null, trim: true  },
    twitterLink: { type: String, default: null, trim: true  },
    instagramLink: { type: String, default: null, trim: true  },
    LinkedinLink: { type: String, default: null, trim: true  },
});


const Contact = mongoose.model("Contact", ContactSchema);
export { Contact };