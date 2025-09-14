import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { ProductModal } from "@/components/modals/product-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Edit, Trash2, Plus } from "lucide-react";
import { type Product } from "@shared/schema";

export default function Products() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete product", variant: "destructive" });
    },
  });

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = (product: Product) => {
    if (window.confirm(`Are you sure you want to delete ${product.name}?`)) {
      deleteMutation.mutate(product.id);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(undefined);
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0) {
      return { label: "Out of Stock", variant: "destructive" as const, color: "bg-red-100 text-red-600" };
    } else if (quantity <= 10) {
      return { label: "Low Stock", variant: "secondary" as const, color: "bg-orange-100 text-orange-600" };
    } else {
      return { label: "In Stock", variant: "default" as const, color: "bg-green-100 text-green-600" };
    }
  };

  const filteredProducts = products?.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    
    // For now, we don't have categories in the schema, so we'll just filter by search
    return matchesSearch;
  });

  return (
    <div className="ml-64 min-h-screen">
      <Header title="Product Management" description="Manage your product catalog and inventory" />
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-card-foreground">Product Management</h2>
            <p className="text-muted-foreground">Manage your product catalog and inventory</p>
          </div>
          <Button 
            onClick={() => setIsModalOpen(true)}
            data-testid="button-add-product"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Product Inventory</CardTitle>
              <div className="flex items-center space-x-4">
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64"
                  data-testid="input-search-products"
                />
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="services">Services</SelectItem>
                    <SelectItem value="products">Products</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          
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
                      <th className="text-left p-4 font-medium text-muted-foreground">Product</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">SKU</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Price</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Stock</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts?.map((product) => {
                      const stockStatus = getStockStatus(product.quantity);
                      return (
                        <tr 
                          key={product.id} 
                          className="table-row border-b border-border hover:bg-muted/50"
                          data-testid={`row-product-${product.id}`}
                        >
                          <td className="p-4">
                            <div>
                              <p className="font-medium text-card-foreground" data-testid={`text-product-name-${product.id}`}>
                                {product.name}
                              </p>
                              {product.description && (
                                <p className="text-sm text-muted-foreground">
                                  {product.description}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-muted-foreground" data-testid={`text-product-sku-${product.id}`}>
                            {product.sku}
                          </td>
                          <td className="p-4 font-medium text-card-foreground" data-testid={`text-product-price-${product.id}`}>
                            ${product.price}
                          </td>
                          <td className="p-4">
                            {product.quantity > 999 ? (
                              <div>
                                <span className="text-green-600 font-medium">∞</span>
                                <span className="text-sm text-muted-foreground ml-1">(Service)</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2">
                                <span className={`font-medium ${
                                  product.quantity <= 10 ? "text-orange-600" : 
                                  product.quantity === 0 ? "text-red-600" : "text-green-600"
                                }`} data-testid={`text-product-quantity-${product.id}`}>
                                  {product.quantity}
                                </span>
                                {product.quantity <= 10 && product.quantity > 0 && (
                                  <Badge variant="secondary" className="bg-orange-100 text-orange-600">
                                    Low Stock
                                  </Badge>
                                )}
                                {product.quantity === 0 && (
                                  <Badge variant="destructive">
                                    Out of Stock
                                  </Badge>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="p-4">
                            <Badge variant="default" className="bg-green-100 text-green-600">
                              Active
                            </Badge>
                          </td>
                          <td className="p-4">
                            <div className="flex space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(product)}
                                data-testid={`button-edit-product-${product.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(product)}
                                disabled={deleteMutation.isPending}
                                data-testid={`button-delete-product-${product.id}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    
                    {(!filteredProducts || filteredProducts.length === 0) && !isLoading && (
                      <tr>
                        <td colSpan={6} className="text-center py-12">
                          <div className="text-muted-foreground mb-4">
                            {searchTerm ? "No products found matching your search." : "No products found."}
                          </div>
                          <Button onClick={() => setIsModalOpen(true)} data-testid="button-add-first-product">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Your First Product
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

        <ProductModal 
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          product={editingProduct}
        />
      </div>
    </div>
  );
}
