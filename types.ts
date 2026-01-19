
export interface PricingScenario {
  price: number;
  quantity: number;
  revenue: number;
}

export interface ElasticityResult {
  ped: number;
  classification: 'Elastic' | 'Inelastic' | 'Unit Elastic' | 'Perfectly Inelastic' | 'Perfectly Elastic';
  baseScenario: PricingScenario;
  testScenario: PricingScenario;
  revenueChange: number;
}

export interface AIInsights {
  summary: string;
  marketContext: string;
  competitorBenchmarks: string;
  recommendations: string[];
  optimalPriceRange: {
    min: number;
    max: number;
  };
}

export interface Product {
  id: string;
  name: string;
  category: string;
  basePrice: number;
  baseQuantity: number;
  testPrice: number;
  testQuantity: number;
}
