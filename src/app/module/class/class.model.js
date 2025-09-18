import mongoose from "mongoose";



const classSchema = new mongoose.Schema({
  name:{
    type: String,
    required: [true,"Class name is required"]
  },
  teacher:{
    type: mongoose.Schema.Types.ObjectId,
    required: [true,"Teacher name is required to create a class"],
    ref: "Teacher"
  },
  students:[{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    default: []
  }],
  
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ClassModel = mongoose.models.Class || mongoose.model("Class", classSchema);

export default ClassModel;
