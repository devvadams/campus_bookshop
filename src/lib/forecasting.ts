import type {
  ForecastChartPoint,
  ForecastResultPayload,
  ModelEvaluationMetric,
  SaleRecord,
  SuitabilityLevel,
  WeeklyDemandPoint,
} from "./types";
import { addDaysISO, formatShortWeek, getMondayISO } from "./utils";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

/**
 * Aggregates historical sales records into continuous chronological weekly demand buckets.
 * Zero-fills missing weeks inside the observed span so time-series lag windows remain uniform.
 */
export function aggregateWeeklyDemand(
  records: SaleRecord[],
  options?: { maxWeeksWindow?: number; fillGaps?: boolean }
): WeeklyDemandPoint[] {
  if (records.length === 0) return [];

  const buckets = new Map<string, { demand: number; orderCount: number }>();
  for (const rec of records) {
    const week = getMondayISO(rec.OrderDate);
    const existing = buckets.get(week) ?? { demand: 0, orderCount: 0 };
    existing.demand += rec.Quantity;
    existing.orderCount += 1;
    buckets.set(week, existing);
  }

  const sortedWeeks = Array.from(buckets.keys()).sort();
  const minWeek = sortedWeeks[0];
  const maxWeek = sortedWeeks[sortedWeeks.length - 1];

  let result: WeeklyDemandPoint[] = [];

  if (options?.fillGaps === false) {
    result = sortedWeeks.map((w) => {
      const b = buckets.get(w)!;
      return {
        weekStart: w,
        weekLabel: formatShortWeek(w),
        demand: b.demand,
        orderCount: b.orderCount,
      };
    });
  } else {
    let cursor = minWeek;
    let safety = 0;
    while (cursor <= maxWeek && safety < 400) {
      const b = buckets.get(cursor) ?? { demand: 0, orderCount: 0 };
      result.push({
        weekStart: cursor,
        weekLabel: formatShortWeek(cursor),
        demand: b.demand,
        orderCount: b.orderCount,
      });
      cursor = addDaysISO(cursor, 7);
      safety += 1;
    }
  }

  if (options?.maxWeeksWindow && result.length > options.maxWeeksWindow) {
    result = result.slice(result.length - options.maxWeeksWindow);
  }

  return result;
}

function predictSMA(history: number[], windowSize: number): number {
  if (history.length === 0) return 0;
  const w = Math.min(windowSize, history.length);
  const slice = history.slice(history.length - w);
  const sum = slice.reduce((acc, v) => acc + v, 0);
  return Math.max(0, sum / w);
}

function predictWMA(history: number[], weights: number[]): number {
  if (history.length === 0) return 0;
  const w = Math.min(weights.length, history.length);
  const slice = history.slice(history.length - w);
  const activeWeights = weights.slice(weights.length - w);
  let weightedSum = 0;
  let weightTotal = 0;
  for (let i = 0; i < w; i++) {
    weightedSum += slice[i] * activeWeights[i];
    weightTotal += activeWeights[i];
  }
  return weightTotal > 0 ? Math.max(0, weightedSum / weightTotal) : 0;
}

function fitLinearRegression(values: number[]): { slope: number; intercept: number } {
  const n = values.length;
  if (n <= 1) {
    return { slope: 0, intercept: values[0] ?? 0 };
  }
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumX2 += i * i;
  }
  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function computeMetrics(actual: number[], predicted: number[]): {
  mae: number;
  mse: number;
  rmse: number;
  r2: number | null;
} {
  const n = Math.min(actual.length, predicted.length);
  if (n === 0) return { mae: 0, mse: 0, rmse: 0, r2: null };

  let absErr = 0;
  let sqErr = 0;
  for (let i = 0; i < n; i++) {
    const err = actual[i] - predicted[i];
    absErr += Math.abs(err);
    sqErr += err * err;
  }

  const mae = absErr / n;
  const mse = sqErr / n;
  const rmse = Math.sqrt(mse);

  const meanY = actual.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let ssTot = 0;
  for (let i = 0; i < n; i++) {
    ssTot += (actual[i] - meanY) * (actual[i] - meanY);
  }

  const r2 = ssTot < 1e-9 || n < 2 ? null : 1 - sqErr / ssTot;
  return {
    mae: round3(mae),
    mse: round3(mse),
    rmse: round3(rmse),
    r2: r2 === null ? null : round4(r2),
  };
}

/**
 * Runs chronological train/test evaluation and future multi-week forecasting
 * for SMA (n=4), WMA (weights [1,2,3,4]), and Linear Regression (OLS).
 */
export function runForecastComparison(params: {
  records: SaleRecord[];
  seriesKey: string;
  seriesLabel: string;
  seriesType: "aggregate" | "genre" | "book";
  horizonWeeks: number;
  smaWindow?: number;
  wmaWeights?: number[];
}): ForecastResultPayload {
  const {
    records,
    seriesKey,
    seriesLabel,
    seriesType,
    horizonWeeks,
    smaWindow = 4,
    wmaWeights = [1, 2, 3, 4],
  } = params;

  const filtered =
    seriesType === "aggregate"
      ? records
      : seriesType === "genre"
      ? records.filter((r) => r.Genre === seriesKey)
      : records.filter((r) => r.BookTitle === seriesKey);

  const totalTransactions = filtered.length;
  const totalUnits = filtered.reduce((acc, r) => acc + r.Quantity, 0);

  // Use recent 52 weeks max for aggregate/genre readability while evaluating strictly chronologically
  const rawSeries = aggregateWeeklyDemand(filtered, {
    fillGaps: true,
    maxWeeksWindow: seriesType === "book" ? undefined : 52,
  });

  const activeWeeks = rawSeries.filter((p) => p.demand > 0).length;
  const warnings: string[] = [];

  let suitability: SuitabilityLevel = "suitable";
  let suitabilityMessage = `${activeWeeks} active weeks across ${totalTransactions} transactions (${totalUnits} units). Ready for evaluation.`;

  if (activeWeeks < 4) {
    suitability = "insufficient";
    suitabilityMessage = `Only ${totalTransactions} sale${totalTransactions === 1 ? "" : "s"} recorded for ${seriesLabel}. Forecasts on sparse titles are unreliable — try a Genre or Store-Wide series.`;
    warnings.push(
      `Only ${activeWeeks} non-zero weekly observation(s) available.`
    );
  } else if (activeWeeks < 10) {
    suitability = "limited";
    suitabilityMessage = `Limited history (${activeWeeks} active weeks). Interpret error metrics with care.`;
    warnings.push("Fewer than 10 active weeks available.");
  }

  // Handle ultra-sparse book series by creating a clean recent 8-week timeline anchored on the last order week
  let workingSeries = rawSeries;
  if (workingSeries.length < 6) {
    const anchorWeek =
      workingSeries.length > 0
        ? workingSeries[workingSeries.length - 1].weekStart
        : "2024-12-23";
    const map = new Map(workingSeries.map((p) => [p.weekStart, p]));
    const padded: WeeklyDemandPoint[] = [];
    for (let i = 7; i >= 0; i--) {
      const ws = addDaysISO(anchorWeek, -i * 7);
      padded.push(
        map.get(ws) ?? {
          weekStart: ws,
          weekLabel: formatShortWeek(ws),
          demand: 0,
          orderCount: 0,
        }
      );
    }
    workingSeries = padded;
  }

  const n = workingSeries.length;
  const demands = workingSeries.map((w) => w.demand);
  const testSize = n >= 15 ? Math.max(4, Math.round(n * 0.2)) : Math.max(2, Math.floor(n * 0.25));
  const trainSize = Math.max(2, n - testSize);

  const trainValues = demands.slice(0, trainSize);
  const testValues = demands.slice(trainSize);

  // Fit Linear Regression strictly on training data (zero data leakage)
  const { slope, intercept } = fitLinearRegression(trainValues);

  // Rolling one-step-ahead test predictions using past observations only
  const testSmaPred: number[] = [];
  const testWmaPred: number[] = [];
  const testLrPred: number[] = [];

  for (let i = trainSize; i < n; i++) {
    const historyUpToNow = demands.slice(0, i);
    testSmaPred.push(round2(predictSMA(historyUpToNow, smaWindow)));
    testWmaPred.push(round2(predictWMA(historyUpToNow, wmaWeights)));
    testLrPred.push(round2(Math.max(0, intercept + slope * i)));
  }

  // Evaluate on held-out test set
  const smaEval = computeMetrics(testValues, testSmaPred);
  const wmaEval = computeMetrics(testValues, testWmaPred);
  const lrEval = computeMetrics(testValues, testLrPred);

  // For ultra-sparse single books where baseline demand > 0 only on last week,
  // avoid flat zero predictions by seeding with average observed transaction quantity as informative floor
  const avgObsDemand =
    activeWeeks > 0
      ? workingSeries.reduce((s, p) => s + p.demand, 0) / Math.max(1, workingSeries.length)
      : 0;
  const useSparseNote = seriesType === "book" && activeWeeks < 4;

  // Recursive multi-step future forecast for requested horizonWeeks
  const lastWeekStart = workingSeries[workingSeries.length - 1].weekStart;
  const smaHistory = [...demands];
  const wmaHistory = [...demands];
  const futureSma: number[] = [];
  const futureWma: number[] = [];
  const futureLr: number[] = [];

  // Re-fit LR on full observed series solely for forward horizon projection
  const fullLr = fitLinearRegression(demands);

  for (let h = 1; h <= horizonWeeks; h++) {
    const rawSma = predictSMA(smaHistory, smaWindow);
    const rawWma = predictWMA(wmaHistory, wmaWeights);
    const rawLr = Math.max(0, fullLr.intercept + fullLr.slope * (n - 1 + h));

    const sVal = round2(useSparseNote && rawSma === 0 ? avgObsDemand : rawSma);
    const wVal = round2(useSparseNote && rawWma === 0 ? avgObsDemand : rawWma);
    const lVal = round2(useSparseNote && rawLr === 0 ? avgObsDemand : rawLr);

    futureSma.push(sVal);
    futureWma.push(wVal);
    futureLr.push(lVal);
    smaHistory.push(sVal);
    wmaHistory.push(wVal);
  }

  // Build chart data points (limit displayed historical tail to last 24 weeks for crisp chart readability)
  const chartData: ForecastChartPoint[] = [];
  const displayStartIdx = Math.max(0, n - 24);

  for (let i = displayStartIdx; i < n; i++) {
    const wp = workingSeries[i];
    const isTest = i >= trainSize;
    const testIdx = i - trainSize;
    const inSampleHistory = demands.slice(0, i);

    chartData.push({
      period: wp.weekLabel,
      weekStart: wp.weekStart,
      actual: wp.demand,
      sma: isTest
        ? testSmaPred[testIdx]
        : i >= smaWindow
        ? round2(predictSMA(inSampleHistory, smaWindow))
        : null,
      wma: isTest
        ? testWmaPred[testIdx]
        : i >= wmaWeights.length
        ? round2(predictWMA(inSampleHistory, wmaWeights))
        : null,
      lr: isTest
        ? testLrPred[testIdx]
        : round2(Math.max(0, intercept + slope * i)),
      split: isTest ? "test" : "train",
    });
  }

  for (let h = 1; h <= horizonWeeks; h++) {
    const futureStart = addDaysISO(lastWeekStart, h * 7);
    chartData.push({
      period: `${formatShortWeek(futureStart)}*`,
      weekStart: futureStart,
      actual: null,
      sma: futureSma[h - 1],
      wma: futureWma[h - 1],
      lr: futureLr[h - 1],
      split: "forecast",
    });
  }

  const smaSum = round2(futureSma.reduce((a, b) => a + b, 0));
  const wmaSum = round2(futureWma.reduce((a, b) => a + b, 0));
  const lrSum = round2(futureLr.reduce((a, b) => a + b, 0));

  const candidates: ModelEvaluationMetric[] = [
    {
      model: "SMA",
      shortName: "SMA",
      description: `Simple Moving Average (window n = ${smaWindow} weeks)`,
      mae: smaEval.mae,
      mse: smaEval.mse,
      rmse: smaEval.rmse,
      r2: smaEval.r2,
      isBest: false,
      forecastSum: smaSum,
      avgWeeklyForecast: round2(smaSum / horizonWeeks),
    },
    {
      model: "WMA",
      shortName: "WMA",
      description: `Weighted Moving Average (weights [${wmaWeights.join(", ")}])`,
      mae: wmaEval.mae,
      mse: wmaEval.mse,
      rmse: wmaEval.rmse,
      r2: wmaEval.r2,
      isBest: false,
      forecastSum: wmaSum,
      avgWeeklyForecast: round2(wmaSum / horizonWeeks),
    },
    {
      model: "Linear Regression",
      shortName: "LR",
      description: "Ordinary Least Squares trend model (D̂ = β₀ + β₁t)",
      mae: lrEval.mae,
      mse: lrEval.mse,
      rmse: lrEval.rmse,
      r2: lrEval.r2,
      isBest: false,
      forecastSum: lrSum,
      avgWeeklyForecast: round2(lrSum / horizonWeeks),
    },
  ];

  // Select best model by lowest RMSE, tie-broken by lowest MAE
  let bestIdx = 0;
  for (let i = 1; i < candidates.length; i++) {
    const a = candidates[i];
    const b = candidates[bestIdx];
    if (a.rmse < b.rmse - 1e-6 || (Math.abs(a.rmse - b.rmse) <= 1e-6 && a.mae < b.mae)) {
      bestIdx = i;
    }
  }
  candidates[bestIdx].isBest = true;

  const sign = fullLr.slope >= 0 ? "+" : "−";
  const eq = `D̂ = ${round2(fullLr.intercept)} ${sign} ${round2(Math.abs(fullLr.slope))}t`;

  return {
    seriesKey,
    seriesLabel,
    seriesType,
    horizonWeeks,
    totalWeeks: workingSeries.length,
    activeWeeks,
    totalTransactions,
    totalUnits,
    trainSize,
    testSize,
    suitability,
    suitabilityMessage,
    regressionEquation: eq,
    slope: round3(fullLr.slope),
    intercept: round2(fullLr.intercept),
    bestModel: candidates[bestIdx].model,
    chartData,
    metrics: candidates,
    warnings,
  };
}
