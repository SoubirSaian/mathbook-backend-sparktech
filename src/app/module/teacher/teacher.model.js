import mongoose from "mongoose";
import validator from "validator";


const teacherSchema = new mongoose.Schema({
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
    role:{
        type: String,
        default: "Teacher"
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
    createdAt: {
        type: Date,
        default: Date.now
    }
    
});

const TeacherModel = mongoose.models.Teacher || mongoose.model("Teacher",teacherSchema);

export default  TeacherModel;