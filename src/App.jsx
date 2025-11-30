import React, { useState, useEffect } from 'react';
import { loadAllData, enrichSalesData } from './utils/dataParser';
import { filterSalesData, filterExpensesData, getUniqueValues, getDateRange, calculateKPIs } from './utils/filters';

// Import components
import OverviewCards from './components/OverviewCards';
import SalesTrendChart from './components/SalesTrendChart';
import RegionMap from './components/RegionMap';
import CostStructureChart from './components/ProfitTaxChart';
import CategoryInsights from './components/CategoryInsights';
import ProductComparison from './components/ProductComparison';
import ExpensesChart from './components/ExpensesChart';
import SeasonalPerformanceChart from './components/SeasonalPerformanceChart';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(true);
  
  // Data states
  const [rawData, setRawData] = useState(null);
  const [enrichedSales, setEnrichedSales] = useState([]);
  const [filteredSales, setFilteredSales] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  
  // Filter states
  const [filters, setFilters] = useState({
    product: 'all',
    region: 'all',
    category: 'all',
    dateRange: { start: null, end: null },
    showTaxes: true,
    includeExpenses: true
  });
  
  // KPI state
  const [kpis, setKpis] = useState({
    totalRevenue: 0,
    totalProfit: 0,
    totalQuantity: 0,
    totalTaxes: 0,
    totalExpenses: 0,
    netProfit: 0
  });

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        console.log('🌾 Démarrage de Datagro...');
        const data = await loadAllData();
        
        if (!data || !data.products || !data.sales) {
          throw new Error('Structure de données invalide');
        }
        
        console.log('✅ Données chargées:', {
          products: data.products?.length,
          sales: data.sales?.length,
          regions: data.regions?.length,
          taxes: data.taxes?.length,
          expenses: data.expenses?.length
        });
        
        const enriched = enrichSalesData(data.sales, data.products, data.regions, data.taxes);
        console.log('✅ Ventes enrichies:', enriched.length);
        
        setRawData(data);
        setEnrichedSales(enriched);
        
        // Set initial date range
        const dateRange = getDateRange(enriched);
        setFilters(prev => ({
          ...prev,
          dateRange
        }));
        
        console.log('✅ Tableau de bord prêt!');
      } catch (err) {
        console.error('❌ Erreur de chargement des données:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Apply filters whenever filters or data change
  useEffect(() => {
    if (enrichedSales.length > 0) {
      const filtered = filterSalesData(enrichedSales, filters);
      setFilteredSales(filtered);
      
      if (rawData) {
        const filteredExp = filterExpensesData(rawData.expenses, filters);
        setFilteredExpenses(filteredExp);
        
        const calculatedKpis = calculateKPIs(
          filtered,
          filteredExp,
          filters.showTaxes,
          filters.includeExpenses
        );
        setKpis(calculatedKpis);
      }
    }
  }, [enrichedSales, filters, rawData]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleReset = () => {
    const dateRange = getDateRange(enrichedSales);
    setFilters({
      product: 'all',
      region: 'all',
      category: 'all',
      dateRange,
      showTaxes: true,
      includeExpenses: true
    });
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-accent-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600"></div>
          <p className="mt-4 text-xl font-semibold text-gray-700 dark:text-gray-300">
            🌾 Chargement du Tableau de Bord Datagro...
          </p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Analyse des données agricoles...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md">
          <div className="text-6xl mb-4 text-center">⚠️</div>
          <h2 className="text-2xl font-bold text-red-600 mb-4 text-center">Échec du Chargement des Données</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <div className="bg-gray-100 p-4 rounded text-sm text-gray-600">
            <p className="font-semibold mb-2">Dépannage:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Vérifiez que les fichiers CSV sont dans <code>/public/data/</code></li>
              <li>Assurez-vous que le serveur de développement fonctionne</li>
              <li>Ouvrez la console du navigateur pour plus de détails</li>
            </ul>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full mt-4 bg-primary-600 text-white py-2 rounded hover:bg-primary-700 transition"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const products = rawData ? rawData.products : [];
  const regions = rawData ? getUniqueValues(enrichedSales, 'region') : [];
  const categories = rawData ? getUniqueValues(enrichedSales, 'category') : [];

  return (
    <div className={`min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300`}>
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🌾</div>
              <div>
                <h1 className="text-3xl font-bold font-display bg-gradient-to-r from-primary-700 to-primary-500 bg-clip-text text-transparent">
                  Datagro
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Plateforme d'Intelligence de Données Agricoles
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="px-4 py-2 bg-primary-100 dark:bg-gray-700 text-primary-700 dark:text-primary-300 rounded-lg hover:bg-primary-200 dark:hover:bg-gray-600 transition"
              >
                {showFilters ? '🔼 Masquer les Filtres' : '🔽 Afficher les Filtres'}
              </button>
              
              <button
                onClick={toggleDarkMode}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                title={darkMode ? 'Basculer vers le Mode Clair' : 'Basculer vers le Mode Sombre'}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Filters */}
        {showFilters && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">🎛️ Filtres</h2>
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                🔄 Réinitialiser
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Product Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Produit
                </label>
                <select
                  value={filters.product}
                  onChange={(e) => handleFilterChange('product', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">Tous les Produits</option>
                  {products.map(p => (
                    <option key={p.product_id} value={p.product_id}>{p.product_name}</option>
                  ))}
                </select>
              </div>

              {/* Region Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Région
                </label>
                <select
                  value={filters.region}
                  onChange={(e) => handleFilterChange('region', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">Toutes les Régions</option>
                  {regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Catégorie
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">Toutes les Catégories</option>
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Date Range Start */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date de Début
                </label>
                <input
                  type="date"
                  value={filters.dateRange.start || ''}
                  onChange={(e) => handleFilterChange('dateRange', { ...filters.dateRange, start: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Date Range End */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Date de Fin
                </label>
                <input
                  type="date"
                  value={filters.dateRange.end || ''}
                  onChange={(e) => handleFilterChange('dateRange', { ...filters.dateRange, end: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Toggle Options */}
            <div className="flex gap-6 mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.showTaxes}
                  onChange={(e) => handleFilterChange('showTaxes', e.target.checked)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Afficher les Taxes</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.includeExpenses}
                  onChange={(e) => handleFilterChange('includeExpenses', e.target.checked)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Inclure les Dépenses</span>
              </label>
            </div>
          </div>
        )}

        {/* Overview KPIs */}
        <section className="mb-8">
          <OverviewCards kpis={kpis} darkMode={darkMode} />
        </section>

        {/* Only render charts if we have enriched sales data */}
        {enrichedSales.length > 0 && (
          <>
            {/* Sales Trend */}
            <section className="mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  📈 Évolution des Ventes au Fil du Temps
                </h2>
                <SalesTrendChart data={filteredSales} darkMode={darkMode} />
              </div>
            </section>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Regional Performance */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  🗺️ Performance Régionale
                </h2>
                <RegionMap data={filteredSales} regions={rawData?.regions || []} darkMode={darkMode} />
              </div>

              {/* Cost Structure Analysis */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  💰 Analyse des Coûts et Rentabilité
                </h2>
                <CostStructureChart data={filteredSales} darkMode={darkMode} />
              </div>
            </div>

            {/* Category Insights */}
            <section className="mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  🌱 Insights par Catégorie
                </h2>
                <CategoryInsights data={filteredSales} darkMode={darkMode} />
              </div>
            </section>

            {/* Product Comparison */}
            <section className="mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  🔍 Comparaison des Produits
                </h2>
                <ProductComparison data={filteredSales} darkMode={darkMode} />
              </div>
            </section>

            {/* Expenses Breakdown */}
            {filters.includeExpenses && filteredExpenses.length > 0 && (
              <section className="mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                    💸 Répartition des Dépenses
                  </h2>
                  <ExpensesChart 
                    expenses={filteredExpenses} 
                    sales={filteredSales} 
                    darkMode={darkMode} 
                  />
                </div>
              </section>
            )}

            {/* Correlation Heatmap */}
            <section className="mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                  🔥 Explorateur de Corrélations
                </h2>
                <SeasonalPerformanceChart data={filteredSales} darkMode={darkMode} />
              </div>
            </section>
          </>
        )}

        {/* Show message when no data */}
        {enrichedSales.length === 0 && !loading && (
          <section className="mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 text-center">
              <div className="text-6xl mb-4">📊</div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Aucune Donnée Disponible</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Veuillez vérifier que les fichiers CSV sont correctement chargés et que les filtres ne sont pas trop restrictifs.
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-6">
        <div className="container mx-auto px-4 text-center text-gray-600 dark:text-gray-400">
          <p className="text-sm">
            🌾 <strong>Datagro</strong> — Plateforme d'Intelligence de Données Agricoles
          </p>
          <p className="text-xs mt-2">
            Travail Elaboré par : Youssef Tati + Mohaned Barka  | M2 DS @ ENSIT
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;