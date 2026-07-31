export interface DataPoint {
  features: number[]; // [coverDays, leadTime, velocity, seasonality, promo]
  label: number;      // 0 = Safe/Optimal, 1 = Stockout Risk
}

// Simple LCG-based random number generator to ensure determinism
export function createRNG(seed = 42) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function generateInventoryDataset(size = 1000, seed = 42): DataPoint[] {
  const rand = createRNG(seed);
  const data: DataPoint[] = [];

  for (let i = 0; i < size; i++) {
    const coverDays = rand() * 45; // remaining stock in days
    const leadTime = 3 + rand() * 15; // lead time in days (3 to 18)
    const velocity = 5 + rand() * 95; // sales speed (5 to 100 units/day)
    const seasonality = 0.8 + rand() * 0.8; // seasonal impact (0.8 to 1.6)
    const promo = rand() > 0.7 ? 1 : 0; // marketing promotion (binary 30%)

    // Ground truth rules for Stockout Risk calculation
    // High risk when remaining cover days are less than the lead time.
    // Larger sales velocity, seasonality factors, and promotions increase risk.
    const riskFactor = (leadTime / Math.max(1, coverDays)) * 1.6 + 
                       (velocity / 100) * 0.4 + 
                       seasonality * 0.35 + 
                       promo * 0.5;

    // Threshold for class classification
    const label = riskFactor > 1.85 ? 1 : 0;

    data.push({
      features: [coverDays, leadTime, velocity, seasonality, promo],
      label,
    });
  }
  return data;
}

// -----------------------------------------------------------------------------
// Decision Tree Classifier
// -----------------------------------------------------------------------------
interface DecisionNode {
  isLeaf: boolean;
  featureIndex?: number;
  threshold?: number;
  left?: DecisionNode;
  right?: DecisionNode;
  prediction?: number;
}

class DecisionTree {
  root: DecisionNode | null = null;
  maxDepth: number;

  constructor(maxDepth = 5) {
    this.maxDepth = maxDepth;
  }

  fit(data: DataPoint[]) {
    this.root = this.buildTree(data, 0);
  }

  private buildTree(data: DataPoint[], depth: number): DecisionNode {
    if (data.length === 0) {
      return { isLeaf: true, prediction: 0 };
    }

    const counts = [0, 0];
    data.forEach(d => counts[d.label]++);

    // Node is pure (only one class remains)
    if (counts[0] === 0) return { isLeaf: true, prediction: 1 };
    if (counts[1] === 0) return { isLeaf: true, prediction: 0 };

    // Max depth reached
    if (depth >= this.maxDepth) {
      return { isLeaf: true, prediction: counts[1] > counts[0] ? 1 : 0 };
    }

    // Find best feature split based on Gini impurity index
    let bestGini = 1.0;
    let bestFeature = -1;
    let bestThreshold = 0;
    let bestLeftData: DataPoint[] = [];
    let bestRightData: DataPoint[] = [];

    const numFeatures = data[0].features.length;

    for (let f = 0; f < numFeatures; f++) {
      // Find candidate split thresholds by sorting unique feature values
      const values = Array.from(new Set(data.map(d => d.features[f]))).sort((a, b) => a - b);
      if (values.length <= 1) continue;

      for (let i = 0; i < values.length - 1; i++) {
        const threshold = (values[i] + values[i + 1]) / 2;
        const left = data.filter(d => d.features[f] <= threshold);
        const right = data.filter(d => d.features[f] > threshold);

        if (left.length === 0 || right.length === 0) continue;

        const giniLeft = this.calculateGini(left);
        const giniRight = this.calculateGini(right);
        const weightedGini = (left.length / data.length) * giniLeft + (right.length / data.length) * giniRight;

        if (weightedGini < bestGini) {
          bestGini = weightedGini;
          bestFeature = f;
          bestThreshold = threshold;
          bestLeftData = left;
          bestRightData = right;
        }
      }
    }

    // Split did not improve Gini impurity
    if (bestFeature === -1) {
      return { isLeaf: true, prediction: counts[1] > counts[0] ? 1 : 0 };
    }

    return {
      isLeaf: false,
      featureIndex: bestFeature,
      threshold: bestThreshold,
      left: this.buildTree(bestLeftData, depth + 1),
      right: this.buildTree(bestRightData, depth + 1)
    };
  }

  private calculateGini(data: DataPoint[]): number {
    const total = data.length;
    if (total === 0) return 0;
    let p0 = data.filter(d => d.label === 0).length / total;
    let p1 = 1 - p0;
    return 1 - (p0 * p0 + p1 * p1);
  }

  predict(features: number[]): number {
    let node = this.root;
    while (node && !node.isLeaf) {
      if (features[node.featureIndex!] <= node.threshold!) {
        node = node.left!;
      } else {
        node = node.right!;
      }
    }
    return node ? node.prediction! : 0;
  }

  // Calculate split-based feature importance weights
  computeFeatureImportance(importance: number[]) {
    this.accumulateImportance(this.root, importance);
  }

  private accumulateImportance(node: DecisionNode | null, importance: number[]) {
    if (!node || node.isLeaf) return;
    importance[node.featureIndex!] += 1; // Increment split weight count
    this.accumulateImportance(node.left || null, importance);
    this.accumulateImportance(node.right || null, importance);
  }
}

// -----------------------------------------------------------------------------
// Random Forest Classifier
// -----------------------------------------------------------------------------
export class RandomForest {
  trees: DecisionTree[] = [];
  numTrees: number;
  maxDepth: number;

  constructor(numTrees = 15, maxDepth = 5) {
    this.numTrees = numTrees;
    this.maxDepth = maxDepth;
  }

  fit(data: DataPoint[], onProgress?: (treeIndex: number) => void) {
    this.trees = [];
    for (let i = 0; i < this.numTrees; i++) {
      // Bootstrap bagging sample
      const bootstrap: DataPoint[] = [];
      for (let j = 0; j < data.length; j++) {
        const idx = Math.floor(Math.random() * data.length);
        bootstrap.push(data[idx]);
      }

      const tree = new DecisionTree(this.maxDepth);
      tree.fit(bootstrap);
      this.trees.push(tree);

      if (onProgress) {
        onProgress(i + 1);
      }
    }
  }

  predict(features: number[]): number {
    const votes = [0, 0];
    this.trees.forEach(tree => {
      votes[tree.predict(features)]++;
    });
    return votes[1] > votes[0] ? 1 : 0;
  }

  getFeatureImportance(): number[] {
    const importance = [0, 0, 0, 0, 0];
    this.trees.forEach(tree => {
      tree.computeFeatureImportance(importance);
    });
    const total = importance.reduce((a, b) => a + b, 0);
    return total === 0 ? [20, 20, 20, 20, 20] : importance.map(v => Math.round((v / total) * 100));
  }
}

// -----------------------------------------------------------------------------
// Multi-Layer Perceptron (Neural Network) Classifier
// -----------------------------------------------------------------------------
export class MLPClassifier {
  inputSize: number;
  hiddenSize: number;
  w1: number[][]; // input to hidden weights
  b1: number[];   // hidden biases
  w2: number[];   // hidden to output weights
  b2: number;     // output bias
  mins: number[]; // min values for scaling
  maxs: number[]; // max values for scaling

  constructor(inputSize = 5, hiddenSize = 8) {
    this.inputSize = inputSize;
    this.hiddenSize = hiddenSize;
    
    // He/Xavier-like random weights initialization
    this.w1 = Array.from({ length: inputSize }, () =>
      Array.from({ length: hiddenSize }, () => Math.random() * 0.4 - 0.2)
    );
    this.b1 = Array.from({ length: hiddenSize }, () => 0);
    this.w2 = Array.from({ length: hiddenSize }, () => Math.random() * 0.4 - 0.2);
    this.b2 = 0;
    this.mins = Array(inputSize).fill(0);
    this.maxs = Array(inputSize).fill(1);
  }

  private sigmoid(x: number): number {
    return 1 / (1 + Math.exp(-x));
  }

  private relu(x: number): number {
    return Math.max(0, x);
  }

  private reluDerivative(x: number): number {
    return x > 0 ? 1 : 0;
  }

  private scale(features: number[]): number[] {
    return features.map((val, i) => {
      const range = this.maxs[i] - this.mins[i];
      return range === 0 ? 0 : (val - this.mins[i]) / range;
    });
  }

  fit(data: DataPoint[], epochs = 50, lr = 0.05, onEpoch?: (epoch: number, loss: number) => void) {
    // 1. Calculate min/max from dataset for input scaling
    this.mins = Array(this.inputSize).fill(Infinity);
    this.maxs = Array(this.inputSize).fill(-Infinity);
    data.forEach(d => {
      for (let i = 0; i < this.inputSize; i++) {
        if (d.features[i] < this.mins[i]) this.mins[i] = d.features[i];
        if (d.features[i] > this.maxs[i]) this.maxs[i] = d.features[i];
      }
    });

    for (let epoch = 0; epoch < epochs; epoch++) {
      let totalLoss = 0;

      data.forEach(d => {
        const scaledFeatures = this.scale(d.features);

        // --- Forward pass ---
        const hiddenInputs: number[] = [];
        const hiddenOutputs: number[] = [];

        for (let j = 0; j < this.hiddenSize; j++) {
          let sum = this.b1[j];
          for (let i = 0; i < this.inputSize; i++) {
            sum += scaledFeatures[i] * this.w1[i][j];
          }
          hiddenInputs.push(sum);
          hiddenOutputs.push(this.relu(sum));
        }

        let outputInput = this.b2;
        for (let j = 0; j < this.hiddenSize; j++) {
          outputInput += hiddenOutputs[j] * this.w2[j];
        }
        const pred = this.sigmoid(outputInput);

        // Binary Cross-Entropy Loss
        const target = d.label;
        const loss = - (target * Math.log(Math.max(1e-15, pred)) + (1 - target) * Math.log(Math.max(1e-15, 1 - pred)));
        totalLoss += loss;

        // --- Backpropagation ---
        const dOutput = pred - target;

        const dHidden: number[] = [];
        for (let j = 0; j < this.hiddenSize; j++) {
          dHidden.push(dOutput * this.w2[j] * this.reluDerivative(hiddenInputs[j]));
        }

        // --- Weight Updates ---
        for (let j = 0; j < this.hiddenSize; j++) {
          this.w2[j] -= lr * dOutput * hiddenOutputs[j];
        }
        this.b2 -= lr * dOutput;

        for (let i = 0; i < this.inputSize; i++) {
          for (let j = 0; j < this.hiddenSize; j++) {
            this.w1[i][j] -= lr * dHidden[j] * scaledFeatures[i];
          }
        }
        for (let j = 0; j < this.hiddenSize; j++) {
          this.b1[j] -= lr * dHidden[j];
        }
      });

      const avgLoss = totalLoss / data.length;
      if (onEpoch && epoch % 1 === 0) {
        onEpoch(epoch + 1, avgLoss);
      }
    }
  }

  predict(features: number[]): number {
    const scaledFeatures = this.scale(features);
    const hidden: number[] = [];
    for (let j = 0; j < this.hiddenSize; j++) {
      let sum = this.b1[j];
      for (let i = 0; i < this.inputSize; i++) {
        sum += scaledFeatures[i] * this.w1[i][j];
      }
      hidden.push(this.relu(sum));
    }

    let outputInput = this.b2;
    for (let j = 0; j < this.hiddenSize; j++) {
      outputInput += hidden[j] * this.w2[j];
    }
    const pred = this.sigmoid(outputInput);
    return pred > 0.5 ? 1 : 0;
  }

  getFeatureImportance(): number[] {
    // Relative importance is calculated based on the absolute sum of connection weights from input nodes
    const importance = [0, 0, 0, 0, 0];
    for (let i = 0; i < this.inputSize; i++) {
      let sum = 0;
      for (let j = 0; j < this.hiddenSize; j++) {
        sum += Math.abs(this.w1[i][j]);
      }
      importance[i] = sum;
    }
    const total = importance.reduce((a, b) => a + b, 0);
    return total === 0 ? [20, 20, 20, 20, 20] : importance.map(v => Math.round((v / total) * 100));
  }
}

// -----------------------------------------------------------------------------
// Evaluation Helper (Generates Real Confusion Matrix and Metrics)
// -----------------------------------------------------------------------------
export interface EvaluationResult {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  confusionMatrix: {
    tp: number; // True Positive (Risk predicted, Risk actual)
    fn: number; // False Negative (Safe predicted, Risk actual)
    fp: number; // False Positive (Risk predicted, Safe actual)
    tn: number; // True Negative (Safe predicted, Safe actual)
  };
}

export function evaluateModel(
  model: { predict: (features: number[]) => number },
  testData: DataPoint[]
): EvaluationResult {
  let tp = 0;
  let fn = 0;
  let fp = 0;
  let tn = 0;

  testData.forEach(d => {
    const pred = model.predict(d.features);
    const actual = d.label;

    if (pred === 1 && actual === 1) tp++;
    else if (pred === 0 && actual === 1) fn++;
    else if (pred === 1 && actual === 0) fp++;
    else if (pred === 0 && actual === 0) tn++;
  });

  const total = testData.length;
  const accuracy = total === 0 ? 0 : parseFloat(((tp + tn) / total).toFixed(4));
  const precision = (tp + fp) === 0 ? 0 : parseFloat((tp / (tp + fp)).toFixed(4));
  const recall = (tp + fn) === 0 ? 0 : parseFloat((tp / (tp + fn)).toFixed(4));
  const f1 = (precision + recall) === 0 ? 0 : parseFloat((2 * (precision * recall) / (precision + recall)).toFixed(4));

  return {
    accuracy,
    precision,
    recall,
    f1,
    confusionMatrix: { tp, fn, fp, tn }
  };
}
