import { useState, useEffect, useRef } from 'react';
import { itemService } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Trash2, Printer, Scan, AlertCircle } from 'lucide-react';

export default function Checkout() {
  const [cart, setCart] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Create a tracking ref to make sure we don't intercept standard typing inside the discount boxes
  const isEditingDiscountRef = useRef(false);
  const hiddenInputRef = useRef(null);

  // AUTOMATION CAPABILITY: Keep a hidden field focused globally for the hardware scanner
  useEffect(() => {
    const keepFocused = () => {
      // Only force background focus if the admin isn't actively typing a custom discount
      if (!isEditingDiscountRef.current && hiddenInputRef.current) {
        hiddenInputRef.current.focus();
      }
    };

    keepFocused();
    window.addEventListener('click', keepFocused);
    return () => window.removeEventListener('click', keepFocused);
  }, []);

  const handleBarcodeSubmit = async (e) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;

    setErrorMessage('');
    try {
      // Query our centralized MongoDB Atlas service layer
      const item = await itemService.getItemByBarcode(code);
      
      setCart((currentCart) => {
        const existingIndex = currentCart.findIndex((cartItem) => cartItem.barcode === item.barcode);
        
        if (existingIndex > -1) {
          const updated = [...currentCart];
          updated[existingIndex].quantity += 1;
          return updated;
        } else {
          return [...currentCart, { ...item, quantity: 1, discount: 0 }];
        }
      });

      setBarcodeInput(''); // Reset background buffer for next hardware scan sequence
    } catch (err) {
      setErrorMessage(`Barcode "${code}" not found in database registry.`);
      setBarcodeInput('');
    }
  };

  const handleDiscountChange = (barcode, discountValue) => {
    setCart((currentCart) =>
      currentCart.map((item) => {
        if (item.barcode === barcode) {
          // Constrain discount boundary parameters cleanly
          const cleanDiscount = Math.min(Math.max(Number(discountValue) || 0, 0), item.price * item.quantity);
          return { ...item, discount: cleanDiscount };
        }
        return item;
      })
    );
  };

  const removeItem = (barcode) => {
    setCart(cart.filter((item) => item.barcode !== barcode));
  };

  // Math Metrics
  const subTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalDiscounts = cart.reduce((acc, item) => acc + item.discount, 0);
  const finalTotal = subTotal - totalDiscounts;

  // Invoice Layout Print Routine
  const handleConfirmAndPrint = () => {
    if (cart.length === 0) return;

    const printWindow = window.open('', '_blank');
    const billNumber = `INV-${Date.now().toString().slice(-6)}`;

    printWindow.document.write(`
      <html>
        <head>
          <title>Print Invoice</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; width: 280px; margin: 0 auto; padding: 10px; font-size: 12px; line-height: 1.4; color: #000; }
            .text-center { text-align: center; }
            .text-right { text-align: right; }
            .bold { font-weight: bold; }
            .divider { border-top: 1px dashed #000; margin: 8px 0; }
            table { width: 100%; border-collapse: collapse; }
            th, td { text-align: left; padding: 4px 0; vertical-align: top; }
          </style>
        </head>
        <body>
          <div class="text-center">
            <h2 style="margin: 0 0 4px 0; font-size: 16px;">SMART CLOTH SHOP</h2>
            <p style="margin: 0; font-size: 11px;">Negombo, Sri Lanka</p>
            <div class="divider"></div>
            <p style="margin: 4px 0; font-size: 11px; text-align: left;"><strong>Invoice:</strong> ${billNumber}</p>
            <p style="margin: 4px 0; font-size: 11px; text-align: left;"><strong>Date:</strong> ${new Date().toLocaleString()}</p>
          </div>
          <div class="divider"></div>
          <table>
            <thead>
              <tr class="bold">
                <th style="width: 55%;">Item</th>
                <th class="text-right" style="width: 15%;">Qty</th>
                <th class="text-right" style="width: 30%;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${cart
                .map(
                  (item) => `
                <tr>
                  <td>${item.name}</td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">Rs.${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
                ${
                  item.discount > 0
                    ? `<tr><td colspan="3" class="text-right" style="font-size: 11px; font-style: italic;">(Disc: -Rs.${item.discount.toFixed(2)})</td></tr>`
                    : ''
                }
              `
                )
                .join('')}
            </tbody>
          </table>
          <div class="divider"></div>
          <table class="bold" style="font-size: 11px;">
            <tr><td>Gross Subtotal:</td><td class="text-right">Rs.${subTotal.toFixed(2)}</td></tr>
            <tr><td>Total Discount:</td><td class="text-right">-Rs.${totalDiscounts.toFixed(2)}</td></tr>
            <tr style="font-size: 14px;"><td>NET PAYABLE:</td><td class="text-right">Rs.${finalTotal.toFixed(2)}</td></tr>
          </table>
          <div class="divider"></div>
          <p class="text-center bold" style="margin: 20px 0 10px 0; font-size: 11px;">THANK YOU. COME AGAIN!</p>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    
    // Fire thermal printer interface command configuration
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
      setCart([]); // Clear desk context instantly on success closure
    }, 350);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Hidden input catching hardware scanner beams transparently */}
      <form onSubmit={handleBarcodeSubmit} className="absolute opacity-0 pointer-events-none">
        <input
          ref={hiddenInputRef}
          type="text"
          value={barcodeInput}
          onChange={(e) => setBarcodeInput(e.target.value)}
        />
      </form>

      {/* Main Terminal View Frame */}
      <Card className="lg:col-span-2 flex flex-col justify-between min-h-[500px]">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>POS Billing Counter</CardTitle>
              <CardDescription>Scanner is active. Aim and scan item tags to populate the bill instantly.</CardDescription>
            </div>
            <div className="flex items-center gap-2 bg-primary/10 text-primary text-xs font-semibold px-3 py-1.5 rounded-full border border-primary/20 animate-pulse">
              <Scan className="h-4 w-4" /> Scanner Ready
            </div>
          </div>
          
          {errorMessage && (
            <div className="flex items-center gap-2 text-xs font-semibold text-destructive mt-3 bg-destructive/10 p-2.5 rounded-md border border-destructive/20">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </CardHeader>

        <CardContent className="flex-1 overflow-auto">
          {cart.length === 0 ? (
            <div className="h-72 flex flex-col items-center justify-center text-muted-foreground text-center">
              <ShoppingCart className="h-14 w-14 text-muted-foreground/30 mb-3 stroke-[1.5]" />
              <p className="text-base font-medium">Counter Cart Ready</p>
              <p className="text-xs text-muted-foreground/60 max-w-[240px] mt-1">
                Zap any product's printed barcode sticker to begin compiling the client invoice transaction.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="w-[80px] text-center">Qty</TableHead>
                  <TableHead className="w-[110px]">Price (Rs.)</TableHead>
                  <TableHead className="w-[140px]">Edit Discount (Rs.)</TableHead>
                  <TableHead className="text-right w-[110px]">Total</TableHead>
                  <TableHead className="w-[40px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cart.map((item) => (
                  <TableRow key={item.barcode} className="hover:bg-muted/5">
                    <TableCell className="font-medium">
                      <div className="text-sm font-semibold">{item.name}</div>
                      <span className="text-[10px] bg-muted font-bold text-muted-foreground px-1.5 py-0.5 rounded tracking-wide uppercase mt-1 inline-block">
                        {item.category}
                      </span>
                    </TableCell>
                    <TableCell className="text-center font-mono font-bold text-sm bg-muted/30 rounded-md">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {item.price.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {/* Active Edit discount input module */}
                      <Input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        placeholder="0.00"
                        className="h-9 text-right font-mono font-bold text-xs"
                        value={item.discount || ''}
                        onFocus={() => { isEditingDiscountRef.current = true; }}
                        onBlur={() => { isEditingDiscountRef.current = false; }}
                        onChange={(e) => handleDiscountChange(item.barcode, e.target.value)}
                      />
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-sm text-primary">
                      {((item.price * item.quantity) - item.discount).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => removeItem(item.barcode)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Checkout Sidebar Card Pane */}
      <Card className="flex flex-col justify-between bg-muted/20 border h-fit lg:sticky lg:top-6">
        <CardHeader className="pb-3 border-b bg-muted/40">
          <CardTitle className="text-base font-bold">Billing Receipt Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <div className="space-y-2 border-b pb-4 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Gross Items Subtotal</span>
              <span className="font-mono font-semibold">Rs. {subTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-green-600 font-medium">
              <span>Custom Discount Reductions</span>
              <span className="font-mono font-bold">- Rs. {totalDiscounts.toFixed(2)}</span>
            </div>
          </div>
          <div className="flex justify-between items-baseline pt-1">
            <span className="text-base font-bold tracking-tight">Total Bill Payable</span>
            <span className="text-2xl font-black font-mono text-primary tracking-tight">
              Rs. {finalTotal.toFixed(2)}
            </span>
          </div>
        </CardContent>
        <CardFooter className="pt-2 pb-4">
          <Button 
            className="w-full gap-2 text-base font-semibold h-12 shadow-sm" 
            disabled={cart.length === 0}
            onClick={handleConfirmAndPrint}
          >
            <Printer className="h-5 w-5" /> Confirm & Print Invoice
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}