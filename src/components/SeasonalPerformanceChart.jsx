import React from 'react';
import ReactECharts from 'echarts-for-react';
import { groupByWeek } from '../utils/dataParser';

const SeasonalPerformanceChart = ({ data, darkMode }) => {
  const getOption = () => {
    if (!data || !Array.isArray(data)) {
      return { 
        title: { 
          text: 'Aucune Donnée Disponible',
          textStyle: { color: darkMode ? '#ffffff' : '#666666' }
        } 
      };
    }
    
    const weeklyData = groupByWeek(data);
    
    // Group by months for seasonal analysis
    const monthlyData = {};
    weeklyData.forEach(week => {
      const month = new Date(week.week).getMonth();
      const monthName = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 
                        'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'][month];
      
      if (!monthlyData[monthName]) {
        monthlyData[monthName] = {
          revenue: 0,
          profit: 0,
          quantity: 0,
          count: 0
        };
      }
      
      monthlyData[monthName].revenue += week.revenue;
      monthlyData[monthName].profit += week.profit;
      monthlyData[monthName].quantity += week.quantity;
      monthlyData[monthName].count += 1;
    });
    
    const months = Object.keys(monthlyData);
    const revenues = months.map(m => (monthlyData[m].revenue / 1000).toFixed(1));
    const profits = months.map(m => (monthlyData[m].profit / 1000).toFixed(1));
    const quantities = months.map(m => (monthlyData[m].quantity / 1000).toFixed(1));
    
    return {
      title: {
        text: 'Performance Saisonnière 2024',
        subtext: 'Analyse Mensuelle des Revenus, Profits et Quantités',
        textStyle: {
          fontSize: 18,
          fontWeight: '600',
          color: darkMode ? '#ffffff' : '#2e7d32'
        },
        subtextStyle: {
          color: darkMode ? '#cccccc' : '#666666'
        },
        left: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#374151' },
        formatter: (params) => {
          const month = params[0].name;
          let tooltip = `<div style="font-weight: 600; margin-bottom: 8px; color: #059669;">📅 ${month} 2024</div>`;
          
          params.forEach(param => {
            const value = parseFloat(param.value);
            const unit = param.seriesName === 'Quantités' ? 'tonnes' : 'k TND';
            const color = param.color;
            tooltip += `<div style="margin: 4px 0;">
              <span style="color: ${color}; font-weight: 600;">${param.seriesName}:</span> 
              <span style="font-weight: 600;">${value} ${unit}</span>
            </div>`;
          });
          
          return tooltip;
        }
      },
      legend: {
        data: ['Revenus (k TND)', 'Profits (k TND)', 'Quantités (tonnes)'],
        top: '10%',
        textStyle: {
          color: darkMode ? '#ffffff' : '#333333'
        }
      },
      grid: {
        left: '3%',
        right: '8%',
        bottom: '10%',
        top: '25%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: months,
        axisLabel: {
          color: darkMode ? '#cccccc' : '#666666',
          fontWeight: '600'
        },
        axisLine: {
          lineStyle: { color: darkMode ? '#444444' : '#cccccc' }
        }
      },
      yAxis: [
        {
          type: 'value',
          name: 'Montants (k TND)',
          nameTextStyle: {
            color: darkMode ? '#cccccc' : '#666666'
          },
          axisLabel: {
            color: darkMode ? '#cccccc' : '#666666'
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
        },
        {
          type: 'value',
          name: 'Quantités (tonnes)',
          nameTextStyle: {
            color: darkMode ? '#cccccc' : '#666666'
          },
          axisLabel: {
            color: darkMode ? '#cccccc' : '#666666'
          },
          axisLine: {
            lineStyle: { color: darkMode ? '#444444' : '#cccccc' }
          }
        }
      ],
      series: [
        {
          name: 'Revenus (k TND)',
          type: 'bar',
          data: revenues,
          itemStyle: {
            color: '#059669',
            borderRadius: [4, 4, 0, 0]
          },
          emphasis: {
            itemStyle: {
              color: '#047857'
            }
          }
        },
        {
          name: 'Profits (k TND)',
          type: 'line',
          data: profits,
          lineStyle: {
            color: '#dc2626',
            width: 3
          },
          itemStyle: {
            color: '#dc2626',
            borderWidth: 2,
            borderColor: '#ffffff'
          },
          symbol: 'circle',
          symbolSize: 8
        },
        {
          name: 'Quantités (tonnes)',
          type: 'line',
          yAxisIndex: 1,
          data: quantities,
          lineStyle: {
            color: '#f59e0b',
            width: 3,
            type: 'dashed'
          },
          itemStyle: {
            color: '#f59e0b',
            borderWidth: 2,
            borderColor: '#ffffff'
          },
          symbol: 'diamond',
          symbolSize: 10
        }
      ],
      animation: true,
      animationDuration: 1500,
      animationEasing: 'cubicOut'
    };
  };

  return (
    <div className={`p-6 rounded-lg shadow-lg backdrop-blur-sm ${
      darkMode ? 'bg-gray-800/60 border border-gray-700' : 'bg-white/80 border border-gray-200'
    }`}>
      <ReactECharts 
        option={getOption()} 
        style={{ height: '400px', width: '100%' }}
        theme={darkMode ? 'dark' : 'light'}
      />
    </div>
  );
};

export default SeasonalPerformanceChart;