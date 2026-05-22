// eslint-disable-next-line no-unused-vars
import React, { useState } from 'react';
import Navbar from './components/Navbar';
import AddItem from './components/AddItem'; // <-- 1. Import our custom form component
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function App() {
  const [activeTab, setActiveTab] = useState('checkout');

  const renderContent = () => {
    switch (activeTab) {
      case 'checkout':
        return (
          <Card>
            <CardHeader>
              <CardTitle>POS Billing Counter</CardTitle>
              <CardDescription>Scan product barcode tags here to populate client receipt tickets instantly.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Checkout panel placeholder. Scanner triggers will intercept here.</p>
            </CardContent>
          </Card>
        );
      case 'add-item':
        return <AddItem />; // <-- 2. Swap placeholder with the actual component
      case 'inventory':
        return (
          <Card>
            <CardHeader>
              <CardTitle>Store Inventory Log</CardTitle>
              <CardDescription>Complete listing of currently registered items, stock capacities, and labels.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Data table log monitoring grid placeholder.</p>
            </CardContent>
          </Card>
        );
      default:
        return <div>Select a navigation feature.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-4 md:p-8 pt-20 md:pt-8 md:ml-64 transition-all duration-200">
        <div className="max-w-6xl mx-auto space-y-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}