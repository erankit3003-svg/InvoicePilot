import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { CustomerModal } from "@/components/modals/customer-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { User, Mail, Phone, MapPin, Edit, Trash2, Filter, Plus } from "lucide-react";
import { type Customer } from "@shared/schema";

export default function Customers() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: customers, isLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/customers/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      toast({ title: "Customer deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete customer", variant: "destructive" });
    },
  });

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsModalOpen(true);
  };

  const handleDelete = (customer: Customer) => {
    if (window.confirm(`Are you sure you want to delete ${customer.name}?`)) {
      deleteMutation.mutate(customer.id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCustomer(undefined);
  };

  const filteredCustomers = customers?.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="ml-64 min-h-screen">
      <Header title="Customer Management" description="Manage your customer database" />
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-card-foreground">Customer Management</h2>
            <p className="text-muted-foreground">Manage your customer database</p>
          </div>
          <Button 
            onClick={() => setIsModalOpen(true)}
            data-testid="button-add-customer"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Customer
          </Button>
        </div>

        {/* Search and Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <Input
                  type="text"
                  placeholder="Search customers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-customers"
                />
              </div>
              <Button variant="secondary" data-testid="button-filter-customers">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Customer Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-32 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCustomers?.map((customer) => (
              <Card 
                key={customer.id} 
                className="hover:shadow-md transition-shadow"
                data-testid={`card-customer-${customer.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-primary/10 text-primary w-12 h-12 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6" />
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(customer)}
                        data-testid={`button-edit-customer-${customer.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(customer)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-customer-${customer.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  
                  <h3 className="font-semibold text-card-foreground mb-2" data-testid={`text-customer-name-${customer.id}`}>
                    {customer.name}
                  </h3>
                  
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground flex items-center">
                      <Mail className="h-4 w-4 mr-2" />
                      <span data-testid={`text-customer-email-${customer.id}`}>
                        {customer.email}
                      </span>
                    </p>
                    
                    {customer.contact && (
                      <p className="text-muted-foreground flex items-center">
                        <Phone className="h-4 w-4 mr-2" />
                        <span>{customer.contact}</span>
                      </p>
                    )}
                    
                    {customer.address && (
                      <p className="text-muted-foreground flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span>{customer.address}</span>
                      </p>
                    )}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-border">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GST Number:</span>
                      <span className="font-medium text-card-foreground">
                        {customer.gstNumber || "Not provided"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {(!filteredCustomers || filteredCustomers.length === 0) && !isLoading && (
              <div className="col-span-full text-center py-12">
                <div className="text-muted-foreground mb-4">
                  {searchTerm ? "No customers found matching your search." : "No customers found."}
                </div>
                <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-first-customer">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Customer
                </Button>
              </div>
            )}
          </div>
        )}

        <CustomerModal 
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          customer={editingCustomer}
        />
      </div>
    </div>
  );
}
