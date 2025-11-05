import express from "express";
import Cart from './../models/Cart.js';
import Session from './../models/Session.js';
import Course from "../models/Course.js";

const router = express.Router();

// GET cart
router.get("/", async (req, res) => {
  try {
    const { sid } = req.signedCookies
    const session = await Session.findById(sid).populate('data.cart.courseId')
    const carItems = session.data.cart
    if (!session.userId) {
      const cartCourses = carItems.map(({ courseId, qty }) => {
        const { id, name, image, price } = courseId
        return { id, name, image, price, qty }

      })
      return res.status(200).json(cartCourses)
    }
    const data = await Cart.findOne({ userId: session.userId }).populate("courses.courseId")
    const cartCourses = data.courses.map(({ courseId, qty }) => {
      const { id, name, image, price } = courseId
      return { id, name, image, price, qty }
    })

    res.status(200).json(cartCourses)
  } catch (error) {
    return res.status(400).json({ error: "Cannot load cart items", error })
  }
});

// Add to cart
router.post("/", async (req, res) => {
  try {

    const { sid } = req.signedCookies
    const courseId = req.body.courseId
    const session = await Session.findById(sid)
    if (session.userId) {
      const result = await Cart.updateOne({ userId: session.userId, "courses.courseId": courseId }, { $inc: { "courses.$.qty": 1 } })
      console.log("result", result);
      if (result.modifiedCount === 0) {
        await Cart.updateOne({ userId: session.userId }, { $push: { "courses": { courseId: courseId, qty: 1 } } })
      }
      return res.status(200).json({ massage: "Course added to the cart" })
    }
    const result = await Session.updateOne({ _id: sid, "data.cart.courseId": courseId }, { $inc: { "data.cart.$.qty": 1 } })
    if (result.matchedCount === 0) {
      await Session.updateOne({ _id: sid }, { $push: { "data.cart": { courseId: courseId, qty: 1 } } })
    }

    res.status(200).json({ massage: "Course added to the cart" })
  } catch (error) {
    return res.status(400).json({ error: "Cannot Add item", error })
  }
});

// Remove course from cart
router.delete("/:courseId", async (req, res) => {
  try {
    const { sid } = req.signedCookies
    const courseId = req.params.courseId

    // 1. Check if session exists (optional, but good practice)
    const session = await Session.findById(sid)
    if (!session) {
      return res.status(400).json({ error: "Session not found" })
    }

    // 2. Use $pull to remove the item from the data.cart array
    const updateResult = await Session.findByIdAndUpdate(
      sid,
      {
        $pull: {
          "data.cart": {
            courseId: courseId
          }
        }
      },
      { new: true } // Return the updated document
    )

    // Check if the item was actually removed (optional)
    if (updateResult) {
      console.log("Updated Session:", updateResult)
      res.status(200).json({ message: "Course deleted successfully from cart" })
    } else {
      // This case should be covered by the initial check, but provides a fallback
      res.status(404).json({ error: "Session or course not found" })
    }

  } catch (error) {
    console.error(error); // Log the error for debugging
    return res.status(500).json({ error: "Cannot remove item", details: error.message })
  }
});

// Clear cart
router.delete("/", async (req, res) => {
  //Add your code here
});

export default router;
