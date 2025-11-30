import React, { useEffect, useRef } from 'react';
import { formatCurrency, formatNumber } from '../utils/dataParser';
import { TbCurrencyDinar, TbChartLine, TbScale, TbReceipt } from 'react-icons/tb';

const OverviewCards = ({ kpis, loading }) => {
  const cards = [
    {
      label: 'Revenus Totaux',
      value: kpis.totalRevenue,
      format: 'currency',
      icon: TbCurrencyDinar,
      color: 'from-primary-600 to-primary-700',
      bgColor: 'bg-primary-50 dark:bg-primary-900/20'
    },
    {
      label: 'Profit Net',
      value: kpis.netProfit,
      format: 'currency',
      icon: TbChartLine,
      color: 'from-green-600 to-emerald-700',
      bgColor: 'bg-green-50 dark:bg-green-900/20'
    },
    {
      label: 'Quantité Totale Vendue',
      value: kpis.totalQuantity,
      format: 'number',
      unit: 'kg',
      icon: TbScale,
      color: 'from-accent-600 to-accent-700',
      bgColor: 'bg-accent-50 dark:bg-accent-900/20'
    },
    {
      label: 'Taxes Totales Payées',
      value: kpis.totalTaxes,
      format: 'currency',
      icon: TbReceipt,
      color: 'from-orange-600 to-orange-700',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <KPICard key={index} card={card} loading={loading} />
      ))}
    </div>
  );
};

const KPICard = ({ card, loading }) => {
  const valueRef = useRef(null);
  const Icon = card.icon;

  useEffect(() => {
    if (!loading && valueRef.current) {
      // Animate the number counting up
      const element = valueRef.current;
      const targetValue = card.value;
      const duration = 1500;
      const steps = 60;
      const increment = targetValue / steps;
      let current = 0;
      let step = 0;

      const timer = setInterval(() => {
        step++;
        current = Math.min(current + increment, targetValue);
        
        if (card.format === 'currency') {
          element.textContent = formatCurrency(current);
        } else {
          element.textContent = formatNumber(Math.round(current));
        }

        if (step >= steps) {
          clearInterval(timer);
          if (card.format === 'currency') {
            element.textContent = formatCurrency(targetValue);
          } else {
            element.textContent = formatNumber(targetValue);
          }
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [card.value, card.format, loading]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 hover:scale-105">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg ${card.bgColor}`}>
          <Icon className="w-6 h-6 text-primary-700 dark:text-primary-400" />
        </div>
        <div className={`text-xs font-semibold px-3 py-1 rounded-full bg-gradient-to-r ${card.color} text-white`}>
          Données 2024
        </div>
      </div>
      
      <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
        {card.label}
      </h3>
      
      <div className="flex items-baseline gap-2">
        <p 
          ref={valueRef}
          className="text-3xl font-bold text-gray-900 dark:text-white font-display"
        >
          {loading ? '...' : card.format === 'currency' ? formatCurrency(card.value) : formatNumber(card.value)}
        </p>
        {card.unit && (
          <span className="text-lg font-medium text-gray-500 dark:text-gray-400">
            {card.unit}
          </span>
        )}
      </div>
    </div>
  );
};

export default OverviewCards;
