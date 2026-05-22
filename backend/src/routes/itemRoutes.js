import express from 'express';
import { createItem, getItemByBarcode, getAllItems } from '../controllers/itemController.js';

const router = express.Router();

// Route: /api/items
router.route('/')
  .post(createItem)   // To create items
  .get(getAllItems);  // To pull current stock inventory list

// Route: /api/items/barcode/:barcode
router.route('/barcode/:barcode')
  .get(getItemByBarcode); // Used by the hardware scanner at checkout

export default router;