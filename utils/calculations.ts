
import { ElasticityResult } from '../types.ts';

/**
 * Calculates Price Elasticity of Demand using the Midpoint Method
 * PED = ((Q2 - Q1) / ((Q1 + Q2) / 2)) / ((P2 - P1) / ((P1 + P2) / 2))
 */
export const calculatePED = (
  p1: number,
  q1: number,
  p2: number,
  q2: number
): ElasticityResult => {
  // Use price and quantity of 1 if 0 to avoid division by zero in midpoint calculation
  const safeP1 = Math.max(0.01, p1);
  const safeQ1 = Math.max(0.01, q1);
  const safeP2 = Math.max(0.01, p2);
  const safeQ2 = Math.max(0.01, q2);

  const pChange = (safeP2 - safeP1) / ((safeP1 + safeP2) / 2);
  const qChange = (safeQ2 - safeQ1) / ((safeQ1 + safeQ2) / 2);
  
  // Handle edge cases
  if (pChange === 0) {
    return {
      ped: 0,
      classification: 'Perfectly Inelastic',
      baseScenario: { price: p1, quantity: q1, revenue: p1 * q1 },
      testScenario: { price: p2, quantity: q2, revenue: p2 * q2 },
      revenueChange: (p2 * q2) - (p1 * q1)
    };
  }

  const pedValue = qChange / pChange;
  const absPed = Math.abs(pedValue);

  let classification: ElasticityResult['classification'] = 'Unit Elastic';
  if (absPed > 1) classification = 'Elastic';
  else if (absPed < 1 && absPed > 0) classification = 'Inelastic';
  else if (absPed === 0) classification = 'Perfectly Inelastic';

  return {
    ped: pedValue,
    classification,
    baseScenario: { price: p1, quantity: q1, revenue: p1 * q1 },
    testScenario: { price: p2, quantity: q2, revenue: p2 * q2 },
    revenueChange: (p2 * q2) - (p1 * q1)
  };
};

/**
 * Generates an array of points for a demand curve based on a PED
 */
export const generateDemandCurve = (
  baseP: number,
  baseQ: number,
  ped: number,
  steps: number = 20
) => {
  const points = [];
  const minP = Math.max(0.1, baseP * 0.5);
  const maxP = baseP * 1.5;
  const stepSize = (maxP - minP) / steps;

  for (let i = 0; i <= steps; i++) {
    const p = minP + (i * stepSize);
    const pRatio = p / (baseP || 1);
    // Elasticity formula: Q = k * P^ped
    const q = baseQ * Math.pow(pRatio, ped);
    points.push({
      price: Number(p.toFixed(2)),
      quantity: Math.max(0, Math.round(q)),
      revenue: Number((p * q).toFixed(2))
    });
  }
  return points;
};
