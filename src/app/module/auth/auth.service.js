import validateFields from "../../../utils/validateFields.js";
import ApiError from "../../../error/ApiError.js";
import {createToken} from "../../../utils/jwtHelpers.js";
import config from "../../../config/index.js";
import codeGenerator from "../../../utils/codeGenerator.js";
import { sendEmailVerifyEmail, sendPasswordChangeEmail, sendResetPasswordEmail, sendWelcomeEmail } from "../../../utils/emailHelpers.js";
import { hashPassword, compareUserPassword } from "../../../utils/hashPassword.js";
import postNotification from "../../../utils/postNotification.js";
import StudentModel from "../student/student.model.js";
import TeacherModel from "../teacher/teacher.model.js";
import SchoolModel from "../school/school.model.js";
// import bcrypt from "bcrypt";



//user registration service
export const userRegistrationProcess = async (payload) => {

    const {firstName,lastName,email,password,classCode,role} = payload;
    console.log(payload);
    //Student, Teacher, School

    //check if all the required fields are available or not
    //if anu of the field is empty then the below function throw an error
    validateFields(payload,["firstName","lastName","email","password","role"]);

    //check if user already exist or not
    let user;

    switch (role){
        case "Student":
            user = await StudentModel.findOne({email});
            break;
        case "Teacher":
            user = await TeacherModel.findOne({email});
            break;
        case "School":
            user = await SchoolModel.findOne({email});
            break;
        default:
            user = null
            break;
    }
    //if user exist then following steps will be followed
    
    if(user && (user.role === role)){
        throw new ApiError(403,"Already you have an account with same Email and Role. So please login");
    }  

    //before saving user, hased the password
    const hashedPassword = await hashPassword(password);

    //user not exist . so create a new user
    let newUser;

    switch (role) {
        case "Student":
            newUser = await StudentModel.create({firstName,lastName,email,password: hashedPassword,classCode,role});
            break;
        case "Teacher":
            newUser = await TeacherModel.create({firstName,lastName,email,password: hashedPassword,role});
            break;
        case "School":
            newUser = await StudentModel.create({firstName,lastName,email,password: hashedPassword,role});
            break;
        default:
            newUser = null;
            break;
    }

    if(!newUser){
        throw new ApiError(500,"Failed to register");
    }

    
    //generate code for 3 minutes
    const {code , expiredAt  } =  codeGenerator(5);
    // console.log(code,expiredAt);
    

    //save otp code and code expiary time in user
    newUser.verificationCode = code;
    newUser.verificationCodeExpire = expiredAt;
    await newUser.save();


    const data = {
        name: newUser.name,
        code,
        // codeExpireTime: Math.round( (expiredAt - Date.now()) / (60 * 1000)),
    };

    //send email to user
    sendEmailVerifyEmail(email,data);
        
             
    return {
        message: "Account created successfully. Verify your email",
        newUser,       
    };

}

//user login service
export const userLoginService = async (payload) => {
    const {email, password } = payload;
    // console.log(email,password,role);
    
    //check if email and password data is available
    validateFields(payload,["email","password"]);

    //checkif user exist
    let user = await StudentModel.findOne({ email });
    let role = "Student";

    if (!user) {
        user = await TeacherModel.findOne({ email });
        role = "Teacher";
    }

    if (!user) {
        user = await SchoolModel.findOne({ email });
        role = "School";
    }

    if (!user) throw new Error(404,"User not found");

    // Blocked user cannot login
    if (user.isBlocked === true) {
      throw new ApiError(403, "Your account has been blocked. Contact support to reactivate you account.");
    }
    
    //check if user's email is verified or not
    if(!user.isEmailVerified){
        throw new ApiError(400, "Before login verify your email");
    }
    
    //check if password is matched or not
    const isPasswordMatched = await compareUserPassword(password, user.password);
    if(!isPasswordMatched) throw new ApiError(400,"Password is incorrect");
    // if(password !== user.password){
    //     throw new ApiError(400, "Password is incorrect");
    // }
    
    //nbw generate token
    const tokenPayload = {
        userId: user._id,
        email: user.email,
        role: user.role,
    };

    const accessToken =  createToken(tokenPayload, config.jwt.secret, config.jwt.expires_in);

    return {user, accessToken};
}

//verify Email send Otp service
export const verifyEmailSendOtpService = async (payload) => {
    const { email } = payload;

    //check if email is exist or not
    if(!email){
        throw new ApiError(400, "Missing Email Id");
    }

    //check if user exist or not
    const user = await UserModel.findOne({email});
    if(!user){
        throw new ApiError(404, "User does not exist");
    }

    //generate code for 3 minutes
    const {code , expiredAt  } =  codeGenerator(3);

    //save otp code and code expiary time in user
    user.verificationCode = code;
    user.verificationCodeExpire = expiredAt;
    await user.save();


    const data = {
        name: user.name,
        code,
        codeExpireTime: Math.round( (expiredAt - Date.now()) / (60 * 1000)),
    };

    //send email to user
    sendEmailVerifyEmail(email,data);

    return code;

}

export const verifyEmailCheckOtpService = async (payload) => {
    const {email,code,role} = payload;

    //check if email exist or not
    validateFields(payload,['email','code','role']);

    //now check user
    let user;
    switch (role){
        case "Student":
            user = await StudentModel.findOne({email}).lean();
            break;
        case "Teacher":
            user = await TeacherModel.findOne({email}).lean();
            break;
        case "School":
            user = await SchoolModel.findOne({email}).lean();
            break;
        default:
            user = null
            break;
    }

    if(!user){
         throw new ApiError(404, "user not found");
    }

    //check if verification code is avsilable with user not
    if (!user.verificationCode){
        throw new ApiError(  404,  "No verification code. Get a new verification code");
    }

    //now check if verification code matched or not
    if (user.verificationCode !== code){
        throw new ApiError(400, "Invalid verification code!");
    }

    //update user after matching code;
    let verifiedUser;
    switch (role){
        case "Student":
            verifiedUser = await StudentModel.findOneAndUpdate({email},{isEmailVerified: true, verificationCode: null, verificationCodeExpire: null},{new: true}).select('name email isEmailVerified');
            break;
        case "Teacher":
            verifiedUser = await TeacherModel.findOneAndUpdate({email},{isEmailVerified: true, verificationCode: null, verificationCodeExpire: null},{new: true}).select('name email isEmailVerified');
            break;
        case "School":
            verifiedUser = await SchoolModel.findOneAndUpdate({email},{isEmailVerified: true, verificationCode: null, verificationCodeExpire: null},{new: true}).select('name email isEmailVerified');
            break;
        default:
            verifiedUser = null
            break;
    }
    
    if(!verifiedUser) throw new ApiError(404,"No verified User found");

    //generate token
    const tokenPayload = {
        userId: user._id,
        email: user.email,
        role: user.role
    };

    const accessToken =  createToken(tokenPayload, config.jwt.secret, config.jwt.expires_in);
    // console.log(accessToken);

    //post notification to admin
    postNotification("New User Joined",`${user.name} has joined the platform`);
    //send welcome email to user
    // sendWelcomeEmail(user.email,{name: user.name});

    return {verifiedUser, accessToken};
}

//forget password send otp
export const forgetPasswordService = async (payload) => {
    const { email } = payload;

    //check if email is exist or not
    if(!email){
        throw new ApiError(400, "Email id is required to verify email");
    }

    //check if user exist or not
    let user;
    switch (role){
        case "Student":
            user = await StudentModel.findOne({email});
            break;
        case "Teacher":
            user = await TeacherModel.findOne({email});
            break;
        case "School":
            user = await SchoolModel.findOne({email});
            break;
        default:
            user = null
            break;
    }
    if(!user){
        throw new ApiError(404, "User does not exist");
    }

    //generate code for 3 minutes
    const {code , expiredAt  } = codeGenerator(3);

    //save otp code and code expiary time in user
    user.verificationCode = code;
    user.verificationCodeExpire = expiredAt;
    await user.save();


    const data = {
        name: user.name,
        code,
        // codeExpireTime: Math.round( (expiredAt - Date.now()) / (60 * 1000)),
    };

    //send email to user
    sendResetPasswordEmail(email,data);

}

//forget password otp verify service 
export const forgetPasswordCheckOtpService = async (payload) => {
    const {email,code} = payload;

    //check if email exist or not
    validateFields(payload,["email","code"]);

    //now check user
    let user;
    switch (role){
        case "Student":
            user = await StudentModel.findOne({email});
            break;
        case "Teacher":
            user = await TeacherModel.findOne({email});
            break;
        case "School":
            user = await SchoolModel.findOne({email});
            break;
        default:
            user = null
            break;
    }

    if(!user){
         throw new ApiError(404, "user not found");
    }

    //check if verification code is avsilable with user not
    if (!user.verificationCode){
        throw new ApiError(  404,  "No verification code. Get a new verification code");
    }

    //now check if verification code matched or not
    if (user.verificationCode !== code){
        throw new ApiError(400 , "Invalid verification code!");
    }

    //update user after matching code;
    let verifiedUser;
    switch (role){
        case "Student":
            verifiedUser = await StudentModel.findOneAndUpdate({email},{ verificationCode: null, verificationCodeExpire: null},{new: true}).select('name email ');
            break;
        case "Teacher":
            verifiedUser = await TeacherModel.findOneAndUpdate({email},{ verificationCode: null, verificationCodeExpire: null},{new: true}).select('name email ');
            break;
        case "School":
            verifiedUser = await SchoolModel.findOneAndUpdate({email},{ verificationCode: null, verificationCodeExpire: null},{new: true}).select('name email ');
            break;
        default:
            verifiedUser = null
            break;
    }

    return verifiedUser;
}

//reset password service
export const resetPasswordService = async (payload) => {
    const {email, newPassword,confirmPassword} = payload;
    // console.log(email,newPassword,confirmPassword);
    
    validateFields(payload,["email","newPassword","confirmPassword"])
    //check if both password fields matched or not
    if (newPassword !== confirmPassword){
        throw new ApiError(400, "Passwords do not match")
    }

    //get user
    let user;
    switch (role){
        case "Student":
            user = await StudentModel.findOne({email});
            break;
        case "Teacher":
            user = await TeacherModel.findOne({email});
            break;
        case "School":
            user = await SchoolModel.findOne({email});
            break;
        default:
            user = null
            break;
    }
    // console.log(user);
    
    if (!user) {
        throw new ApiError(404, "User not found!");
    } 
  
    if (!user.isEmailVerified) {
        throw new ApiError(403, "Please complete email verification");
    }

    //hash password
    const hashedPassword = await hashPassword(newPassword);

    //now change password in Database
    // const resetPassword = await UserModel.findOneAndUpdate({email},{password: newPassword});
    let updatedPassword;
    switch (role){
        case "Student":
            updatedPassword = await StudentModel.findOneAndUpdate({email},{password: hashedPassword},{new: true}).select('name email ');
            break;
        case "Teacher":
            updatedPassword = await  await TeacherModel.findOneAndUpdate({email},{password: hashedPassword},{new: true}).select('name email ');
            break;
        case "School":
            updatedPassword =  await SchoolModel.findOneAndUpdate({email},{password: hashedPassword},{new: true}).select('name email ');
            break;
        default:
            updatedPassword = null
            break;
    }
    // console.log(resetPassword);
    if(!updatedPassword) throw new ApiError(500,"Failed to reset password");
    
    // sendPasswordChangeEmail(user.email,{name:user.name});
    return updatedPassword;
}

