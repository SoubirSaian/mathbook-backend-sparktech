import mongoose from "mongoose";


const topicSchema = new mongoose.Schema({
    topic:{
        type: String,
        required: [true, "Topic name is required"]
    },
    curriculum: {
        type: String,
        required: [true,"curriculam name is required"]
    },
    // curriculumId: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     required: [true,"curriculam Id is required"],
    //     ref: "Curriculum"
    // },
    questions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Question",
        default: []
    }],
    
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const TopicModel = mongoose.models.Topic || mongoose.model("Topic",topicSchema);

export default TopicModel;