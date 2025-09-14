import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { StatsCard } from "@/components/ui/stats-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, Users, FileText, Package, ArrowUp, Clock, TriangleAlert } from "lucide-react";
import { Link } from "wouter";
import { type Invoice } from "@shared/schema";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: recentInvoices, isLoading: invoicesLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/dashboard/recent-invoices"],
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid':
        return 'default'; // green
      case 'pending':
        return 'secondary'; // orange
      case 'sent':
        return 'outline'; // blue
      case 'overdue':
        return 'destructive'; // red
      default:
        return 'secondary';
    }
  };

  if (statsLoading) {
    return (
      <div className="ml-64 min-h-screen">
        <Header title="Dashboard" description="Overview of your billing system" />
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-card p-6 rounded-lg border border-border animate-pulse">
                <div className="h-16 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ml-64 min-h-screen">
      <Header title="Dashboard" description="Overview of your billing system" />
      
      <div className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Sales"
            value={`$${(stats as any)?.totalSales || "0.00"}`}
            change="+12% from last month"
            changeType="positive"
            icon={<DollarSign className="h-6 w-6" />}
            iconBg="bg-green-100 text-green-600"
          />
          
          <StatsCard
            title="Active Customers"
            value={(stats as any)?.activeCustomers || 0}
            change="+5 new this week"
            changeType="positive"
            icon={<Users className="h-6 w-6" />}
            iconBg="bg-blue-100 text-blue-600"
          />
          
          <StatsCard
            title="Pending Invoices"
            value={(stats as any)?.pendingInvoices || 0}
            change="$8,450 pending"
            changeType="neutral"
            icon={<FileText className="h-6 w-6" />}
            iconBg="bg-orange-100 text-orange-600"
          />
          
          <StatsCard
            title="Low Stock Items"
            value={(stats as any)?.lowStockItems || 0}
            change="Reorder needed"
            changeType="negative"
            icon={<Package className="h-6 w-6" />}
            iconBg="bg-red-100 text-red-600"
          />
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Invoices */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Invoices</CardTitle>
                <Link href="/invoices">
                  <Button variant="ghost" size="sm" data-testid="link-view-all-invoices">
                    View All
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {invoicesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="p-3 bg-background rounded-md animate-pulse">
                      <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-muted rounded w-1/3"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {recentInvoices?.slice(0, 5).map((invoice) => (
                    <div 
                      key={invoice.id} 
                      className="flex items-center justify-between p-3 bg-background rounded-md"
                      data-testid={`invoice-recent-${invoice.id}`}
                    >
                      <div>
                        <p className="font-medium text-card-foreground" data-testid={`text-invoice-number-${invoice.invoiceNumber}`}>
                          {invoice.invoiceNumber}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {invoice.customerName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-card-foreground">
                          ${invoice.total}
                        </p>
                        <Badge variant={getStatusBadgeVariant(invoice.status)}>
                          {invoice.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {(!recentInvoices || recentInvoices.length === 0) && (
                    <div className="text-center py-8 text-muted-foreground">
                      No invoices found
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Products Placeholder */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Top Products</CardTitle>
                <Link href="/products">
                  <Button variant="ghost" size="sm" data-testid="link-view-all-products">
                    View All
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 text-primary rounded flex items-center justify-center text-sm">
                      1
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">Website Design</p>
                      <p className="text-sm text-muted-foreground">15 sales</p>
                    </div>
                  </div>
                  <p className="font-medium text-card-foreground">$7,500</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 text-primary rounded flex items-center justify-center text-sm">
                      2
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">Mobile App</p>
                      <p className="text-sm text-muted-foreground">12 sales</p>
                    </div>
                  </div>
                  <p className="font-medium text-card-foreground">$6,000</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 text-primary rounded flex items-center justify-center text-sm">
                      3
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">SEO Package</p>
                      <p className="text-sm text-muted-foreground">8 sales</p>
                    </div>
                  </div>
                  <p className="font-medium text-card-foreground">$3,200</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
