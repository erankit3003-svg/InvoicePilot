import { type User, type InsertUser, type Customer, type InsertCustomer, type Product, type InsertProduct, type Invoice, type InsertInvoice } from "@shared/schema";
import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;
  
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Invoices
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice | undefined>;
  deleteInvoice(id: string): Promise<boolean>;
  
  // Analytics
  getDashboardStats(): Promise<{
    totalSales: string;
    activeCustomers: number;
    pendingInvoices: number;
    lowStockItems: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private customers: Map<string, Customer> = new Map();
  private products: Map<string, Product> = new Map();
  private invoices: Map<string, Invoice> = new Map();
  
  constructor() {
    this.initializeDefaultData();
  }
  
  private initializeDefaultData() {
    // Create default admin user
    const adminUser: User = {
      id: "admin-1",
      username: "admin",
      password: "admin", // In production, this should be hashed
      email: "admin@billsys.com",
      role: "admin",
      createdAt: new Date(),
    };
    this.users.set(adminUser.id, adminUser);
    
    // Sample customers
    const sampleCustomers: Customer[] = [
      {
        id: "cust-1",
        name: "Acme Corporation",
        email: "contact@acme.com",
        contact: "+1 (555) 123-4567",
        address: "123 Business St, NY",
        gstNumber: "GST123456789",
        createdAt: new Date(),
      },
      {
        id: "cust-2",
        name: "Tech Solutions Ltd",
        email: "info@techsolutions.com",
        contact: "+1 (555) 987-6543",
        address: "456 Tech Ave, CA",
        gstNumber: "GST987654321",
        createdAt: new Date(),
      },
      {
        id: "cust-3",
        name: "Global Industries",
        email: "orders@globalind.com",
        contact: "+1 (555) 246-8135",
        address: "789 Industrial Blvd, TX",
        gstNumber: "GST456789123",
        createdAt: new Date(),
      }
    ];
    
    sampleCustomers.forEach(customer => {
      this.customers.set(customer.id, customer);
    });
    
    // Sample products
    const sampleProducts: Product[] = [
      {
        id: "prod-1",
        name: "Website Design",
        sku: "WEB-001",
        description: "Custom website development service",
        price: "500.00",
        quantity: 999, // Service, unlimited
        tax: "18.00",
        createdAt: new Date(),
      },
      {
        id: "prod-2",
        name: "Mobile App Development",
        sku: "APP-001",
        description: "iOS and Android app development",
        price: "2500.00",
        quantity: 999,
        tax: "18.00",
        createdAt: new Date(),
      },
      {
        id: "prod-3",
        name: "Premium Hosting",
        sku: "HOST-001",
        description: "Annual web hosting package",
        price: "120.00",
        quantity: 8, // Low stock
        tax: "18.00",
        createdAt: new Date(),
      },
      {
        id: "prod-4",
        name: "SSL Certificate",
        sku: "SSL-001",
        description: "Annual SSL security certificate",
        price: "89.00",
        quantity: 3, // Critical stock
        tax: "18.00",
        createdAt: new Date(),
      }
    ];
    
    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
    });
    
    // Sample invoices
    const sampleInvoices: Invoice[] = [
      {
        id: "inv-1",
        invoiceNumber: "INV-001",
        customerId: "cust-1",
        customerName: "Acme Corporation",
        customerEmail: "contact@acme.com",
        items: [
          {
            id: "item-1",
            productId: "prod-1",
            name: "Website Design",
            quantity: 2,
            price: "500.00",
            total: "1000.00"
          },
          {
            id: "item-2",
            productId: "prod-3",
            name: "Premium Hosting",
            quantity: 1,
            price: "120.00",
            total: "120.00"
          }
        ],
        subtotal: "1120.00",
        discount: "0.00",
        tax: "201.60",
        total: "1321.60",
        status: "paid",
        dueDate: new Date("2024-02-15"),
        createdAt: new Date("2024-01-15"),
      },
      {
        id: "inv-2",
        invoiceNumber: "INV-002",
        customerId: "cust-2",
        customerName: "Tech Solutions Ltd",
        customerEmail: "info@techsolutions.com",
        items: [
          {
            id: "item-3",
            productId: "prod-4",
            name: "SSL Certificate",
            quantity: 3,
            price: "89.00",
            total: "267.00"
          }
        ],
        subtotal: "267.00",
        discount: "0.00",
        tax: "48.06",
        total: "315.06",
        status: "pending",
        dueDate: new Date("2024-02-20"),
        createdAt: new Date("2024-01-20"),
      }
    ];
    
    sampleInvoices.forEach(invoice => {
      this.invoices.set(invoice.id, invoice);
    });
  }
  
  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }
  
  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      email: insertUser.email || null,
      role: insertUser.role || "admin",
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }
  
  // Customers
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }
  
  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }
  
  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = {
      ...insertCustomer,
      id,
      contact: insertCustomer.contact || null,
      address: insertCustomer.address || null,
      gstNumber: insertCustomer.gstNumber || null,
      createdAt: new Date()
    };
    this.customers.set(id, customer);
    return customer;
  }
  
  async updateCustomer(id: string, updateData: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const customer = this.customers.get(id);
    if (!customer) return undefined;
    
    const updatedCustomer = { ...customer, ...updateData };
    this.customers.set(id, updatedCustomer);
    return updatedCustomer;
  }
  
  async deleteCustomer(id: string): Promise<boolean> {
    return this.customers.delete(id);
  }
  
  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }
  
  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }
  
  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...insertProduct,
      id,
      description: insertProduct.description || null,
      tax: insertProduct.tax || null,
      createdAt: new Date()
    };
    this.products.set(id, product);
    return product;
  }
  
  async updateProduct(id: string, updateData: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...updateData };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }
  
  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }
  
  // Invoices
  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).sort((a, b) => 
      new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }
  
  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }
  
  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoice: Invoice = {
      ...insertInvoice,
      id,
      status: insertInvoice.status || "draft",
      discount: insertInvoice.discount || "0",
      createdAt: new Date()
    };
    this.invoices.set(id, invoice);
    return invoice;
  }
  
  async updateInvoice(id: string, updateData: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const invoice = this.invoices.get(id);
    if (!invoice) return undefined;
    
    const updatedInvoice = { ...invoice, ...updateData };
    this.invoices.set(id, updatedInvoice);
    return updatedInvoice;
  }
  
  async deleteInvoice(id: string): Promise<boolean> {
    return this.invoices.delete(id);
  }
  
  // Analytics
  async getDashboardStats(): Promise<{
    totalSales: string;
    activeCustomers: number;
    pendingInvoices: number;
    lowStockItems: number;
  }> {
    const invoices = Array.from(this.invoices.values());
    const products = Array.from(this.products.values());
    const customers = Array.from(this.customers.values());
    
    const totalSales = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + parseFloat(inv.total), 0);
      
    const pendingInvoices = invoices.filter(inv => 
      inv.status === 'pending' || inv.status === 'sent'
    ).length;
    
    const lowStockItems = products.filter(prod => 
      prod.quantity <= 10 && prod.quantity > 0
    ).length;
    
    return {
      totalSales: totalSales.toFixed(2),
      activeCustomers: customers.length,
      pendingInvoices,
      lowStockItems
    };
  }
}

export const storage = new MemStorage();
