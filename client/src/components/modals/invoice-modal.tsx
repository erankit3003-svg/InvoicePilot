import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { type Customer, type Product, type InsertInvoice, type InvoiceItem } from "@shared/schema";
import { Trash2, Plus } from "lucide-react";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InvoiceModal({ isOpen, onClose }: InvoiceModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: "1", productId: "", name: "", quantity: 1, price: "0", total: "0" }
  ]);
  const [discount, setDiscount] = useState("0");

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"]
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"]
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertInvoice) => apiRequest("POST", "/api/invoices", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/recent-invoices"] });
      toast({ title: "Invoice created successfully" });
      onClose();
      resetForm();
    },
    onError: () => {
      toast({ title: "Failed to create invoice", variant: "destructive" });
    }
  });

  const resetForm = () => {
    setSelectedCustomerId("");
    setDueDate("");
    setItems([{ id: "1", productId: "", name: "", quantity: 1, price: "0", total: "0" }]);
    setDiscount("0");
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      productId: "",
      name: "",
      quantity: 1,
      price: "0",
      total: "0"
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        
        if (field === "productId" && products) {
          const product = products.find(p => p.id === value);
          if (product) {
            updatedItem.name = product.name;
            updatedItem.price = product.price;
          }
        }
        
        if (field === "quantity" || field === "price") {
          const qty = field === "quantity" ? value : updatedItem.quantity;
          const price = field === "price" ? value : updatedItem.price;
          updatedItem.total = (qty * parseFloat(price)).toFixed(2);
        }
        
        return updatedItem;
      }
      return item;
    }));
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + parseFloat(item.total || "0"), 0);
    const discountAmount = parseFloat(discount || "0");
    const taxableAmount = subtotal - discountAmount;
    const tax = taxableAmount * 0.18; // 18% tax
    const total = taxableAmount + tax;
    
    return {
      subtotal: subtotal.toFixed(2),
      discountAmount: discountAmount.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2)
    };
  };

  const totals = calculateTotals();
  const selectedCustomer = customers?.find(c => c.id === selectedCustomerId);

  const handleSubmit = () => {
    if (!selectedCustomerId || !dueDate || items.some(item => !item.productId)) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    if (!selectedCustomer) return;

    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    
    const invoiceData: InsertInvoice = {
      invoiceNumber,
      customerId: selectedCustomerId,
      customerName: selectedCustomer.name,
      customerEmail: selectedCustomer.email,
      items: items,
      subtotal: totals.subtotal,
      discount: totals.discountAmount,
      tax: totals.tax,
      total: totals.total,
      status: "draft",
      dueDate: new Date(dueDate)
    };

    createMutation.mutate(invoiceData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="text-modal-title">Create New Invoice</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customer">Customer *</Label>
              <Select value={selectedCustomerId} onValueChange={setSelectedCustomerId}>
                <SelectTrigger data-testid="select-invoice-customer">
                  <SelectValue placeholder="Select Customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers?.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="dueDate">Due Date *</Label>
              <Input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                data-testid="input-invoice-due-date"
              />
            </div>
          </div>

          {/* Invoice Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-card-foreground">Invoice Items</h4>
              <Button 
                type="button" 
                variant="secondary"
                onClick={addItem}
                data-testid="button-add-item"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Item
              </Button>
            </div>
            
            <div className="border border-border rounded-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 font-medium text-muted-foreground">Product</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Qty</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Price</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Total</th>
                      <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={item.id} className="border-b border-border">
                        <td className="p-3">
                          <Select 
                            value={item.productId} 
                            onValueChange={(value) => updateItem(item.id, "productId", value)}
                          >
                            <SelectTrigger data-testid={`select-item-product-${index}`}>
                              <SelectValue placeholder="Select Product" />
                            </SelectTrigger>
                            <SelectContent>
                              {products?.map((product) => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="p-3">
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 1)}
                            data-testid={`input-item-quantity-${index}`}
                          />
                        </td>
                        <td className="p-3">
                          <Input
                            type="number"
                            step="0.01"
                            value={item.price}
                            onChange={(e) => updateItem(item.id, "price", e.target.value)}
                            data-testid={`input-item-price-${index}`}
                          />
                        </td>
                        <td className="p-3 font-medium text-card-foreground">
                          ${item.total}
                        </td>
                        <td className="p-3">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(item.id)}
                            disabled={items.length === 1}
                            data-testid={`button-remove-item-${index}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Totals */}
          <div className="bg-muted p-4 rounded-md">
            <div className="space-y-2 max-w-sm ml-auto">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-medium text-card-foreground">${totals.subtotal}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Discount:</span>
                <div className="flex items-center space-x-2">
                  <Input
                    type="number"
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-20"
                    data-testid="input-invoice-discount"
                  />
                  <span className="font-medium text-card-foreground">${totals.discountAmount}</span>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (18%):</span>
                <span className="font-medium text-card-foreground">${totals.tax}</span>
              </div>
              <div className="border-t border-border pt-2">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold text-card-foreground">Total:</span>
                  <span className="font-bold text-card-foreground" data-testid="text-invoice-total">
                    ${totals.total}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button 
              type="button"
              onClick={handleSubmit}
              disabled={createMutation.isPending}
              data-testid="button-create-invoice"
            >
              Create Invoice
            </Button>
            <Button 
              type="button" 
              variant="secondary"
              onClick={onClose}
              data-testid="button-cancel-invoice"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
