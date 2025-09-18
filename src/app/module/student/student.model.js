import mongoose from "mongoose";
import validator from "validator";


const studentSchema = new mongoose.Schema({
    firstName:{
        type: String,
        required: [true,"First name is required"]
    },
    lastName:{
        type: String,
        required: [true,"Last name is required"]
    },
    email:{
        type: String,
        required: [true, "Email is required"],
        validate:{
            validator: (value) => validator.isEmail(value),
            message: "Please provide a valid email address"
        }
    },
    image:{
        type: String,
        default: null
    },
    password:{
        type: String,
        required: [true,"Password is required"]
    },
    classCode:{
        type: String,
        // required: [true,"First name is required"]
        default: null
    },
    role:{
        type: String,
        default: "Student"
    },
    isEmailVerified:{
        type: Boolean,
        default: false
    },
    verificationCode: {
        type: String,
        default: null
    },
    verificationCodeExpire: {
        type: Date,
        default:null
    },
    isBlocked: {
        type: Boolean,
        default: false
    },
    createdAt:{
        type: Date,
        default: Date.now
    }
});

const StudentModel = mongoose.models.Student || mongoose.model("Student",studentSchema);

export default  StudentModel;