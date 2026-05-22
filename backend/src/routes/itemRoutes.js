import express from 'express';
import { 
  createItem, 
  getItemByBarcode, 
  getAllItems, 
  updateStockQuantity, 
  deleteItem 
} from '../controllers/itemController.js';

const router = express.Router();

// Routes for base endpoint: /api/items
router.route('/')
  .post(createItem)
  .get(getAllItems);

// Routes for specific IDs: /api/items/:id
router.route('/:id')
  .delete(deleteItem);

// Specific stock counter mutation pathway
router.route('/:id/stock')
  .put(updateStockQuantity);

// Barcode lookup scanner gate
router.route('/barcode/:barcode')
  .get(getItemByBarcode);

export default router;