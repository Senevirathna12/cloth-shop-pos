/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { LayoutDashboard, ShoppingCart, PackagePlus, Menu, Shirt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';

export default function Navbar({ activeTab, setActiveTab }) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'checkout', name: 'Billing / Checkout', icon: ShoppingCart },
    { id: 'add-item', name: 'Add New Product', icon: PackagePlus },
    { id: 'inventory', name: 'Stock Inventory', icon: LayoutDashboard },
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setIsOpen(false); // Closes mobile drawer on click
  };

  // FIXED: Changed from a separate component to a standard render function
  const renderNavLinks = () => {
    return (
      <div className="flex flex-col gap-2 mt-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <Button
              key={item.id}
              variant={isActive ? 'default' : 'ghost'}
              className={`w-full justify-start gap-3 text-sm font-medium h-11 ${
                isActive ? 'shadow-sm' : 'text-muted-foreground'
              }`}
              onClick={() => handleNavClick(item.id)}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Button>
          );
        })}
      </div>
    );
  };

  return (
    <>
      {/* ====== DESKTOP SIDEBAR ====== */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-card h-screen fixed left-0 top-0 p-5">
        <div className="flex items-center gap-2 px-2 py-4 border-b mb-4">
          <Shirt className="h-6 w-6 text-primary stroke-[2.5]" />
          <span className="font-bold text-lg tracking-tight">SmartPOS Shop</span>
        </div>
        <nav className="flex-1">
          {renderNavLinks()} {/* FIXED: Invoked as a normal function call */}
        </nav>
        <div className="border-t pt-4 px-2 text-xs text-muted-foreground text-center">
          v1.0.0 © 2026 Management
        </div>
      </aside>

      {/* ====== MOBILE RESPONSIVE HEADER ====== */}
      <header className="md:hidden flex items-center justify-between border-b bg-card h-16 px-4 fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-2">
          <Shirt className="h-5 w-5 text-primary" />
          <span className="font-bold text-md tracking-tight">SmartPOS</span>
        </div>

        {/* shadcn Slide-out Menu Trigger */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[260px] p-5 pt-10">
            <SheetHeader className="text-left border-b pb-4">
              <SheetTitle className="flex items-center gap-2">
                <Shirt className="h-5 w-5 text-primary" />
                <span>Navigation Control</span>
              </SheetTitle>
            </SheetHeader>
            <nav>
              {renderNavLinks()} {/* FIXED: Invoked as a normal function call */}
            </nav>
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
}