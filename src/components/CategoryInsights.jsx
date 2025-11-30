import React from 'react';
import ReactECharts from 'echarts-for-react';
import { groupByCategory, groupByCategoryAggregated, groupByWeek, formatCurrency } from '../utils/dataParser';

const CategoryInsights = ({ data, darkMode }) => {
  const getStackedAreaOption = () => {
    if (!data || !Array.isArray(data)) {
      return { title: { text: 'No Data Available' } };
    }
    const weeklyData = groupByWeek(data);
    const categoryWeekMap = new Map();
    
    data.forEach(sale => {
      const category = sale.category || 'Unknown';
      const week = sale.week_start_date;
      
      if (!categoryWeekMap.has(category)) {
        categoryWeekMap.set(category, new Map());
      }
      
      const weekMap = categoryWeekMap.get(category);
      if (!weekMap.has(week)) {
        weekMap.set(week, 0);
      }
      
      weekMap.set(week, weekMap.get(week) + (sale.total_revenue_tnd || 0));
    });
    
    const categories = Array.from(categoryWeekMap.keys());
    
    return {
      title: {
        text: 'Évolution des Ventes par Catégorie',
        textStyle: {
          fontSize: 18,
          fontWeight: '600',
          color: darkMode ? '#e5e7eb' : '#1f2937'
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: darkMode ? 'rgba(55, 65, 81, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: darkMode ? '#4b5563' : '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: darkMode ? '#e5e7eb' : '#374151' },
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#6a7985'
          }
        },
        formatter: (params) => {
          let total = 0;
          let content = `<div style="font-weight: 600; margin-bottom: 8px;">${params[0].axisValue}</div>`;
          
          params.forEach(param => {
            total += param.value;
          });
          
          params.forEach(param => {
            const percentage = total > 0 ? ((param.value / total) * 100).toFixed(1) : 0;
            content += `
              <div style="display: flex; align-items: center; margin: 4px 0;">
                <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${param.color}; margin-right: 8px;"></span>
                <span>${param.seriesName}: </span>
                <span style="font-weight: 600; margin-left: 4px;">${formatCurrency(param.value)} (${percentage}%)</span>
              </div>
            `;
          });
          
          content += `<div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-weight: 600;">Total: ${formatCurrency(total)}</div>`;
          
          return content;
        }
      },
      legend: {
        data: categories,
        bottom: 10,
        textStyle: {
          color: darkMode ? '#d1d5db' : '#374151'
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
        boundaryGap: false,
        data: weeklyData.map(w => w.week),
        axisLabel: {
          rotate: 45,
          formatter: (value) => {
            const date = new Date(value);
            return `${date.getMonth() + 1}/${date.getDate()}`;
          }
        }
      },
      yAxis: {
        type: 'value',
        name: 'Revenue (TND)',
        axisLabel: {
          formatter: (value) => `${(value / 1000).toFixed(0)}K`
        }
      },
      series: categories.map((category, index) => {
        const weekMap = categoryWeekMap.get(category);
        const colors = {
          'Légumes': '#2e7d32',
          'Fruits': '#ff8f00', 
          'Céréales': '#ffc107',
          'Unknown': '#9e9e9e',
          'Autres': '#9e9e9e'
        };
        
        return {
          name: category,
          type: 'line',
          stack: 'Total',
          smooth: true,
          lineStyle: { width: 0 },
          showSymbol: false,
          areaStyle: {
            opacity: 0.8
          },
          emphasis: {
            focus: 'series'
          },
          data: weeklyData.map(w => Math.round(weekMap.get(w.week) || 0)),
          itemStyle: {
            color: colors[category] || colors['Unknown']
          }
        };
      }),
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut'
    };
  };

  const getRadarOption = () => {
    if (!data || !Array.isArray(data)) {
      return {
        title: {
          text: 'No Data Available',
          left: 'center',
          top: 'center'
        }
      };
    }
    const categoryData = groupByCategoryAggregated(data);
    
    if (!categoryData || categoryData.length === 0) {
      return {
        title: {
          text: 'Aucune Donnée de Catégorie Disponible',
          left: 'center',
          top: 'center',
          textStyle: {
            color: darkMode ? '#e5e7eb' : '#374151'
          }
        }
      };
    }
    
    const indicators = [
      { name: 'Revenus', max: Math.max(...categoryData.map(c => c.revenue)) },
      { name: 'Profits', max: Math.max(...categoryData.map(c => c.profit)) },
      { name: 'Quantité', max: Math.max(...categoryData.map(c => c.quantity)) },
      { name: 'Marge %', max: 100 },
      { name: 'Prix Moy.', max: Math.max(...categoryData.map(c => c.avgPrice)) }
    ];
    
    const seriesData = categoryData.map(cat => {
      const colors = {
        'Légumes': '#2e7d32',
        'Fruits': '#ff8f00',
        'Céréales': '#ffc107',
        'Unknown': '#9e9e9e',
        'Autres': '#9e9e9e'
      };
      
      return {
        value: [
          cat.revenue,
          cat.profit,
          cat.quantity,
          cat.profitMargin,
          cat.avgPrice
        ],
        name: cat.category,
        itemStyle: {
          color: colors[cat.category] || colors['Unknown']
        },
        areaStyle: {
          opacity: 0.3
        }
      };
    });
    
    return {
      title: {
        text: 'Performance par Catégorie (Radar)',
        textStyle: {
          fontSize: 18,
          fontWeight: '600',
          color: darkMode ? '#e5e7eb' : '#1f2937'
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'item',
        backgroundColor: darkMode ? 'rgba(55, 65, 81, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        borderColor: darkMode ? '#4b5563' : '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: darkMode ? '#e5e7eb' : '#374151' }
      },
      legend: {
        data: categoryData.map(c => c.category),
        bottom: 10,
        textStyle: {
          color: darkMode ? '#d1d5db' : '#374151'
        }
      },
      radar: {
        indicator: indicators,
        shape: 'polygon',
        splitNumber: 5,
        axisName: {
          color: darkMode ? '#d1d5db' : '#374151',
          fontWeight: '600'
        },
        splitLine: {
          lineStyle: {
            color: darkMode ? '#374151' : '#e5e7eb'
          }
        },
        splitArea: {
          show: true,
          areaStyle: {
            color: darkMode 
              ? ['rgba(55, 65, 81, 0.1)', 'rgba(75, 85, 99, 0.2)']
              : ['rgba(46, 125, 50, 0.05)', 'rgba(46, 125, 50, 0.1)']
          }
        },
        axisLine: {
          lineStyle: {
            color: darkMode ? '#6b7280' : '#d1d5db'
          }
        }
      },
      series: [
        {
          name: 'Category Metrics',
          type: 'radar',
          data: seriesData,
          emphasis: {
            lineStyle: {
              width: 4
            }
          }
        }
      ],
      animation: true,
      animationDuration: 1500,
      animationEasing: 'elasticOut'
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <ReactECharts 
          option={getStackedAreaOption()} 
          style={{ height: '400px' }}
          opts={{ renderer: 'svg' }}
        />
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <ReactECharts 
          option={getRadarOption()} 
          style={{ height: '400px' }}
          opts={{ renderer: 'svg' }}
        />
      </div>
    </div>
  );
};

export default CategoryInsights;
