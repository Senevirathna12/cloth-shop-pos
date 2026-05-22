import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["Clothes", "Caps", "Perfumes", "Others"], // Limits choices to your categories
    },
    image: {
      type: String, // Storing the image directly as a Base64 text string
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stockQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    barcode: {
      type: String,
      required: true,
      unique: true, // Guarantees that no two items share the same code
      trim: true,
    },
  },
  { timestamps: true }, // Automatically manages createdAt and updatedAt fields
);

const Item = mongoose.model("Item", itemSchema);
export default Item;
