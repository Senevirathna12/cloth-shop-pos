import Item from '../models/Item.js';

// @desc    Create a new item and generate its unique barcode
// @route   POST /api/items
// export const createItem = async (req, res) => {
//   try {
//     const { name, category, price, stockQuantity } = req.body;

//     // 1. Basic Validation
//     if (!name || !category || !price) {
//       return res.status(400).json({ message: 'Please fill in all required fields.' });
//     }

//     // 2. Generate a Unique Barcode String
//     // We use a prefix based on the category + a unique timestamp to ensure uniqueness
//     const categoryPrefix = category.substring(0, 3).toUpperCase(); // e.g., CLO, CAP, PER
//     const uniqueTimestamp = Date.now().toString().slice(-8); // Grabs the last 8 digits of the current time
//     const generatedBarcode = `${categoryPrefix}${uniqueTimestamp}`;

//     // 3. Create the item in the database
//     const newItem = new Item({
//       name,
//       category,
//       price,
//       stockQuantity: stockQuantity || 0,
//       barcode: generatedBarcode,
//     });

//     const savedItem = await newItem.save();
//     res.status(201).json(savedItem);
//   } catch (error) {
//     res.status(500).json({ message: 'Server error while creating item.', error: error.message });
//   }
// };

export const createItem = async (req, res) => {
  try {
    // 1. Extract image along with other fields
    const { name, category, price, stockQuantity, image } = req.body;

    if (!name || !category || !price) {
      return res.status(400).json({ message: 'Please fill in all required fields.' });
    }

    const categoryPrefix = category.substring(0, 3).toUpperCase();
    const uniqueTimestamp = Date.now().toString().slice(-8);
    const generatedBarcode = `${categoryPrefix}${uniqueTimestamp}`;

    // 2. Pass the image text string directly into the initialization block
    const newItem = new Item({
      name,
      category,
      price,
      stockQuantity: stockQuantity || 0,
      barcode: generatedBarcode,
      image: image || "" // Saves the text string safely inside MongoDB
    });

    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error while creating item.', error: error.message });
  }
};

// @desc    Find a single item by scanning its barcode
// @route   GET /api/items/barcode/:barcode
export const getItemByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;

    // Search MongoDB for an item matching the exact barcode string scanned
    const item = await Item.findOne({ barcode: barcode.trim() });

    if (!item) {
      return res.status(404).json({ message: 'Product not found. Invalid barcode tag.' });
    }

    res.status(200).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error looking up barcode.', error: error.message });
  }
};

// @desc    Get all items (For inventory dashboard view)
// @route   GET /api/items
export const getAllItems = async (req, res) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching inventory.', error: error.message });
  }
};

// @desc    Update only the stock quantity of an item
// @route   PUT /api/items/:id/stock
export const updateStockQuantity = async (req, res) => {
  try {
    const { stockQuantity } = req.body;
    
    if (stockQuantity === undefined || stockQuantity < 0) {
      return res.status(400).json({ message: 'Valid stock quantity is required.' });
    }

    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      { stockQuantity: Number(stockQuantity) },
      { new: true } // Returns the newly modified document
    );

    if (!updatedItem) {
      return res.status(404).json({ message: 'Inventory item not found.' });
    }

    res.status(200).json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating stock volume.', error: error.message });
  }
};

// @desc    Delete a product from inventory permanently
// @route   DELETE /api/items/:id
export const deleteItem = async (req, res) => {
  try {
    const deletedItem = await Item.findByIdAndDelete(req.params.id);
    
    if (!deletedItem) {
      return res.status(404).json({ message: 'Inventory item not found.' });
    }

    res.status(200).json({ message: 'Item permanently deleted from registry.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error discarding item records.', error: error.message });
  }
};