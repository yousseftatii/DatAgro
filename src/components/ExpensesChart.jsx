import React from 'react';
import ReactECharts from 'echarts-for-react';
import { formatCurrency } from '../utils/dataParser';

const ExpensesChart = ({ expenses, sales, darkMode }) => {
  const getOption = () => {
    if (!expenses || !Array.isArray(expenses)) {
      return { title: { text: 'No Expense Data Available' } };
    }
    // Group expenses by week
    const weekExpenseMap = new Map();
    expenses.forEach(exp => {
      const week = exp.week_start_date;
      if (!weekExpenseMap.has(week)) {
        weekExpenseMap.set(week, {
          transport: 0,
          marketing: 0,
          misc: 0,
          total: 0
        });
      }
      const data = weekExpenseMap.get(week);
      data.transport += exp.transport_tnd || 0;
      data.marketing += exp.marketing_tnd || 0;
      data.misc += exp.misc_tnd || 0;
      data.total += exp.total_expenses_tnd || 0;
    });
    
    // Group net profit by week
    const weekProfitMap = new Map();
    if (sales && Array.isArray(sales)) {
      sales.forEach(sale => {
        const week = sale.week_start_date;
        if (!weekProfitMap.has(week)) {
          weekProfitMap.set(week, 0);
        }
        weekProfitMap.set(week, weekProfitMap.get(week) + (sale.net_profit_tnd || 0));
      });
    }
    
    const weeks = Array.from(weekExpenseMap.keys()).sort();
    
    return {
      title: {
        text: 'Dépenses Agricoles vs Profit Net',
        subtext: 'Analyse des coûts opérationnels par semaine',
        textStyle: {
          fontSize: 16,
          fontWeight: '600',
          color: darkMode ? '#ffffff' : '#1f2937'
        },
        subtextStyle: {
          color: darkMode ? '#9ca3af' : '#6b7280',
          fontSize: 13
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#374151' },
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999'
          }
        },
        formatter: (params) => {
          let content = `<div style="font-weight: 600; margin-bottom: 8px; color: #059669;">📅 ${params[0].axisValue}</div>`;
          
          // Add seasonal context
          const week = params[0].axisValue;
          const month = new Date(week).getMonth() + 1;
          let season = '';
          if (month >= 3 && month <= 5) season = '🌱 Printemps';
          else if (month >= 6 && month <= 8) season = '☀️ Été';
          else if (month >= 9 && month <= 11) season = '🍂 Automne';
          else season = '❄️ Hiver';
          
          content += `<div style="margin-bottom: 6px; color: #6b7280; font-style: italic; font-size: 12px;">${season}</div>`;
          
          let totalExpenses = 0;
          params.forEach(param => {
            if (param.seriesType === 'bar') {
              totalExpenses += param.value;
              const icon = param.seriesName === 'Transport' ? '🚛' : 
                          param.seriesName === 'Marketing' ? '📢' : '🔧';
              content += `
                <div style="display: flex; align-items: center; margin: 4px 0;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background: ${param.color}; margin-right: 8px;"></span>
                  <span>${icon} ${param.seriesName}: </span>
                  <span style="font-weight: 600; margin-left: 4px;">${formatCurrency(param.value)}</span>
                </div>
              `;
            } else {
              content += `
                <div style="display: flex; align-items: center; margin: 4px 0; padding-top: 8px; border-top: 1px solid #e5e7eb;">
                  <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${param.color}; margin-right: 8px;"></span>
                  <span style="font-weight: 600;">💰 ${param.seriesName}: </span>
                  <span style="font-weight: 600; margin-left: 4px; color: ${param.value >= 0 ? '#059669' : '#dc2626'};">${formatCurrency(param.value)}</span>
                </div>
              `;
            }
          });
          
          // Add total expenses summary
          content += `
            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280;">
              💸 Total Dépenses: <span style="font-weight: 600;">${formatCurrency(totalExpenses)}</span>
            </div>
          `;
          
          return content;
        }
      },
      legend: {
        data: ['Transport', 'Marketing', 'Divers', 'Profit Net'],
        bottom: 10,
        type: 'scroll',
        textStyle: {
          color: darkMode ? '#ffffff' : '#333333'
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
        data: weeks,
        axisPointer: {
          type: 'shadow'
        },
        axisLabel: {
          rotate: 45,
          color: darkMode ? '#cccccc' : '#666666',
          formatter: (value) => {
            const date = new Date(value);
            return `${date.getMonth() + 1}/${date.getDate()}`;
          }
        },
        axisLine: {
          lineStyle: { color: darkMode ? '#444444' : '#cccccc' }
        }
      },
      yAxis: [
        {
          type: 'value',
          name: 'Montant (TND)',
          nameTextStyle: {
            color: darkMode ? '#cccccc' : '#666666'
          },
          axisLabel: {
            color: darkMode ? '#cccccc' : '#666666',
            formatter: (value) => `${(value / 1000).toFixed(0)}K`
          },
          axisLine: {
            lineStyle: { color: darkMode ? '#444444' : '#cccccc' }
          },
          splitLine: {
            lineStyle: { 
              color: darkMode ? '#333333' : '#e0e0e0',
              type: 'dashed'
            }
          }
        }
      ],
      series: [
        {
          name: 'Transport',
          type: 'bar',
          stack: 'expenses',
          data: weeks.map(w => Math.round(weekExpenseMap.get(w).transport)),
          itemStyle: {
            color: '#f59e0b',
            borderRadius: [0, 0, 0, 0]
          }
        },
        {
          name: 'Marketing',
          type: 'bar',
          stack: 'expenses',
          data: weeks.map(w => Math.round(weekExpenseMap.get(w).marketing)),
          itemStyle: {
            color: '#ef4444',
            borderRadius: [0, 0, 0, 0]
          }
        },
        {
          name: 'Divers',
          type: 'bar',
          stack: 'expenses',
          data: weeks.map(w => Math.round(weekExpenseMap.get(w).misc)),
          itemStyle: {
            color: '#8b5cf6',
            borderRadius: [3, 3, 0, 0]
          }
        },
        {
          name: 'Profit Net',
          type: 'line',
          data: weeks.map(w => {
            const profit = weekProfitMap.get(w) || 0;
            const expenses = weekExpenseMap.get(w).total || 0;
            return Math.round(profit - expenses);
          }),
          smooth: true,
          lineStyle: {
            width: 4,
            color: '#059669'
          },
          itemStyle: {
            color: '#059669',
            borderWidth: 2,
            borderColor: '#ffffff'
          },
          symbol: 'circle',
          symbolSize: 8,
          markLine: {
            silent: true,
            data: [{ 
              type: 'average', 
              name: 'Profit Moyen',
              label: {
                formatter: 'Profit Moyen: {c}',
                color: darkMode ? '#ffffff' : '#374151'
              }
            }],
            lineStyle: {
              color: '#059669',
              type: 'dashed',
              width: 2
            }
          },
          markArea: {
            silent: true,
            data: [[
              {
                name: 'Saison de Récolte',
                xAxis: '2024-09-02'
              },
              {
                xAxis: '2024-11-25'
              }
            ]],
            itemStyle: {
              color: 'rgba(5, 150, 105, 0.1)'
            },
            label: {
              show: true,
              position: 'top',
              formatter: '🌾 Saison de Récolte',
              color: darkMode ? '#10b981' : '#059669'
            }
          }
        }
      ],
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut'
    };
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <ReactECharts 
        option={getOption()} 
        style={{ height: '450px' }}
        opts={{ renderer: 'svg' }}
      />
    </div>
  );
};

export default ExpensesChart;
