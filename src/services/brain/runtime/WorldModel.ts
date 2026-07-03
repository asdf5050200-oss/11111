/**
 * ModaGPT Brain Runtime v1 - World Model
 * Tracks external environment factors including luxury fashion trends, seasonal weather shifts,
 * competitor price indexes, and European macroeconomic conditions.
 */

import { dbEngine } from '../../../db/dbEngine';

export interface FashionTrendMetrics {
  trendId: string;
  keyword: string;
  searchVolumeIndex: number; // 0 to 100
  momentum: 'rising' | 'stable' | 'fading';
  growthRatePct: number;
}

export interface EconomicIndicators {
  inflationIndex: number;     // e.g. 1.8%
  exchangeRateEURtoUSD: number; // e.g. 1.09
  consumerSentimentScore: number; // 0 to 100
}

export interface SeasonalWeatherState {
  currentSeason: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  avgTemperatureCelsius: number;
  anomalyDetected: boolean; // e.g. "Heatwave" or "Late Freeze"
  seasonalShiftAlert: string | null;
}

export interface CompetitorBenchmarking {
  brandName: string;
  avgLinenShirtPrice: number;
  activeDiscounts: boolean;
  marketingFocus: string;
}

export interface WorldStateSnapshot {
  timestamp: string;
  countryCode: string;
  trends: FashionTrendMetrics[];
  economy: EconomicIndicators;
  weather: SeasonalWeatherState;
  competitors: CompetitorBenchmarking[];
}

class WorldModelClass {
  private static instance: WorldModelClass;

  private constructor() {
    this.bootstrapWorldData();
  }

  public static getInstance(): WorldModelClass {
    if (!WorldModelClass.instance) {
      WorldModelClass.instance = new WorldModelClass();
    }
    return WorldModelClass.instance;
  }

  /**
   * Generates a complete state snapshot of the active commercial environment.
   * Leveraged by the Executive Brain to adjust prices and suppliers dynamically.
   */
  public getCurrentWorldState(countryCode: string = 'FR', tenantId: string = 'tenant_default'): WorldStateSnapshot {
    const listTrends = dbEngine.trend_signals?.getAll() || [];
    const listCompetitors = dbEngine.competitors?.getAll() || [];
    const listWeather = dbEngine.weather_patterns?.getAll() || [];

    const formattedTrends: FashionTrendMetrics[] = listTrends.slice(0, 4).map((t: any) => ({
      trendId: t.id,
      keyword: t.keyword || 'Minimalist Linen',
      searchVolumeIndex: t.search_volume_index || 85,
      momentum: (t.momentum || 'rising') as 'rising' | 'stable' | 'fading',
      growthRatePct: 24
    }));

    const formattedCompetitors: CompetitorBenchmarking[] = listCompetitors.slice(0, 3).map((c: any) => ({
      brandName: c.name || 'Zara Premium',
      avgLinenShirtPrice: c.id === 'comp_1' ? 69.99 : c.id === 'comp_2' ? 59.99 : 49.99,
      activeDiscounts: true,
      marketingFocus: 'Organic Summer Chic'
    }));

    const weatherPattern = listWeather[0] || {};

    const weatherState: SeasonalWeatherState = {
      currentSeason: 'Summer',
      avgTemperatureCelsius: countryCode === 'FR' ? 28 : countryCode === 'DE' ? 24 : 31,
      anomalyDetected: countryCode === 'FR', // Simulate mild high-temp anomaly in France
      seasonalShiftAlert: countryCode === 'FR' ? 'High Temp Anomaly triggers accelerated linen apparel depletion.' : null
    };

    return {
      timestamp: new Date().toISOString(),
      countryCode,
      trends: formattedTrends.length > 0 ? formattedTrends : [
        { trendId: 'tr_1', keyword: '100% Linen Shirt', searchVolumeIndex: 94, momentum: 'rising', growthRatePct: 35 },
        { trendId: 'tr_2', keyword: 'Quiet Luxury Parisian', searchVolumeIndex: 88, momentum: 'rising', growthRatePct: 18 }
      ],
      economy: {
        inflationIndex: 1.9,
        exchangeRateEURtoUSD: 1.09,
        consumerSentimentScore: 82
      },
      weather: weatherState,
      competitors: formattedCompetitors.length > 0 ? formattedCompetitors : [
        { brandName: 'Maje', avgLinenShirtPrice: 129.00, activeDiscounts: false, marketingFocus: 'Quiet Luxury Essential' },
        { brandName: 'Sandro', avgLinenShirtPrice: 145.00, activeDiscounts: true, marketingFocus: 'Aesthetic Linen Suits' }
      ]
    };
  }

  /**
   * Analyzes if a specific product title and style align with current world trends.
   */
  public evaluateTrendAlignment(title: string, style: string, countryCode: string = 'FR'): { score: number; reason: string } {
    const state = this.getCurrentWorldState(countryCode);
    const textToAnalyze = `${title} ${style}`.toLowerCase();

    let matches = 0;
    state.trends.forEach(t => {
      const kw = t.keyword.toLowerCase();
      if (textToAnalyze.includes(kw) || kw.split(' ').some(word => textToAnalyze.includes(word))) {
        matches++;
      }
    });

    if (matches >= 2) {
      return { score: 95, reason: "Perfect alignment. Style matching trending Parisian and organic Linen keyword metrics." };
    } else if (matches === 1) {
      return { score: 78, reason: "Moderate alignment. Suggest adding high-value keywords to product metadata." };
    }
    return { score: 45, reason: "Weak alignment. Market demand for this clothing profile is seasonally dormant." };
  }

  private bootstrapWorldData(): void {
    // Sync default entries to dbEngine if blank
    if (dbEngine.trend_signals && dbEngine.trend_signals.getAll().length === 0) {
      dbEngine.trend_signals.create({
        source: 'Google Trends Europe',
        keyword: 'Organic Linen Dress',
        search_volume_index: 92,
        momentum: 'rising'
      });
      dbEngine.trend_signals.create({
        source: 'Vogue France Digital',
        keyword: 'Minimalist Monochromatic Luxury',
        search_volume_index: 87,
        momentum: 'rising'
      });
    }

    if (dbEngine.competitors && dbEngine.competitors.getAll().length === 0) {
      dbEngine.competitors.create({
        name: 'Maje Parisian',
        assignedStoreId: 'zara_fr'
      });
      dbEngine.competitors.create({
        name: 'Sandro Minimalist',
        assignedStoreId: 'sandro_it'
      });
    }

    if (dbEngine.weather_patterns && dbEngine.weather_patterns.getAll().length === 0) {
      dbEngine.weather_patterns.create({
        season_name: 'Summer',
        avg_temp: 27,
        typical_precipitation: 12
      });
    }
  }
}

export const WorldModel = WorldModelClass.getInstance();
