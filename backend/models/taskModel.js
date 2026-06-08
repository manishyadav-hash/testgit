import mongoose from "mongoose";
const taskInstance = mongoose.Schema({
    title:{type:String, required:true},
    description:{type:String, required:true},
    userId:{type:String, required:true},
    completed:{type:Boolean, required:true},
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    dueDate: { type: Date },
    category: { type: String, default: 'General' },
    tags: [{ type: String }],
    subtasks: [{
        title: { type: String, required: true },
        completed: { type: Boolean, default: false }
    }]
}, {timestamps:true});

const taskModel = mongoose.model("Task", taskInstance);
export default taskModel;