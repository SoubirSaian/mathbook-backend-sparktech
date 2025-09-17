import catchAsync from "../../../utils/catchAsync";
import ApiError from "../../../error/ApiError";
import StudentModel from "../student/student.model";
import TeacherModel from "../teacher/teacher.model";
import SchoolModel from "../school/school.model";
import validateFields from "../../../utils/validateFields.js";
import deleteFile from "../../../utils/deleteUnlinkFile.js"
import sendResponse from "../../../utils/sendResponse";
import { hashPassword } from "../../../utils/hashPassword.js";

export const updateProfileController = catchAsync(
    async (req,res) => {
        const {userId,role} = req.user;

        let image;
        if(req.file){
            image = req.file.filename;
        }

        const {firstName,lastName,email} = req.body;

        // const user = await UserModel.findById(userId).select("name email image");
        let user;
        switch (role){
            case "Student":
                user = await StudentModel.findById(userId);
                break;
            case "Teacher":
                user = await TeacherModel.findById(userId);
                break;
            case "School":
                user = await SchoolModel.findById(userId);
                break;
            default:
                user = null
                break;
        }
        // console.log(user);
        
        if(!user) throw new ApiError(404, "User not found to update user");

        
        //need user email id to find out user in db
        let updatedUser;
        switch (role){
            case "Student":
                updatedUser = await StudentModel.findByIdAndUpdate(userId,{firstName,lastName,email},{new: true}).select("email");
                break;
            case "Teacher":
                updatedUser = await TeacherModel.findByIdAndUpdate(userId,{firstName,lastName,email},{new: true}).select("email");
                break;
            case "School":
                updatedUser = await SchoolModel.findByIdAndUpdate(userId,{firstName,lastName,email},{new: true}).select("email");
                break;
            
            default:
                updatedUser = null
                break;
        }

        if(!updatedUser){
            throw new ApiError(404, "User not found and failed to update profile");
        }
        
        //delete user image before update user
        if(req.file){
            if(user.image){
                deleteFile("profile-image",user.image);
            }
        }
        
        sendResponse(res,{
            status: 200,
            success: true,
            message: "Your profile updated",
            data: updatedUser
        });
    }
);

export const changePasswordController = catchAsync(
    async (req,res) => {
        const {email,role} = req.user;

        const {currentPassword,newPassword,confirmPassword} = req.body;

        validateFields(req.body,["currentPassword","newPassword","confirmPassword"]);

        // const admin = await UserModel.findOne({email: email, role: "Admin"});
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

        if(!user) throw new ApiError(404, "No user found to change password");

        // if(admin.password !== currentPassword){
        //     throw new ApiError(400,"You current password has not matched with admin password");
        // }

        if(newPassword !== confirmPassword){
            throw new ApiError(400,"New password and confirm password not matched. Please check");
        }

        const encryptedPassword = await hashPassword(newPassword);
        
        user.password = encryptedPassword;
        await user.save();

        
        sendResponse(res,{
            statusCode: 200,
            success: true,
            message: "Your password changed successfully",

        });
    }
);