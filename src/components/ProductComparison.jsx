import React, { useRef, useEffect } from 'react';
import * as echarts from 'echarts';
import { groupByProduct } from '../utils/dataParser';

const ProductComparison = ({ data, darkMode }) => {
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
    
    const productData = groupByProduct(data);
    
    // Map products to categories based on name patterns
    const getProductCategory = (productName) => {
      if (!productName) return 'Autres';
      const name = productName.toLowerCase();
      if (name.includes('tomate') || name.includes('poivron') || name.includes('pomme') && name.includes('terre') ||
          name.includes('carotte') || name.includes('laitue') || name.includes('oignon') || name.includes('concombre') ||
          name.includes('salade') || name.includes('chou') || name.includes('aubergine') || name.includes('courgette') ||
          name.includes('légume')) {
        return 'Légumes';
      }
      if (name.includes('orange') || name.includes('agrume') || name.includes('fraise') || name.includes('pastèque') ||
          name.includes('pomme') && !name.includes('terre') || name.includes('banane') || name.includes('raisin') ||
          name.includes('pêche') || name.includes('citron') || name.includes('figue') || name.includes('grenade') ||
          name.includes('olive') || name.includes('fruit')) {
        return 'Fruits';
      }
      if (name.includes('blé') || name.includes('orge') || name.includes('avoine') || 
          name.includes('maïs') || name.includes('riz') || name.includes('sorgho') || 
          name.includes('céréale') || name.includes('grain')) {
        return 'Céréales';
      }
      return 'Autres';
    };
    
    // Color mapping by category
    const categoryColors = {
      'Légumes': '#059669',   // Green for vegetables
      'Fruits': '#dc2626',     // Red for fruits  
      'Céréales': '#f59e0b',  // Yellow for cereals
      'Fruits à Coque': '#7c3aed', // Purple for nuts
      'Autres': '#6b7280'      // Gray for others
    };
    
    // Group data by categories
    const categoryData = {};
    productData.forEach(product => {
      const category = getProductCategory(product.product || '');
      if (!categoryData[category]) {
        categoryData[category] = [];
      }
      categoryData[category].push([
        product.avgPrice || 0,
        product.profit || 0,
        product.quantity || 0,
        product.product || 'Inconnu',
        category
      ]);
    });
    
    // Create series for each category
    const series = Object.keys(categoryData).map(category => ({
      name: category,
      type: 'scatter',
      data: categoryData[category],
      symbolSize: function (data) {
        const quantity = data[2];
        const maxQuantity = Math.max(...productData.map(p => p.quantity || 0));
        return Math.max(8, Math.min(35, (quantity / maxQuantity) * 25 + 8));
      },
      itemStyle: {
        color: categoryColors[category] || '#6b7280',
        opacity: 0.8,
        borderColor: '#ffffff',
        borderWidth: 1
      },
      emphasis: {
        scale: true,
        scaleSize: 15,
        itemStyle: {
          borderWidth: 2,
          shadowBlur: 10,
          shadowColor: 'rgba(0,0,0,0.3)'
        }
      }
    }));

    return {
      title: {
        text: 'Analyse de Performance par Catégorie de Produits',
        subtext: 'Taille des bulles = Quantité Totale Vendue (Prix vs Profit)',
        left: 'center',
        textStyle: {
          color: darkMode ? '#ffffff' : '#2e7d32',
          fontSize: 16,
          fontWeight: 'bold'
        },
        subtextStyle: {
          color: darkMode ? '#cccccc' : '#666666'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: function (params) {
          const [price, profit, quantity, name, category] = params.data;
          const profitMargin = price > 0 ? ((profit / (quantity * price)) * 100).toFixed(1) : 0;
          return `
            <div style="font-weight: 700; margin-bottom: 8px; color: #059669; font-size: 15px;">🌱 ${name}</div>
            <div style="margin: 4px 0; color: #6b7280; font-style: italic;">🏷️ Catégorie: ${category}</div>
            <div style="margin: 4px 0;">💰 Prix Moyen: <span style="font-weight: 600;">${price.toLocaleString()} TND/kg</span></div>
            <div style="margin: 4px 0;">📈 Profit Total: <span style="font-weight: 600; color: #059669;">${profit.toLocaleString()} TND</span></div>
            <div style="margin: 4px 0;">📦 Quantité Totale: <span style="font-weight: 600;">${quantity.toLocaleString()} kg</span></div>
            <div style="margin: 4px 0;">📉 Marge: <span style="font-weight: 600; color: ${profitMargin > 15 ? '#059669' : profitMargin > 5 ? '#f59e0b' : '#dc2626'};">${profitMargin}%</span></div>
          `;
        }
      },
      legend: {
        data: Object.keys(categoryColors),
        bottom: 10,
        textStyle: {
          color: darkMode ? '#ffffff' : '#333333'
        },
        itemWidth: 14,
        itemHeight: 14
      },
      grid: {
        left: '3%',
        right: '7%',
        bottom: '15%',
        top: '18%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        name: 'Prix Moyen (TND/kg)',
        nameLocation: 'middle',
        nameTextStyle: {
          color: darkMode ? '#cccccc' : '#666666',
          padding: [20, 0, 0, 0]
        },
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
      yAxis: {
        type: 'value',
        name: 'Profit Total (TND)',
        nameLocation: 'middle',
        nameTextStyle: {
          color: darkMode ? '#cccccc' : '#666666',
          padding: [0, 0, 50, 0]
        },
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
      series: series,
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
      className="product-comparison-chart"
    />
  );
};

export default ProductComparison;