import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { InvoiceModal } from "@/components/modals/invoice-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { generateInvoicePDF } from "@/lib/pdf-export";
import { Eye, Download, Edit, Trash2, Plus } from "lucide-react";
import { type Invoice } from "@shared/schema";

export default function Invoices() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: invoices, isLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/invoices/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Invoice deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete invoice", variant: "destructive" });
    },
  });

  const handleDelete = (invoice: Invoice) => {
    if (window.confirm(`Are you sure you want to delete invoice ${invoice.invoiceNumber}?`)) {
      deleteMutation.mutate(invoice.id);
    }
  };

  const handleDownloadPDF = (invoice: Invoice) => {
    try {
      generateInvoicePDF(invoice);
      toast({ title: "PDF downloaded successfully" });
    } catch (error) {
      toast({ title: "Failed to generate PDF", variant: "destructive" });
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid':
        return { variant: 'default' as const, className: 'bg-green-100 text-green-600' };
      case 'pending':
        return { variant: 'secondary' as const, className: 'bg-orange-100 text-orange-600' };
      case 'sent':
        return { variant: 'outline' as const, className: 'bg-blue-100 text-blue-600' };
      case 'overdue':
        return { variant: 'destructive' as const, className: 'bg-red-100 text-red-600' };
      default:
        return { variant: 'secondary' as const, className: 'bg-gray-100 text-gray-600' };
    }
  };

  const filteredInvoices = invoices?.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.customerEmail.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="ml-64 min-h-screen">
      <Header title="Invoice Management" description="Create and manage customer invoices" />
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-card-foreground">Invoice Management</h2>
            <p className="text-muted-foreground">Create and manage customer invoices</p>
          </div>
          <Button 
            onClick={() => setIsModalOpen(true)}
            data-testid="button-create-invoice"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Invoice
          </Button>
        </div>

        {/* Invoice Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Input
                  type="text"
                  placeholder="Search invoices..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                  data-testid="input-search-invoices"
                />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48" data-testid="select-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="secondary" data-testid="button-export-invoices">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Invoices Table */}
        <Card>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 bg-muted rounded animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-4 font-medium text-muted-foreground">Invoice #</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Due Date</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices?.map((invoice) => {
                      const statusBadge = getStatusBadgeVariant(invoice.status);
                      return (
                        <tr 
                          key={invoice.id} 
                          className="table-row border-b border-border hover:bg-muted/50"
                          data-testid={`row-invoice-${invoice.id}`}
                        >
                          <td className="p-4">
                            <span className="font-medium text-primary" data-testid={`text-invoice-number-${invoice.invoiceNumber}`}>
                              {invoice.invoiceNumber}
                            </span>
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="font-medium text-card-foreground" data-testid={`text-customer-name-${invoice.id}`}>
                                {invoice.customerName}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {invoice.customerEmail}
                              </p>
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground">
                            {new Date(invoice.createdAt || '').toLocaleDateString()}
                          </td>
                          <td className="p-4 text-muted-foreground">
                            <span className={invoice.status === 'overdue' ? 'text-red-600' : ''}>
                              {new Date(invoice.dueDate).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="p-4 font-medium text-card-foreground" data-testid={`text-invoice-amount-${invoice.id}`}>
                            ${invoice.total}
                          </td>
                          <td className="p-4">
                            <Badge 
                              variant={statusBadge.variant}
                              className={statusBadge.className}
                              data-testid={`badge-status-${invoice.id}`}
                            >
                              {invoice.status}
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                title="View"
                                data-testid={`button-view-invoice-${invoice.id}`}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadPDF(invoice)}
                                title="Download PDF"
                                data-testid={`button-download-invoice-${invoice.id}`}
                              >
                                <Download className="h-4 w-4 text-blue-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                title="Edit"
                                data-testid={`button-edit-invoice-${invoice.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(invoice)}
                                disabled={deleteMutation.isPending}
                                title="Delete"
                                data-testid={`button-delete-invoice-${invoice.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    
                    {(!filteredInvoices || filteredInvoices.length === 0) && !isLoading && (
                      <tr>
                        <td colSpan={7} className="text-center py-12">
                          <div className="text-muted-foreground mb-4">
                            {searchTerm || statusFilter !== "all" 
                              ? "No invoices found matching your criteria." 
                              : "No invoices found."}
                          </div>
                          <Button onClick={() => setIsModalOpen(true)} data-testid="button-create-first-invoice">
                            <Plus className="h-4 w-4 mr-2" />
                            Create Your First Invoice
                          </Button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <InvoiceModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </div>
    </div>
  );
}
