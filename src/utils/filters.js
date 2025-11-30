/**
 * Filter sales data by multiple criteria
 */
export const filterSalesData = (salesData, filters) => {
  let filtered = [...salesData];
  
  if (filters.product && filters.product !== 'all') {
    filtered = filtered.filter(s => s.product_id === filters.product);
  }
  
  if (filters.region && filters.region !== 'all') {
    filtered = filtered.filter(s => s.region === filters.region);
  }
  
  if (filters.category && filters.category !== 'all') {
    filtered = filtered.filter(s => s.category === filters.category);
  }
  
  if (filters.dateRange && filters.dateRange.start && filters.dateRange.end) {
    const start = new Date(filters.dateRange.start);
    const end = new Date(filters.dateRange.end);
    filtered = filtered.filter(s => {
      const saleDate = new Date(s.week_start_date);
      return saleDate >= start && saleDate <= end;
    });
  }
  
  return filtered;
};

/**
 * Filter expenses data by date range and region
 */
export const filterExpensesData = (expensesData, filters) => {
  let filtered = [...expensesData];
  
  if (filters.region && filters.region !== 'all') {
    filtered = filtered.filter(e => e.region === filters.region);
  }
  
  if (filters.dateRange && filters.dateRange.start && filters.dateRange.end) {
    const start = new Date(filters.dateRange.start);
    const end = new Date(filters.dateRange.end);
    filtered = filtered.filter(e => {
      const expenseDate = new Date(e.week_start_date);
      return expenseDate >= start && expenseDate <= end;
    });
  }
  
  return filtered;
};

/**
 * Get date range from sales data
 */
export const getDateRange = (salesData) => {
  if (!salesData || salesData.length === 0) {
    return { start: null, end: null };
  }
  
  const dates = salesData.map(s => new Date(s.week_start_date)).filter(d => !isNaN(d));
  
  return {
    start: new Date(Math.min(...dates)).toISOString().split('T')[0],
    end: new Date(Math.max(...dates)).toISOString().split('T')[0]
  };
};

/**
 * Get unique values from a specific field in the data
 */
export const getUniqueValues = (data, field) => {
  if (!data || data.length === 0) return [];
  return [...new Set(data.map(item => item[field]).filter(Boolean))].sort();
};

/**
 * Calculate KPIs from filtered data
 */
export const calculateKPIs = (salesData, expensesData, showTaxes = true, includeExpenses = true) => {
  const kpis = {
    totalRevenue: 0,
    totalProfit: 0,
    totalQuantity: 0,
    totalTaxes: 0,
    totalExpenses: 0,
    netProfit: 0
  };

  // Calculate from sales data
  if (salesData && salesData.length > 0) {
    kpis.totalRevenue = salesData.reduce((sum, sale) => sum + (parseFloat(sale.total_revenue_tnd) || 0), 0);
    kpis.totalProfit = salesData.reduce((sum, sale) => sum + (parseFloat(sale.profit_tnd) || 0), 0);
    kpis.totalQuantity = salesData.reduce((sum, sale) => sum + (parseFloat(sale.quantity_sold) || 0), 0);
    
    if (showTaxes) {
      kpis.totalTaxes = salesData.reduce((sum, sale) => {
        const revenue = parseFloat(sale.total_revenue_tnd) || 0;
        const taxRate = parseFloat(sale.tax_rate) || 0;
        return sum + (revenue * taxRate / 100);
      }, 0);
    }
  }

  // Calculate from expenses data
  if (includeExpenses && expensesData && expensesData.length > 0) {
    kpis.totalExpenses = expensesData.reduce((sum, expense) => {
      const marketing = parseFloat(expense.marketing_cost_tnd) || 0;
      const transport = parseFloat(expense.transport_cost_tnd) || 0;
      const maintenance = parseFloat(expense.maintenance_cost_tnd) || 0;
      return sum + marketing + transport + maintenance;
    }, 0);
  }

  // Calculate net profit
  kpis.netProfit = kpis.totalProfit - (showTaxes ? kpis.totalTaxes : 0) - (includeExpenses ? kpis.totalExpenses : 0);

  return kpis;
};
