import React from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { groupByRegion, formatCurrency } from '../utils/dataParser';
import tunisiaGeoJSON from '../utils/tn.json';

// Governorate name mapping from codes to French names
const governorateNames = {
  "TN11": "Tunis", 
  "TN12": "Ariana", 
  "TN13": "Ben Arous", 
  "TN14": "Manubah", 
  "TN21": "Nabeul", 
  "TN22": "Zaghouan", 
  "TN23": "Bizerte", 
  "TN31": "Béja", 
  "TN32": "Jendouba", 
  "TN33": "Le Kef", 
  "TN34": "Siliana", 
  "TN41": "Kairouan", 
  "TN42": "Kassérine", 
  "TN43": "Sidi Bou Zid", 
  "TN51": "Sousse", 
  "TN52": "Monastir", 
  "TN53": "Mahdia", 
  "TN61": "Sfax", 
  "TN71": "Gafsa", 
  "TN72": "Tozeur", 
  "TN73": "Kebili", 
  "TN81": "Gabès", 
  "TN82": "Médenine", 
  "TN83": "Tataouine"
};

// Register the Tunisia map once with proper GeoJSON
echarts.registerMap('tunisia', tunisiaGeoJSON);

const RegionMap = ({ data, regions, darkMode }) => {
  const getOption = () => {
    if (!data || !Array.isArray(data)) {
      return { title: { text: 'Aucune Donnée Disponible' } };
    }
    const regionData = groupByRegion(data, regions);
    
    const maxRevenue = Math.max(...regionData.map(r => r.revenue));
    const minRevenue = Math.min(...regionData.map(r => r.revenue));
    
    return {
      title: {
        text: 'Carte de Performance Régionale',
        textStyle: {
          fontSize: 18,
          fontWeight: '600',
          color: darkMode ? '#ffffff' : '#1f2937'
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
          const region = regionData.find(r => r.region === params.name);
          
          if (!region) {
            return `<div style="font-weight: 600; color: #ef4444;">${params.name}</div><div style="color: #6b7280;">Aucune donnée disponible</div>`;
          }
          
          return `
            <div style="font-weight: 600; margin-bottom: 8px; font-size: 16px; color: #059669;">${region.region}</div>
            <div style="margin: 6px 0; font-size: 14px;">💰 Revenus: <span style="font-weight: 700; color: #0d9488;">${formatCurrency(region.revenue)}</span></div>
            <div style="margin: 6px 0; font-size: 14px;">📈 Profit: <span style="font-weight: 700; color: #059669;">${formatCurrency(region.profit)}</span></div>
            <div style="margin: 6px 0; font-size: 14px;">📊 Quantité: <span style="font-weight: 700; color: #0369a1;">${region.quantity.toLocaleString()} kg</span></div>
            <div style="margin: 6px 0; font-size: 14px;">📋 Marge: <span style="font-weight: 700; color: ${region.profitMargin > 20 ? '#059669' : region.profitMargin > 10 ? '#d97706' : '#dc2626'};">${region.profitMargin.toFixed(1)}%</span></div>
            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 13px; color: #6b7280;">
              🌡️ ${region.avg_temp_c || 'N/A'}°C • 🌧️ ${region.avg_rainfall_mm || 'N/A'}mm
            </div>
          `;
        }
      },
      geo: {
        map: 'tunisia',
        roam: true,
        itemStyle: {
          areaColor: darkMode ? '#374151' : '#f0f9ff',
          borderColor: darkMode ? '#6b7280' : '#94a3b8',
          borderWidth: 1.5
        },
        emphasis: {
          itemStyle: {
            areaColor: darkMode ? '#4b5563' : '#dbeafe'
          },
          label: {
            show: true,
            color: darkMode ? '#ffffff' : '#1e40af',
            fontWeight: 'bold'
          }
        },
        regions: regionData.map(r => ({
          name: r.region,
          itemStyle: {
            areaColor: getRegionColor(r.revenue, maxRevenue, minRevenue, darkMode),
            borderColor: darkMode ? '#4b5563' : '#6b7280',
            borderWidth: 1
          },
          emphasis: {
            itemStyle: {
              areaColor: getRegionColor(r.revenue, maxRevenue, minRevenue, darkMode),
              shadowBlur: 10,
              shadowColor: darkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)'
            }
          }
        }))
      },
      visualMap: {
        min: minRevenue,
        max: maxRevenue,
        text: ['Performance Élevée', 'Performance Faible'],
        realtime: true,
        calculable: true,
        inRange: {
          color: ['#1e40af', '#3b82f6', '#60a5fa', '#f59e0b', '#ea580c', '#dc2626']
        },
        textStyle: {
          color: darkMode ? '#ffffff' : '#374151',
          fontSize: 12
        },
        formatter: (value) => formatCurrency(value),
        bottom: 30,
        left: 20
      },
      series: []
    };
  };
  
  const getRegionColor = (revenue, maxRevenue, minRevenue, darkMode) => {
    const range = maxRevenue - minRevenue;
    const normalizedValue = range > 0 ? (revenue - minRevenue) / range : 0;
    
    // Use a blue to red gradient for better visibility and distinction
    if (darkMode) {
      if (normalizedValue >= 0.8) return '#dc2626'; // Highest - red
      if (normalizedValue >= 0.6) return '#ea580c'; // High - orange-red  
      if (normalizedValue >= 0.4) return '#f59e0b'; // Medium-high - amber
      if (normalizedValue >= 0.2) return '#3b82f6'; // Medium - blue
      return '#1e40af'; // Lowest - dark blue
    } else {
      if (normalizedValue >= 0.8) return '#dc2626'; // Highest - red
      if (normalizedValue >= 0.6) return '#ea580c'; // High - orange-red
      if (normalizedValue >= 0.4) return '#f59e0b'; // Medium-high - amber  
      if (normalizedValue >= 0.2) return '#3b82f6'; // Medium - blue
      return '#1e40af'; // Lowest - dark blue
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <ReactECharts 
        option={getOption()} 
        style={{ height: '500px' }}
        opts={{ renderer: 'svg' }}
      />
    </div>
  );
};

export default RegionMap;
