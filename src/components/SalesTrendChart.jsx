import React, { useRef, useEffect } from 'react';
import * as echarts from 'echarts';
import { groupByWeek } from '../utils/dataParser';

const SalesTrendChart = ({ data, darkMode }) => {
  const chartRef = useRef(null);

  const getOption = () => {
    if (!data || !Array.isArray(data)) {
      return {
        title: {
          text: 'Aucune Donnée Disponible',
          left: 'center',
          top: 'center',
          textStyle: {
            color: darkMode ? '#ffffff' : '#666666'
          }
        }
      };
    }
    
    const weeklyData = groupByWeek(data);
    
    return {
      title: {
        text: 'Évolution des Ventes au Fil du Temps',
        left: 'center',
        textStyle: {
          color: darkMode ? '#ffffff' : '#2e7d32',
          fontSize: 18,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: { backgroundColor: '#2e7d32' }
        },
        formatter: function (params) {
          let tooltip = `<div style="font-weight: 600; margin-bottom: 8px; color: #059669;">📅 ${params[0].axisValue}</div>`;
          
          // Add seasonal context
          const week = params[0].axisValue;
          const month = new Date(week).getMonth() + 1;
          let season = '';
          if (month >= 3 && month <= 5) season = '🌱 Printemps';
          else if (month >= 6 && month <= 8) season = '☀️ Été';
          else if (month >= 9 && month <= 11) season = '🍂 Automne';
          else season = '❄️ Hiver';
          
          tooltip += `<div style="margin-bottom: 6px; color: #6b7280; font-style: italic;">${season}</div>`;
          
          params.forEach(param => {
            const value = param.seriesName.includes('Quantité') 
              ? `${param.value.toLocaleString()} kg`
              : `${param.value.toLocaleString()} TND`;
            const icon = param.seriesName.includes('Revenus') ? '💰' : 
                        param.seriesName.includes('Profit') ? '📈' : '📦';
            tooltip += `<div style="margin: 4px 0;">${param.marker} ${icon} ${param.seriesName}: <span style="font-weight: 700;">${value}</span></div>`;
          });
          return tooltip;
        }
      },
      legend: {
        data: ['Revenus', 'Profit', 'Quantité (kg)'],
        top: '10%',
        textStyle: {
          color: darkMode ? '#ffffff' : '#333333'
        }
      },
      grid: {
        left: '3%',
        right: '8%',
        bottom: '3%',
        top: '20%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: weeklyData.map(w => w.week),
        axisLabel: {
          color: darkMode ? '#cccccc' : '#666666',
          rotate: 45
        },
        axisLine: {
          lineStyle: { color: darkMode ? '#444444' : '#cccccc' }
        }
      },
      yAxis: [
        {
          type: 'value',
          name: 'Montant (TND)',
          position: 'left',
          axisLabel: {
            color: darkMode ? '#cccccc' : '#666666',
            formatter: '{value}'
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
          name: 'Quantity (kg)',
          position: 'right',
          axisLabel: {
            color: darkMode ? '#cccccc' : '#666666',
            formatter: '{value}'
          },
          axisLine: {
            lineStyle: { color: darkMode ? '#444444' : '#cccccc' }
          }
        }
      ],
      series: [
        {
          name: 'Revenus',
          type: 'line',
          data: weeklyData.map(w => Math.round(w.revenue)),
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { width: 3, color: '#059669' },
          itemStyle: { color: '#059669' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(5, 150, 105, 0.3)' },
                { offset: 1, color: 'rgba(5, 150, 105, 0.05)' }
              ]
            }
          },
          markLine: {
            silent: true,
            lineStyle: {
              color: darkMode ? '#374151' : '#d1d5db',
              type: 'dashed',
              width: 1
            },
            label: {
              show: true,
              position: 'end',
              color: darkMode ? '#9ca3af' : '#6b7280',
              fontSize: 11
            },
            data: [
              { name: 'Saison des Récoltes', xAxis: '2024-09-02' },
              { name: 'Plantation Hiver', xAxis: '2024-12-02' }
            ]
          }
        },
        {
          name: 'Profit',
          type: 'line',
          data: weeklyData.map(w => Math.round(w.profit)),
          smooth: true,
          symbol: 'diamond',
          symbolSize: 6,
          lineStyle: { width: 3, color: '#0ea5e9' },
          itemStyle: { color: '#0ea5e9' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(14, 165, 233, 0.3)' },
                { offset: 1, color: 'rgba(14, 165, 233, 0.05)' }
              ]
            }
          }
        },
        {
          name: 'Quantité (kg)',
          type: 'bar',
          yAxisIndex: 1,
          data: weeklyData.map(w => Math.round(w.quantity)),
          itemStyle: { 
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(245, 158, 11, 0.8)' },
                { offset: 1, color: 'rgba(245, 158, 11, 0.4)' }
              ]
            },
            borderRadius: [2, 2, 0, 0]
          },
          barWidth: '60%'
        }
      ],
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut'
    };
  };

  useEffect(() => {
    if (!chartRef.current) return;

    const chart = echarts.init(chartRef.current);
    const option = getOption();
    
    chart.setOption(option);
    
    // Handle window resize
    const handleResize = () => {
      chart.resize();
    };
    
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.dispose();
    };
  }, [data, darkMode]);

  return (
    <div 
      ref={chartRef} 
      style={{ width: '100%', height: '400px' }}
      className="sales-trend-chart"
    />
  );
};

export default SalesTrendChart;