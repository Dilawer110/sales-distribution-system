// Inventory Management Utilities for Return Processing
// Handles stock level adjustments when returns are processed

import { MockProduct } from './mockDataGenerator'

export interface InventoryAdjustment {
  productId: string
  adjustmentType: 'return' | 'sale' | 'manual'
  quantity: number
  reason: string
  orderId?: string
  timestamp: string
  processedBy: string
}

export interface StockLevel {
  productId: string
  currentStock: number
  reservedStock: number
  availableStock: number
  reorderLevel: number
  lastUpdated: string
}

export interface ReturnProcessingResult {
  success: boolean
  message: string
  inventoryAdjustment?: InventoryAdjustment
  updatedStockLevel?: StockLevel
  errors?: string[]
}

// Mock inventory data - in real implementation, this would come from database
const mockInventoryData = new Map<string, StockLevel>()

// Initialize mock inventory data
export const initializeMockInventory = (products: MockProduct[]) => {
  products.forEach(product => {
    if (!mockInventoryData.has(product.id)) {
      mockInventoryData.set(product.id, {
        productId: product.id,
        currentStock: product.stock_quantity,
        reservedStock: Math.floor(product.stock_quantity * 0.1), // 10% reserved
        availableStock: Math.floor(product.stock_quantity * 0.9),
        reorderLevel: product.reorder_level,
        lastUpdated: new Date().toISOString()
      })
    }
  })
}

// Get current stock level for a product
export const getStockLevel = (productId: string): StockLevel | null => {
  return mockInventoryData.get(productId) || null
}

// Process return and update inventory
export const processReturn = async (
  productId: string,
  returnQuantity: number,
  orderId: string,
  processedBy: string,
  reason: string = 'Daily return processing'
): Promise<ReturnProcessingResult> => {
  try {
    // Validate inputs
    if (returnQuantity <= 0) {
      return {
        success: false,
        message: 'Return quantity must be greater than zero',
        errors: ['Invalid return quantity']
      }
    }

    // Get current stock level
    const currentStock = mockInventoryData.get(productId)
    if (!currentStock) {
      return {
        success: false,
        message: 'Product not found in inventory',
        errors: ['Product not found']
      }
    }

    // Create inventory adjustment record
    const adjustment: InventoryAdjustment = {
      productId,
      adjustmentType: 'return',
      quantity: returnQuantity,
      reason,
      orderId,
      timestamp: new Date().toISOString(),
      processedBy
    }

    // Update stock levels
    const updatedStock: StockLevel = {
      ...currentStock,
      currentStock: currentStock.currentStock + returnQuantity,
      availableStock: currentStock.availableStock + returnQuantity,
      lastUpdated: new Date().toISOString()
    }

    // Save updated stock level
    mockInventoryData.set(productId, updatedStock)

    // Log the adjustment (in real implementation, save to database)
    console.log('Inventory adjustment processed:', {
      adjustment,
      previousStock: currentStock.currentStock,
      newStock: updatedStock.currentStock,
      timestamp: new Date().toISOString()
    })

    return {
      success: true,
      message: `Successfully processed return of ${returnQuantity} units. Stock updated from ${currentStock.currentStock} to ${updatedStock.currentStock}.`,
      inventoryAdjustment: adjustment,
      updatedStockLevel: updatedStock
    }

  } catch (error) {
    console.error('Error processing return:', error)
    return {
      success: false,
      message: 'Error processing return. Please try again.',
      errors: [error instanceof Error ? error.message : 'Unknown error']
    }
  }
}

// Process sale and update inventory (reduce stock)
export const processSale = async (
  productId: string,
  saleQuantity: number,
  orderId: string,
  processedBy: string,
  reason: string = 'Sale transaction'
): Promise<ReturnProcessingResult> => {
  try {
    // Validate inputs
    if (saleQuantity <= 0) {
      return {
        success: false,
        message: 'Sale quantity must be greater than zero',
        errors: ['Invalid sale quantity']
      }
    }

    // Get current stock level
    const currentStock = mockInventoryData.get(productId)
    if (!currentStock) {
      return {
        success: false,
        message: 'Product not found in inventory',
        errors: ['Product not found']
      }
    }

    // Check if sufficient stock available
    if (currentStock.availableStock < saleQuantity) {
      return {
        success: false,
        message: `Insufficient stock. Available: ${currentStock.availableStock}, Required: ${saleQuantity}`,
        errors: ['Insufficient stock']
      }
    }

    // Create inventory adjustment record
    const adjustment: InventoryAdjustment = {
      productId,
      adjustmentType: 'sale',
      quantity: -saleQuantity, // Negative for stock reduction
      reason,
      orderId,
      timestamp: new Date().toISOString(),
      processedBy
    }

    // Update stock levels
    const updatedStock: StockLevel = {
      ...currentStock,
      currentStock: currentStock.currentStock - saleQuantity,
      availableStock: currentStock.availableStock - saleQuantity,
      lastUpdated: new Date().toISOString()
    }

    // Save updated stock level
    mockInventoryData.set(productId, updatedStock)

    // Log the adjustment
    console.log('Inventory adjustment processed:', {
      adjustment,
      previousStock: currentStock.currentStock,
      newStock: updatedStock.currentStock,
      timestamp: new Date().toISOString()
    })

    return {
      success: true,
      message: `Successfully processed sale of ${saleQuantity} units. Stock updated from ${currentStock.currentStock} to ${updatedStock.currentStock}.`,
      inventoryAdjustment: adjustment,
      updatedStockLevel: updatedStock
    }

  } catch (error) {
    console.error('Error processing sale:', error)
    return {
      success: false,
      message: 'Error processing sale. Please try again.',
      errors: [error instanceof Error ? error.message : 'Unknown error']
    }
  }
}

// Get all stock levels
export const getAllStockLevels = (): StockLevel[] => {
  return Array.from(mockInventoryData.values())
}

// Check if product needs reordering
export const needsReordering = (productId: string): boolean => {
  const stock = mockInventoryData.get(productId)
  if (!stock) return false
  return stock.currentStock <= stock.reorderLevel
}

// Get products that need reordering
export const getProductsNeedingReorder = (): StockLevel[] => {
  return Array.from(mockInventoryData.values()).filter(stock => 
    stock.currentStock <= stock.reorderLevel
  )
}

// Manual stock adjustment
export const adjustStock = async (
  productId: string,
  adjustmentQuantity: number,
  reason: string,
  processedBy: string
): Promise<ReturnProcessingResult> => {
  try {
    // Get current stock level
    const currentStock = mockInventoryData.get(productId)
    if (!currentStock) {
      return {
        success: false,
        message: 'Product not found in inventory',
        errors: ['Product not found']
      }
    }

    // Check if adjustment would result in negative stock
    const newStockLevel = currentStock.currentStock + adjustmentQuantity
    if (newStockLevel < 0) {
      return {
        success: false,
        message: `Adjustment would result in negative stock. Current: ${currentStock.currentStock}, Adjustment: ${adjustmentQuantity}`,
        errors: ['Invalid adjustment - would result in negative stock']
      }
    }

    // Create inventory adjustment record
    const adjustment: InventoryAdjustment = {
      productId,
      adjustmentType: 'manual',
      quantity: adjustmentQuantity,
      reason,
      timestamp: new Date().toISOString(),
      processedBy
    }

    // Update stock levels
    const updatedStock: StockLevel = {
      ...currentStock,
      currentStock: newStockLevel,
      availableStock: Math.max(0, currentStock.availableStock + adjustmentQuantity),
      lastUpdated: new Date().toISOString()
    }

    // Save updated stock level
    mockInventoryData.set(productId, updatedStock)

    // Log the adjustment
    console.log('Manual inventory adjustment processed:', {
      adjustment,
      previousStock: currentStock.currentStock,
      newStock: updatedStock.currentStock,
      timestamp: new Date().toISOString()
    })

    return {
      success: true,
      message: `Successfully adjusted stock by ${adjustmentQuantity} units. Stock updated from ${currentStock.currentStock} to ${updatedStock.currentStock}.`,
      inventoryAdjustment: adjustment,
      updatedStockLevel: updatedStock
    }

  } catch (error) {
    console.error('Error adjusting stock:', error)
    return {
      success: false,
      message: 'Error adjusting stock. Please try again.',
      errors: [error instanceof Error ? error.message : 'Unknown error']
    }
  }
}

export default {
  initializeMockInventory,
  getStockLevel,
  processReturn,
  processSale,
  getAllStockLevels,
  needsReordering,
  getProductsNeedingReorder,
  adjustStock
}