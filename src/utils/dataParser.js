import Papa from 'papaparse';

/**
 * Parse CSV file and return data as array of objects
 */
export const parseCSV = async (filePath) => {
  try {
    console.log(`🔄 Loading: ${filePath}`);
    const response = await fetch(filePath);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const csvText = await response.text();
    console.log(`✅ Fetched ${filePath}: ${csvText.length} bytes`);
    
    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          console.log(`✅ Parsed ${filePath}: ${results.data.length} rows`);
          resolve(results.data);
        },
        error: (error) => {
          console.error(`❌ Parse error for ${filePath}:`, error);
          reject(error);
        }
      });
    });
  } catch (error) {
    console.error(`❌ Error loading CSV from ${filePath}:`, error);
    throw error;
  }
};

/**
 * Load all datasets
 */
export const loadAllData = async () => {
  const [products, sales, regions, taxes, expenses] = await Promise.all([
    parseCSV('/data/products.csv'),
    parseCSV('/data/sales.csv'),
    parseCSV('/data/regions.csv'),
    parseCSV('/data/taxes.csv'),
    parseCSV('/data/expenses.csv')
  ]);

  return { products, sales, regions, taxes, expenses };
};

/**
 * Join sales data with product, region, and tax information
 */
export const enrichSalesData = (sales, products, regions, taxes) => {
  const productMap = new Map(products.map(p => [p.product_id, p]));
  const regionMap = new Map(regions.map(r => [r.region, r]));
  
  return sales.map(sale => ({
    ...sale,
    productInfo: productMap.get(sale.product_id) || {},
    regionInfo: regionMap.get(sale.region) || {},
    category: sale.category || productMap.get(sale.product_id)?.category || 'Unknown',
    product_name: sale.product_name || productMap.get(sale.product_id)?.product_name || `Produit ${sale.product_id}`
  }));
};

/**
 * Calculate KPI metrics
 */
export const calculateKPIs = (salesData, expensesData, includeTaxes = true, includeExpenses = true) => {
  const totalRevenue = salesData.reduce((sum, s) => sum + (s.total_revenue_tnd || 0), 0);
  const totalProfit = includeTaxes 
    ? salesData.reduce((sum, s) => sum + (s.net_profit_tnd || 0), 0)
    : salesData.reduce((sum, s) => sum + (s.profit_tnd || 0), 0);
  const totalQuantity = salesData.reduce((sum, s) => sum + (s.quantity_sold || 0), 0);
  const totalTaxes = salesData.reduce((sum, s) => sum + (s.tax_amount_tnd || 0), 0);
  const totalExpenses = expensesData.reduce((sum, e) => sum + (e.total_expenses_tnd || 0), 0);
  
  const netProfit = includeExpenses ? totalProfit - totalExpenses : totalProfit;
  
  return {
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    totalProfit: Math.round(totalProfit * 100) / 100,
    totalQuantity: Math.round(totalQuantity),
    totalTaxes: Math.round(totalTaxes * 100) / 100,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    netProfit: Math.round(netProfit * 100) / 100
  };
};

/**
 * Group data by week
 */
export const groupByWeek = (salesData) => {
  if (!salesData || !Array.isArray(salesData)) {
    return [];
  }
  
  const weekMap = new Map();
  
  salesData.forEach(sale => {
    const week = sale.week_start_date;
    if (!weekMap.has(week)) {
      weekMap.set(week, {
        week,
        revenue: 0,
        profit: 0,
        netProfit: 0,
        quantity: 0,
        taxes: 0
      });
    }
    
    const weekData = weekMap.get(week);
    weekData.revenue += sale.total_revenue_tnd || 0;
    weekData.profit += sale.profit_tnd || 0;
    weekData.netProfit += sale.net_profit_tnd || 0;
    weekData.quantity += sale.quantity_sold || 0;
    weekData.taxes += sale.tax_amount_tnd || 0;
  });
  
  return Array.from(weekMap.values()).sort((a, b) => 
    new Date(a.week) - new Date(b.week)
  );
};

/**
 * Group data by region
 */
export const groupByRegion = (salesData, regionsData) => {
  if (!salesData || !Array.isArray(salesData)) {
    return [];
  }
  
  const regionMap = new Map();
  
  salesData.forEach(sale => {
    const region = sale.region;
    if (!regionMap.has(region)) {
      regionMap.set(region, {
        region,
        revenue: 0,
        profit: 0,
        netProfit: 0,
        quantity: 0,
        taxes: 0
      });
    }
    
    const regionData = regionMap.get(region);
    regionData.revenue += sale.total_revenue_tnd || 0;
    regionData.profit += sale.profit_tnd || 0;
    regionData.netProfit += sale.net_profit_tnd || 0;
    regionData.quantity += sale.quantity_sold || 0;
    regionData.taxes += sale.tax_amount_tnd || 0;
  });
  
  // Enrich with region info if regionsData is provided
  let regionInfoMap = new Map();
  if (regionsData && Array.isArray(regionsData)) {
    regionInfoMap = new Map(regionsData.map(r => [r.region, r]));
  }
  
  return Array.from(regionMap.values()).map(r => ({
    ...r,
    ...regionInfoMap.get(r.region),
    profitMargin: r.revenue > 0 ? (r.profit / r.revenue * 100) : 0
  }));
};

/**
 * Group data by category
 */
export const groupByCategory = (salesData) => {
  if (!salesData || !Array.isArray(salesData)) {
    return {};
  }
  
  const categoryMap = {};
  
  salesData.forEach(sale => {
    const category = sale.category || 'Unknown';
    if (!categoryMap[category]) {
      categoryMap[category] = [];
    }
    categoryMap[category].push(sale);
  });
  
  return categoryMap;
};

/**
 * Group data by category with aggregated metrics
 */
export const groupByCategoryAggregated = (salesData) => {
  if (!salesData || !Array.isArray(salesData)) {
    return [];
  }
  
  const categoryMap = new Map();
  
  salesData.forEach(sale => {
    const category = sale.category || 'Unknown';
    if (!categoryMap.has(category)) {
      categoryMap.set(category, {
        category,
        revenue: 0,
        profit: 0,
        netProfit: 0,
        quantity: 0,
        taxes: 0,
        count: 0
      });
    }
    
    const catData = categoryMap.get(category);
    catData.revenue += sale.total_revenue_tnd || 0;
    catData.profit += sale.profit_tnd || 0;
    catData.netProfit += sale.net_profit_tnd || 0;
    catData.quantity += sale.quantity_sold || 0;
    catData.taxes += sale.tax_amount_tnd || 0;
    catData.count += 1;
  });
  
  return Array.from(categoryMap.values()).map(c => ({
    ...c,
    profitMargin: c.revenue > 0 ? (c.profit / c.revenue * 100) : 0,
    avgPrice: c.quantity > 0 ? (c.revenue / c.quantity) : 0
  }));
};

/**
 * Group data by product
 */
export const groupByProduct = (salesData) => {
  if (!salesData || !Array.isArray(salesData)) {
    return [];
  }
  
  const productMap = new Map();
  
  salesData.forEach(sale => {
    const productId = sale.product_id;
    if (!productMap.has(productId)) {
      productMap.set(productId, {
        product_id: productId,
        product: sale.product_name || sale.productInfo?.product_name || `Produit ${productId}`, // This field is used by ProductComparison
        product_name: sale.product_name || sale.productInfo?.product_name || `Produit ${productId}`,
        category: sale.category || sale.productInfo?.category || 'Unknown',
        revenue: 0,
        profit: 0,
        quantity: 0,
        sales_count: 0
      });
    }
    
    const prodData = productMap.get(productId);
    prodData.revenue += sale.total_revenue_tnd || 0;
    prodData.profit += sale.profit_tnd || 0;
    prodData.quantity += sale.quantity_sold || 0;
    prodData.sales_count += 1;
  });
  
  return Array.from(productMap.values()).map(p => ({
    ...p,
    avgPrice: p.quantity > 0 ? (p.revenue / p.quantity) : 0,
    profitMargin: p.revenue > 0 ? (p.profit / p.revenue * 100) : 0
  }));
};

/**
 * Calculate correlation between two arrays
 */
export const calculateCorrelation = (arr1, arr2) => {
  const n = arr1.length;
  if (n === 0 || n !== arr2.length) return 0;
  
  const sum1 = arr1.reduce((a, b) => a + b, 0);
  const sum2 = arr2.reduce((a, b) => a + b, 0);
  const sum1Sq = arr1.reduce((a, b) => a + b * b, 0);
  const sum2Sq = arr2.reduce((a, b) => a + b * b, 0);
  const pSum = arr1.reduce((a, b, i) => a + b * arr2[i], 0);
  
  const num = pSum - (sum1 * sum2 / n);
  const den = Math.sqrt((sum1Sq - sum1 * sum1 / n) * (sum2Sq - sum2 * sum2 / n));
  
  return den === 0 ? 0 : num / den;
};

/**
 * Format currency
 */
export const formatCurrency = (value) => {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

/**
 * Format number with commas
 */
export const formatNumber = (value) => {
  return new Intl.NumberFormat('fr-TN').format(value);
};

/**
 * Get category color
 */
export const getCategoryColor = (category) => {
  const colors = {
    'Vegetables': '#2e7d32',
    'Fruits': '#ff8f00',
    'Grains': '#ffc107',
    'Unknown': '#9e9e9e'
  };
  return colors[category] || colors['Unknown'];
};

/**
 * Get unique values from array
 */
export const getUniqueValues = (arr, key) => {
  return [...new Set(arr.map(item => item[key]))].filter(Boolean).sort();
};
