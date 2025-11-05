import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },
        data: {
            cart: [{
                courseId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Course",
                },
                qty: {
                    type: Number,
                    default: 1
                }
            }]
        },
        expires: {
            type: Number,
            default: Math.round(Date.now() / 1000 * 60 * 60)
        },
    }
);

const Session = mongoose.model("Session", sessionSchema);

export default Session;
