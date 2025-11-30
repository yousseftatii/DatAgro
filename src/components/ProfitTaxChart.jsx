import React from 'react';
import ReactECharts from 'echarts-for-react';
import { formatCurrency, groupByCategory } from '../utils/dataParser';

const CostStructureChart = ({ data, darkMode }) => {
  const getCostBreakdownOption = () => {
    if (!data || !Array.isArray(data)) {
      return { 
        title: { 
          text: 'Aucune Donnée Disponible',
          left: 'center',
          top: 'center',
          textStyle: {
            color: darkMode ? '#e5e7eb' : '#374151'
          }
        } 
      };
    }

    // Calculate total costs, revenue, and profit
    const totalCosts = data.reduce((sum, item) => sum + (parseFloat(item.cost_tnd) || 0), 0);
    const totalRevenue = data.reduce((sum, item) => sum + (parseFloat(item.total_revenue_tnd) || 0), 0);
    const totalTaxes = data.reduce((sum, item) => sum + (parseFloat(item.tax_amount_tnd) || 0), 0);
    const totalProfit = data.reduce((sum, item) => sum + (parseFloat(item.profit_tnd) || 0), 0);
    const netProfit = totalProfit - totalTaxes;

    const costBreakdown = [
      {
        name: 'Coûts de Production',
        value: totalCosts,
        itemStyle: { color: '#ef4444' }
      },
      {
        name: 'Taxes (TVA)',
        value: totalTaxes,
        itemStyle: { color: '#f97316' }
      },
      {
        name: 'Profit Net',
        value: netProfit,
        itemStyle: { color: '#10b981' }
      }
    ];

    return {
      title: {
        text: 'Structure des Coûts',
        textStyle: {
          fontSize: 16,
          fontWeight: '600',
          color: darkMode ? '#e5e7eb' : '#374151'
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: darkMode ? 'rgba(55, 65, 81, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: darkMode ? '#4b5563' : '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: darkMode ? '#e5e7eb' : '#374151' },
        formatter: (params) => {
          const percentage = ((params.value / totalRevenue) * 100).toFixed(1);
          return `
            <div style="font-weight: 600; margin-bottom: 8px;">${params.name}</div>
            <div>Montant: <strong>${formatCurrency(params.value)}</strong></div>
            <div>Pourcentage: <strong>${percentage}%</strong></div>
          `;
        }
      },
      legend: {
        orient: 'horizontal',
        bottom: '5%',
        textStyle: {
          color: darkMode ? '#d1d5db' : '#374151'
        }
      },
      series: [
        {
          name: 'Structure des Coûts',
          type: 'pie',
          radius: ['30%', '70%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: darkMode ? '#374151' : '#ffffff',
            borderWidth: 2
          },
          label: {
            show: true,
            formatter: '{b}\n{d}%',
            color: darkMode ? '#e5e7eb' : '#374151'
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          },
          data: costBreakdown
        }
      ]
    };
  };

  const getProfitMarginOption = () => {
    if (!data || !Array.isArray(data)) {
      return { 
        title: { 
          text: 'Aucune Donnée Disponible',
          left: 'center',
          top: 'center',
          textStyle: {
            color: darkMode ? '#e5e7eb' : '#374151'
          }
        } 
      };
    }

    // Group by category and calculate profit margins
    const categoryData = groupByCategory(data);
    const categories = Object.keys(categoryData).map(category => {
      const items = categoryData[category];
      const totalRevenue = items.reduce((sum, item) => sum + (parseFloat(item.total_revenue_tnd) || 0), 0);
      const totalCost = items.reduce((sum, item) => sum + (parseFloat(item.cost_tnd) || 0), 0);
      const profitMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue * 100) : 0;
      
      return {
        name: category,
        profitMargin: profitMargin.toFixed(1),
        revenue: totalRevenue,
        cost: totalCost
      };
    }).sort((a, b) => b.profitMargin - a.profitMargin);

    const categoryColors = {
      'Légumes': '#22c55e',
      'Fruits': '#f59e0b',
      'Céréales': '#8b5cf6'
    };

    return {
      title: {
        text: 'Marges par Catégorie',
        textStyle: {
          fontSize: 16,
          fontWeight: '600',
          color: darkMode ? '#e5e7eb' : '#374151'
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: darkMode ? 'rgba(55, 65, 81, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: darkMode ? '#4b5563' : '#e5e7eb',
        textStyle: { color: darkMode ? '#e5e7eb' : '#374151' },
        formatter: (params) => {
          const param = params[0];
          const cat = categories[param.dataIndex];
          return `
            <div style="font-weight: 600; margin-bottom: 8px;">${param.name}</div>
            <div>Marge: <strong>${param.value}%</strong></div>
            <div>Revenus: <strong>${formatCurrency(cat.revenue)}</strong></div>
            <div>Coûts: <strong>${formatCurrency(cat.cost)}</strong></div>
          `;
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: categories.map(c => c.name),
        axisLabel: {
          color: darkMode ? '#d1d5db' : '#6b7280'
        },
        axisLine: {
          lineStyle: {
            color: darkMode ? '#4b5563' : '#e5e7eb'
          }
        }
      },
      yAxis: {
        type: 'value',
        name: 'Marge de Profit (%)',
        nameTextStyle: {
          color: darkMode ? '#d1d5db' : '#6b7280'
        },
        axisLabel: {
          formatter: '{value}%',
          color: darkMode ? '#d1d5db' : '#6b7280'
        },
        axisLine: {
          lineStyle: {
            color: darkMode ? '#4b5563' : '#e5e7eb'
          }
        },
        splitLine: {
          lineStyle: {
            color: darkMode ? '#374151' : '#f3f4f6'
          }
        }
      },
      series: [
        {
          name: 'Marge de Profit',
          type: 'bar',
          data: categories.map((c, index) => ({
            value: c.profitMargin,
            itemStyle: {
              color: categoryColors[c.name] || '#6b7280'
            }
          })),
          itemStyle: {
            borderRadius: [4, 4, 0, 0]
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.3)'
            }
          }
        }
      ]
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div>
        <ReactECharts 
          option={getCostBreakdownOption()} 
          style={{ height: '350px' }}
          opts={{ renderer: 'svg' }}
        />
      </div>
      
      <div>
        <ReactECharts 
          option={getProfitMarginOption()} 
          style={{ height: '350px' }}
          opts={{ renderer: 'svg' }}
        />
      </div>
    </div>
  );
};

export default CostStructureChart;
