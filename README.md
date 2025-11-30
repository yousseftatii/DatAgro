# 🌾 Datagro — Agricultural Data Visualization Dashboard

A modern, interactive data visualization dashboard built with React and ECharts.js that explores agricultural product management insights from Tunisia.

![Datagro Dashboard](https://img.shields.io/badge/React-18.2-blue) ![ECharts](https://img.shields.io/badge/ECharts-5.5-red) ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4)

## ✨ Features

### 📊 8 Interactive Visualizations

1. **Overview KPI Cards** — Animated summary metrics with auto-counting numbers
2. **Sales Evolution Chart** — Multi-series line chart tracking weekly revenue and profit
3. **Regional Performance Map** — Interactive Tunisia map with sales data overlays
4. **Profit vs Tax Analysis** — Combo bar/line chart + pie chart for tax distribution
5. **Category Insights** — Stacked area chart + radar chart for category performance
6. **Product Comparison** — Scatter/bubble chart comparing products across metrics
7. **Expenses Breakdown** — Stacked bar chart with net profit overlay
8. **Correlation Heatmap** — Environmental dependencies explorer

### 🎨 Design Features

- **Green Nature Theme** — Eco-friendly color palette with primary greens
- **Dark Mode Support** — Toggle between light and dark themes
- **Smooth Animations** — ECharts transitions and CSS animations
- **Responsive Layout** — Mobile-friendly grid system
- **Interactive Tooltips** — Rich hover information on all charts
- **Dynamic Filters** — Filter by product, region, category, and date range

### 🔧 Technical Features

- **CSV Data Loading** — Automatic parsing of 5 related datasets
- **Data Enrichment** — Joins sales with product, region, and tax information
- **Real-time KPI Calculation** — Updates metrics based on active filters
- **State Management** — React hooks for efficient data flow
- **Modular Components** — Clean, reusable component architecture

## 📁 Project Structure

```
Viz/
├── data/
│   ├── products.csv          # Product metadata
│   ├── sales.csv             # Weekly sales data (26 weeks)
│   ├── regions.csv           # Regional weather data
│   ├── taxes.csv             # Tax rates and descriptions
│   └── expenses.csv          # Operational costs
│
├── src/
│   ├── components/
│   │   ├── OverviewCards.jsx
│   │   ├── SalesTrendChart.jsx
│   │   ├── RegionMap.jsx
│   │   ├── ProfitTaxChart.jsx
│   │   ├── CategoryInsights.jsx
│   │   ├── ProductComparison.jsx
│   │   ├── ExpensesChart.jsx
│   │   └── CorrelationHeatmap.jsx
│   │
│   ├── utils/
│   │   ├── dataParser.js     # CSV parsing and data processing
│   │   └── filters.js        # Data filtering utilities
│   │
│   ├── App.jsx               # Main application component
│   ├── main.jsx              # React entry point
│   └── index.css             # Global styles
│
├── package.json
├── vite.config.js
├── tailwind.config.js
└── index.html
```

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn installed
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The optimized build will be created in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## 📊 Data Sources

The dashboard works with 5 CSV datasets:

- **products.csv**: 12 agricultural products across 3 categories (Vegetables, Fruits, Grains)
- **sales.csv**: 2,810 sales records from April–September 2025 across 9 Tunisian regions
- **regions.csv**: Climate data (temperature, rainfall) for each region
- **taxes.csv**: Tax rate information (VAT at 7%)
- **expenses.csv**: Weekly operational costs (transport, marketing, miscellaneous)

## 🎯 Usage

### Filters

Use the filter panel to explore data:

- **Product**: Filter by specific product (e.g., Tomatoes, Olives)
- **Region**: Focus on a specific region (e.g., Tunis, Sfax)
- **Category**: Filter by Vegetables, Fruits, or Grains
- **Date Range**: Select custom time periods
- **Show Taxes**: Toggle tax calculations
- **Include Expenses**: Toggle expense deductions

### Interactions

- **Hover** over charts for detailed tooltips
- **Click** legend items to show/hide series
- **Zoom** on maps and scatter plots
- **Reset** filters to see all data

## 🛠️ Technologies

- **React 18.2** — UI framework
- **ECharts 5.5** — Data visualization library
- **Vite 5.1** — Build tool and dev server
- **TailwindCSS 3.4** — Utility-first CSS framework
- **PapaParse 5.4** — CSV parsing library
- **React Icons 5.0** — Icon library

## 🎨 Color Palette

```css
Primary Green: #2e7d32
Light Green:   #81c784, #a5d6a7, #c8e6c9
Accent Gold:   #ffc107, #ff8f00
Orange:        #ff6f00
```

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Built with 💚 for agricultural data intelligence.

---

**Datagro** — Visualizing agricultural insights from Tunisia 🌾
