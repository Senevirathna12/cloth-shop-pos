// eslint-disable-next-line no-unused-vars
import React, { useState } from "react";
import Barcode from "react-barcode";
import { itemService } from "@/services/api"; // <-- Import our central API service layer
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Printer, CheckCircle2 } from "lucide-react";

export default function AddItem() {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stockQuantity: "",
  });

  const [createdItem, setCreatedItem] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setCreatedItem(null);

    try {
      // Clean, abstract service function execution
      const data = await itemService.createItem({
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity || 0),
      });

      setCreatedItem(data);
      setFormData({ name: "", category: "", price: "", stockQuantity: "" });
    } catch (err) {
      alert(err.message || "Failed to connect to backend server.");
    } finally {
      setLoading(false);
    }
  };

  const printBarcodeTag = () => {
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Barcode Tag</title>
          <style>
            body { display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: Arial, sans-serif; margin: 20px; }
            .title { font-size: 14px; font-weight: bold; margin-bottom: 2px; text-transform: uppercase; }
            .price { font-size: 13px; font-weight: bold; margin-top: 2px; }
          </style>
        </head>
        <body>
          <div class="title">${createdItem.name}</div>
          <div id="barcode-target"></div>
          <div class="price">Rs. ${createdItem.price.toFixed(2)}</div>
        </body>
      </html>
    `);

    const barcodeSvg = document
      .getElementById("generated-barcode-svg")
      .cloneNode(true);
    printWindow.document
      .getElementById("barcode-target")
      .appendChild(barcodeSvg);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Add New Inventory Item</CardTitle>
          <CardDescription>
            Input individual store products to securely register them and
            establish their system tags.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Item Name / Model</Label>
              <Input
                id="name"
                placeholder="e.g., Slim Fit Denim Shirt, Ocean Spray EDP"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                  required
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Clothes">Clothes</SelectItem>
                    <SelectItem value="Caps">Caps</SelectItem>
                    <SelectItem value="Perfumes">Perfumes</SelectItem>
                    <SelectItem value="Others">Others</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price Field */}
              <div className="space-y-2">
                <Label htmlFor="price">Price (Rs.)</Label>
                <Input
                  id="price"
                  type="text" // Changing to type="text" with an input pattern bypasses strict browser locking
                  inputMode="numeric" // Forces numeric keypad on mobile devices
                  pattern="[0-9]*"
                  placeholder="0.00"
                  required
                  value={formData.price}
                  onChange={(e) => {
                    // Allow only numbers and a single decimal point
                    const val = e.target.value;
                    if (val === "" || /^\d*\.?\d*$/.test(val)) {
                      setFormData({ ...formData, price: val });
                    }
                  }}
                />
              </div>
            </div>

            {/* Stock Field */}
            <div className="space-y-2">
              <Label htmlFor="stock">Initial Stock Quantity</Label>
              <Input
                id="stock"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="e.g., 50"
                value={formData.stockQuantity}
                onChange={(e) => {
                  // Allow only positive whole numbers
                  const val = e.target.value;
                  if (val === "" || /^\d*$/.test(val)) {
                    setFormData({ ...formData, stockQuantity: val });
                  }
                }}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? "Generating Barcode..."
                : "Save Product & Generate Code"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card className="flex flex-col justify-between items-center text-center p-6 border-dashed border-2">
        {createdItem ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 my-auto w-full">
            <div className="flex items-center gap-2 text-green-600 font-semibold text-sm bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
              <CheckCircle2 className="h-4 w-4" /> Item Registered Successfully!
            </div>

            <div className="bg-white p-4 rounded-xl border shadow-sm w-full flex flex-col items-center justify-center">
              <div className="text-xs font-bold text-muted-foreground tracking-wider mb-2 uppercase max-w-[200px] truncate">
                {createdItem.name}
              </div>
              <div id="generated-barcode-svg">
                <Barcode
                  value={createdItem.barcode}
                  format="CODE128"
                  width={1.6}
                  height={55}
                  fontSize={12}
                />
              </div>
              <div className="text-xs font-semibold mt-1 text-primary">
                Rs. {createdItem.price.toFixed(2)}
              </div>
            </div>

            <Button
              onClick={printBarcodeTag}
              variant="outline"
              className="w-full gap-2 mt-2"
            >
              <Printer className="h-4 w-4" /> Print Barcode Sticker
            </Button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8 my-auto">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Printer className="h-6 w-6 text-muted-foreground/60" />
            </div>
            <p className="text-sm font-medium">Barcode Label Generator</p>
            <p className="text-xs text-muted-foreground/70 max-w-[180px] mt-1">
              Fill out the details and click save to preview your printable
              sticker tag.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
