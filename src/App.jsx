import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { CropPricePrediction } from './pages/CropPricePrediction';
import { MarketIntelligence } from './pages/MarketIntelligence';
import { SupplyDemandAnalysis } from './pages/SupplyDemandAnalysis';
import { MarketRecommendation } from './pages/MarketRecommendation';
import { WhatIfSimulator } from './pages/WhatIfSimulator';
import { RedistributionPlanner } from './pages/RedistributionPlanner';
import { WeatherIntelligence } from './pages/WeatherIntelligence';
import { ProfitCalculator } from './pages/ProfitCalculator';
import { AIFarmerAssistant } from './pages/AIFarmerAssistant';
import { FarmerBuyerConnect } from './pages/FarmerBuyerConnect';
import { PriceAlerts } from './pages/PriceAlerts';
import { HistoricalAnalytics } from './pages/HistoricalAnalytics';
import { DataManagement } from './pages/DataManagement';
import { SettingsPage } from './pages/SettingsPage';
import { SignInPage } from './pages/SignInPage';
import { SmartGuideAssistant } from './components/SmartGuideAssistant';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<OverviewDashboard />} />
          <Route path="/predictions" element={<CropPricePrediction />} />
          <Route path="/markets" element={<MarketIntelligence />} />
          <Route path="/supply-demand" element={<SupplyDemandAnalysis />} />
          <Route path="/recommendation" element={<MarketRecommendation />} />
          <Route path="/simulator" element={<WhatIfSimulator />} />
          <Route path="/redistribution" element={<RedistributionPlanner />} />
          <Route path="/weather" element={<WeatherIntelligence />} />
          <Route path="/profit-calculator" element={<ProfitCalculator />} />
          <Route path="/assistant" element={<AIFarmerAssistant />} />
          <Route path="/connect" element={<FarmerBuyerConnect />} />
          <Route path="/alerts" element={<PriceAlerts />} />
          <Route path="/analytics" element={<HistoricalAnalytics />} />
          <Route path="/data-management" element={<DataManagement />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/login" element={<Navigate to="/signin" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <SmartGuideAssistant />
      </BrowserRouter>
    </AppProvider>
  );
}
