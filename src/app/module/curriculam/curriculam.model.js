import mongoose from "mongoose";


const curriculamSchema = new mongoose.Schema({
    name:{
        type: String,
        required: [true,"Curriculum name is required"]
    },
    topics: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Topic",
            default: []
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const CurriCulumModel = mongoose.models.Curriculum || mongoose.model("Curriculum",curriculamSchema);

export default CurriCulumModel;