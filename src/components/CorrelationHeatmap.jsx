import React from 'react';
import ReactECharts from 'echarts-for-react';
import { groupByRegion, calculateCorrelation } from '../utils/dataParser';

const CorrelationHeatmap = ({ data, darkMode }) => {
  const getOption = () => {
    if (!data || !Array.isArray(data)) {
      return { title: { text: 'No Data Available' } };
    }
    const regionData = groupByRegion(data, []);
    
    // Prepare data arrays for correlation
    const temperature = regionData.map(r => r.avg_temp_c || 0);
    const rainfall = regionData.map(r => r.avg_rainfall_mm || 0);
    const revenue = regionData.map(r => r.revenue || 0);
    const profit = regionData.map(r => r.profit || 0);
    const quantity = regionData.map(r => r.quantity || 0);
    
    const variables = ['Temperature', 'Rainfall', 'Revenue', 'Profit', 'Quantity'];
    const dataArrays = [temperature, rainfall, revenue, profit, quantity];
    
    // Calculate correlation matrix
    const correlationMatrix = [];
    
    for (let i = 0; i < variables.length; i++) {
      for (let j = 0; j < variables.length; j++) {
        const correlation = i === j ? 1 : calculateCorrelation(dataArrays[i], dataArrays[j]);
        correlationMatrix.push([j, i, correlation]);
      }
    }
    
    return {
      title: {
        text: 'Environmental & Sales Correlation Matrix',
        subtext: 'Discover seasonal dependencies',
        textStyle: {
          fontSize: 18,
          fontWeight: '600',
          color: '#1f2937'
        },
        left: 'center'
      },
      tooltip: {
        position: 'top',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#374151' },
        formatter: (params) => {
          const xVar = variables[params.data[0]];
          const yVar = variables[params.data[1]];
          const value = params.data[2];
          
          let interpretation = '';
          if (Math.abs(value) > 0.7) {
            interpretation = Math.abs(value) === 1 ? 'Perfect' : 'Strong';
          } else if (Math.abs(value) > 0.4) {
            interpretation = 'Moderate';
          } else {
            interpretation = 'Weak';
          }
          
          const direction = value > 0 ? 'Positive' : 'Negative';
          
          return `
            <div style="padding: 8px;">
              <div style="font-weight: 600; margin-bottom: 8px;">
                ${xVar} ↔ ${yVar}
              </div>
              <div style="margin: 4px 0;">
                Correlation: <span style="font-weight: 600; color: ${value > 0.5 ? '#2e7d32' : value < -0.5 ? '#d32f2f' : '#ff8f00'};">${value.toFixed(3)}</span>
              </div>
              <div style="margin: 4px 0; font-size: 12px; color: #6b7280;">
                ${interpretation} ${direction !== 'Negative' || value === 0 ? direction : direction} correlation
              </div>
            </div>
          `;
        }
      },
      grid: {
        left: '15%',
        right: '10%',
        bottom: '15%',
        top: '20%'
      },
      xAxis: {
        type: 'category',
        data: variables,
        splitArea: {
          show: true
        },
        axisLabel: {
          rotate: 45,
          fontWeight: '600',
          color: '#374151'
        }
      },
      yAxis: {
        type: 'category',
        data: variables,
        splitArea: {
          show: true
        },
        axisLabel: {
          fontWeight: '600',
          color: '#374151'
        }
      },
      visualMap: {
        min: -1,
        max: 1,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '5%',
        inRange: {
          color: ['#d32f2f', '#ff8f00', '#ffffff', '#81c784', '#2e7d32']
        },
        text: ['Strong +', 'Strong -'],
        textStyle: {
          color: '#374151',
          fontWeight: '600'
        }
      },
      series: [
        {
          name: 'Correlation',
          type: 'heatmap',
          data: correlationMatrix,
          label: {
            show: true,
            formatter: (params) => params.data[2].toFixed(2),
            fontWeight: '600',
            fontSize: 12
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
              borderWidth: 2,
              borderColor: '#fff'
            }
          }
        }
      ],
      animation: true,
      animationDuration: 1500,
      animationEasing: 'cubicOut'
    };
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="mb-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Values range from -1 (strong negative correlation) to +1 (strong positive correlation). 
          Explore how environmental factors like temperature and rainfall influence sales performance.
        </p>
      </div>
      <ReactECharts 
        option={getOption()} 
        style={{ height: '500px' }}
        opts={{ renderer: 'svg' }}
      />
    </div>
  );
};

export default CorrelationHeatmap;
