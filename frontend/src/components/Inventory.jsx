import { useState, useEffect } from 'react';
import Barcode from 'react-barcode';
import { itemService } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Trash2, Edit2, Check, X, Image as ImageIcon } from 'lucide-react';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

 useEffect(() => {
    let isMounted = true; // Prevents race conditions if user switches tabs quickly

    const fetchInventory = async () => {
      try {
        const data = await itemService.getAllItems();
        if (isMounted) {
          setItems(data);
        }
      } catch (err) {
        if (isMounted) {
          alert(err.message || 'Failed to sync inventory listing data.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchInventory();

    // Cleanup function to prevent cascading states on unmount
    return () => {
      isMounted = false;
    };
  }, []); // Safe empty dependency matrix

 

  // Start row inline stock edit mode
  const startEditing = (id, currentStock) => {
    setEditingId(id);
    setEditValue(currentStock.toString());
  };

  // Persist modified quantity down to Atlas cluster
  const saveStockUpdate = async (id) => {
    try {
      const updatedItem = await itemService.updateStock(id, Number(editValue || 0));
      // Map across active layout state to replace metrics smoothly
      setItems(items.map(item => item._id === id ? updatedItem : item));
      setEditingId(null);
    } catch (err) {
      alert(err.message || 'Could not update stock changes.');
    }
  };

  // Fire removal request pipeline
  const handleDelete = async (id, itemName) => {
    if (!window.confirm(`Are you absolutely sure you want to delete "${itemName}" permanently from inventory?`)) return;
    
    try {
      await itemService.deleteItem(id);
      setItems(items.filter(item => item._id !== id));
    } catch (err) {
      alert(err.message || 'Failed to remove product target records.');
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-muted-foreground animate-pulse">
        Syncing active shop registry metrics from MongoDB Atlas cloud...
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Active Stock Inventory Log</CardTitle>
        <CardDescription>Track complete listings, inspect barcode profiles, or update direct item quantities instantly.</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-muted-foreground text-center">
            <LayoutDashboard className="h-10 w-10 text-muted-foreground/30 mb-2 stroke-[1.5]" />
            <p className="text-sm font-medium">No Products Registered Yet</p>
            <p className="text-xs text-muted-foreground/60 max-w-[200px] mt-0.5">Go to "Add New Product" to populate your stock tables.</p>
          </div>
        ) : (
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/40">
                <TableRow>
                  <TableHead className="w-[80px]">Photo</TableHead>
                  <TableHead>Product details</TableHead>
                  <TableHead className="w-[180px]">System Barcode Tag</TableHead>
                  <TableHead className="w-[120px]">Unit Price</TableHead>
                  <TableHead className="w-[160px] text-center">Stock Quantity</TableHead>
                  <TableHead className="w-[100px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item._id} className="hover:bg-muted/10 transition-colors">
                    {/* Column 1: Base64 Embedded Photo Preview */}
                    <TableCell>
                      {item.image ? (
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="h-12 w-12 object-cover rounded-md border shadow-2xs"
                        />
                      ) : (
                        <div className="h-12 w-12 bg-muted rounded-md border flex items-center justify-center text-muted-foreground/40">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                      )}
                    </TableCell>

                    {/* Column 2: Label Info */}
                    <TableCell className="font-medium">
                      <div className="text-sm font-semibold tracking-tight text-foreground">{item.name}</div>
                      <span className="text-[10px] bg-muted font-bold text-muted-foreground px-2 py-0.5 rounded uppercase mt-1 inline-block">
                        {item.category}
                      </span>
                    </TableCell>

                    {/* Column 3: Generated Barcode Output Render */}
                    <TableCell>
                      <div className="bg-white p-1 rounded border inline-block select-none">
                        <Barcode value={item.barcode} format="CODE128" width={1.0} height={25} fontSize={9} margin={2} />
                      </div>
                    </TableCell>

                    {/* Column 4: Price Output */}
                    <TableCell className="font-mono font-semibold text-sm">
                      Rs. {item.price.toFixed(2)}
                    </TableCell>

                    {/* Column 5: Inline Editable Count Fields */}
                    <TableCell>
                      {editingId === item._id ? (
                        <div className="flex items-center justify-center gap-1 max-w-[130px] mx-auto">
                          <Input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            className="h-8 text-center font-mono font-bold text-sm"
                            value={editValue}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === '' || /^\d*$/.test(val)) setEditValue(val);
                            }}
                          />
                          <Button size="icon" variant="default" className="h-8 w-8 shrink-0 bg-green-600 hover:bg-green-700" onClick={() => saveStockUpdate(item._id)}>
                            <Check className="h-3.5 w-3.5" />
                          </Button>
                          <Button size="icon" variant="outline" className="h-8 w-8 shrink-0 text-muted-foreground" onClick={() => setEditingId(null)}>
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-2 group">
                          <span className={`font-mono text-sm font-bold px-3 py-1 rounded-full ${
                            item.stockQuantity <= 5 ? 'bg-destructive/10 text-destructive' : 'bg-primary/5 text-primary'
                          }`}>
                            {item.stockQuantity} Pcs
                          </span>
                          <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground" onClick={() => startEditing(item._id, item.stockQuantity)}>
                            <Edit2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </TableCell>

                    {/* Column 6: Complete Records Deletion Module */}
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/5" onClick={() => handleDelete(item._id, item.name)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}