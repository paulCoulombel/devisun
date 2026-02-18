<!-- cspell: words fuzzification kaufmann -->

# Fuzzy Decision System Documentation

## Table of Contents

1. [Introduction](#introduction)
2. [Fuzzy Logic Theory](#fuzzy-logic-theory)
3. [System Architecture](#system-architecture)
4. [Implementation Details](#implementation-details)
5. [Usage Examples](#usage-examples)

---

## Introduction

This fuzzy decision system is designed to help select optimal solar panels and inverters for photovoltaic installations. It uses fuzzy logic to handle the inherent uncertainty and subjectivity in multi-criteria decision making, balancing factors like quality, price, and power.

### Why Fuzzy Logic?

Traditional binary logic doesn't handle subjective preferences well. For example, a panel isn't simply "expensive" or "cheap" - it can be "somewhat expensive" or "moderately cheap". Fuzzy logic allows us to model these gradual transitions and make more nuanced decisions.

---

## Fuzzy Logic Theory

### 1. Basic Concepts

#### Membership Functions

A membership function maps a crisp (real) value to a degree of membership in a fuzzy set, typically between 0 and 1.

**Example**: For "price", we might define:

- **Small** (cheap): membership = 1 at €0, decreasing to 0 at €500
- **Medium**: membership peaks at €500, decreases to 0 at €0 and €1000
- **Large** (expensive): membership = 0 at €500, increasing to 1 at €1000+

#### Trapezoidal/Triangular Membership Functions

This implementation uses trapezoidal functions defined by the **Kaufmann notation**:

- 4 coefficients: `[a, b, c, d]` define the trapezoid shape
- 5th coefficient: height (usually 1)

```

    height ┤            ╱‾‾‾‾‾╲
               │         ╱            ╲
            0 ┤___╱                  ╲___
               └──┴──┴──┴─┴──
                        a       b      c    d
```

For triangular functions: `b = c` (trapezoid collapses to triangle)

### 2. Fuzzification

**Fuzzification** converts crisp input values into fuzzy values (degrees of membership).

**Process**:

1. Take a crisp input (e.g., price = €600)
2. Evaluate membership in each fuzzy class
3. Result: `{small: 0, medium: 0.8, large: 0.2}`

**Implementation**: See `fuze()` function in `fuzzyMath.ts`

### 3. Inference (Rule Evaluation)

**Fuzzy rules** express expert knowledge in IF-THEN format:

```
IF quality is HIGH AND price is LOW THEN result is EXCELLENT
IF quality is MEDIUM AND price is MEDIUM THEN result is GOOD
```

**Process**:

1. For each rule, combine premise memberships using a **T-norm** (AND operator)
2. Apply result to conclusion
3. Aggregate all rules affecting same conclusion using MAX

**T-norms in this implementation**:

- **Probabilistic Pondered**: $T(a,b,w_a, w_b) = max(a, 1-w_a) × max(b, 1-w_b)$
  - `w` is the weight/coefficient for user preferences. So if `w=1`, the function will always take the result of the fuzed system. Whereas, if `w=0.5` and the fuzed result is low, the function will take `0.5` so the weight of this coefficient will impact less the final result.
  - Allows soft AND that respects user priorities

### 4. Defuzzification

**Defuzzification** converts fuzzy output back to a crisp value for decision making.

**Method used**: **Barycenter (Center of Gravity)**

$result = \frac{\sum(value_i × membership_i)}{\sum(membership_i)}$

This gives the weighted average of all active conclusions.

---

## System Architecture

### Overview

The system consists of:

1. **Fuzzy Systems** (Panel & Inverter) - Define rules and membership functions
2. **Fuzzy Math Engine** - Core algorithms (fuzzification, inference, defuzzification)
3. **Decision Classes** - Apply fuzzy logic to real data

```
┌─────────────────────────────────────────┐
│  PanelCharacteristics / InverterChar.                                                         │
│  (Decision-making classes)                                                                        │
└─────────────┬───────────────────────────┘
                                        │ uses
                                        ▼
┌─────────────────────────────────────────┐
│  fuzzySystemPanel / fuzzySystemInverter                                                │
│  (Fuzzy rule definitions)                                                                            │
└─────────────┬───────────────────────────┘
                                        │ processed by
                                        ▼
┌─────────────────────────────────────────┐
│  fuzzyMath.ts                                                                                             │
│  (Core algorithms)                                                                                     │
└─────────────────────────────────────────┘
```

---

## Implementation Details

### 1. Fuzzy Systems Definition

#### Panel Fuzzy System (`fuzzySystemPanel.ts`)

**Inputs** (normalized 0-1):

- `quality`: Material quality rating
- `savingMoney`: Price competitiveness (high value = cheap)
- `power`: Total power output

**Fuzzy Classes** (for each input):

- `small`: Triangular `[-0.1, 0, 0.5, 1]`
- `medium`: Triangular `[0, 0.5, 1, 1]`
- `large`: Triangular `[0.5, 1, 1.1, 1]`

**Output**: Score from 0-6

**Rules**: Automatically generated based on:

```typescript
generalRuleQuality = { large: 2, medium: 1, small: 0 }
generalRulePrice = { large: 0, medium: 1, small: 2 }
generalRulePower = { large: 2, medium: 1, small: 0 }
// Final score = quality_value + price_value + power_value
```

**Example rules**:

- Quality=large + Price=large + Power=large → Score=4
- Quality=small + Price=small + Power=small → Score=2

#### Inverter Fuzzy System (`fuzzySystemInverter.ts`)

**Inputs** (normalized 0-1):

- `quality`: Material quality rating
- `savingMoney`: Price competitiveness

**Output**: Score from 0-4

**Rules**: Similar to panel, but without power consideration

### 2. Core Algorithms (`fuzzyMath.ts`)

#### `fuze()` - Fuzzification

```typescript
function fuze(
  valueToFuze: { entryName: string; entryValue: number }[],
  fuzzySystem: FuzzySystem,
): ValueFuzed
```

**Steps**:

1. Saturate input to valid range
2. For each fuzzy class, compute membership using trapezoidal function
3. Return all memberships

**Example**:

```typescript
// Input: quality = 0.7
fuze([{ entryName: 'quality', entryValue: 0.7 }], fuzzySystemPanel)
// Output: [
//   {
//     entryName: 'quality',
//     fuzzyClassesValues: [
//       { name: 'small', value: 0 },
//       { name: 'medium', value: 0.6 },
//       { name: 'large', value: 0.4 }
//     ]
//   }
// ]
```

#### `decisionAlgorithm()` - Inference

```typescript
function decisionAlgorithm({
  valueFuzed: ValueFuzed,
  fuzzySystem: FuzzySystem,
  Tnorme: 'ProbabilistPondered',
  wantedCoefficients: WantedCoefficients
}): FuzzyClassesValue[]
```

**Steps**:

1. For each rule, extract premise fuzzy values
2. Combine using `probabilistPondered()` T-norm with user weights
3. Take MAX across all rules for same consequence
4. Return activated consequences with their degrees

#### `probabilistPondered()` - Weighted T-norm

```typescript
function probabilistPondered(
  valuesToPonder: { valueFuzzyClass: number; wantedCoefficient: number }[],
): number
```

**Formula**: $result = \prod max(fuzzyValue_{i, 1} - weight_i)$

**Behavior**:

- If `weight = 1` (very important): must have high fuzzy value
- If `weight = 0` (not important): result always equal to 1 (ignored)

**Example**:

```typescript
// quality=0.8, weight=0.9 (very important)
// price=0.3, weight=0.3 (less important)
result = max(0.8, 0.1) × max(0.3, 0.7) = 0.8 × 0.7 = 0.56
```

#### `defuzzificationBarycenter()` - Defuzzification

```typescript
function defuzzificationBarycenter(consequences: FuzzyClassesValue[]): number
```

**Formula**: $result = \frac{\sum(classValue × membership)}{\sum(membership)}$

**Example**:

```typescript
// consequences: [
//   { name: '0', value: 0 },
//   { name: '2', value: 0.4 },
//   { name: '3', value: 0.6 },
//   { name: '4', value: 0.2 }
// ]
result = (2×0.4 + 3×0.6 + 4×0.2) / (0.4 + 0.6 + 0.2)
       = (0.8 + 1.8 + 0.8) / 1.2 = 3.4 / 1.2 = 2.83
```

### 3. Application Classes

#### PanelCharacteristics

**Purpose**: Select optimal solar panel from database

**Process** (`calculateChosenPanel()`):

1. **Normalize inputs** (0-1 scale):

   ```typescript
   relativePower = (panel.totalPower - lowestPower) / diffPower
   relativePrice = (panel.pricePerWc - lowestPrice) / diffPrice
   relativeQuality = (panel.mark - lowestMark) / diffMark
   ```

2. **Apply fuzzy system**:

   ```typescript
   const mark = this.calculatePanelMark({
     relativeMarkMaterial: relativeQuality * 0.7, // Scale factor
     relativePower: relativePower,
     relativePrice: relativePrice * 0.8, // Scale factor
   })
   ```

3. **Select best**: Panel with highest fuzzy score

**Scale factors** (0.7, 0.8): Adjust sensitivity of inputs

#### InverterCharacteristics

**Purpose**: Select optimal inverter combination

**Process** (`chooseBestInverter()`):

1. **Find best combination** per label using dynamic programming
2. **Normalize** price and quality across all combinations
3. **Apply fuzzy system** to each combination
4. **Select** combination with highest score

---

## Usage Examples

### Example 1: Panel Selection

```typescript
const panelCharacteristics = await PanelCharacteristics.build({
  surfaces: [...],
  chosenPanel: {
    automaticChoice: true,
    wantedCoefficients: {
      quality: 0.8,      // Quality very important
      savingMoney: 0.3,  // Price less important
      power: 0.9         // Power very important
    }
  },
  powerLimit: 10000,
  panelInDatabase: [...],
  distanceBetween2Panels: 0.02,
  distanceMinEdgePanel: 0.1
})

// System will:
// 1. Calculate panel counts for all panels in database
// 2. Normalize quality, price, power for each panel
// 3. Apply fuzzy rules with user weights
// 4. Select panel with best fuzzy score
console.log(panelCharacteristics.chosenPanelData)
```

### Example 2: Inverter Selection

```typescript
const inverterCharacteristics = await InverterCharacteristics.build({
  totalPanelCount: 25,
  totalPower: 10000,
  chosenInverter: {
    automaticChoice: true,
    wantedCoefficients: {
      quality: 0.5,      // Balanced
      savingMoney: 0.7   // Price more important
    }
  },
  installInverterPrice: 200,
  availableInverters: [...]
})

// System will:
// 1. Find optimal combination for each brand
// 2. Normalize total prices and quality marks
// 3. Apply fuzzy rules with user weights
// 4. Select combination with best fuzzy score
console.log(inverterCharacteristics.chosenInverterCombination)
```

### Example 3: Understanding the Score

For a panel with:

- Quality: 8/10 (relative: 0.7 after normalization)
- Price: €3.5/Wc (relative: 0.5 after normalization)
- Power: 8500W (relative: 0.85 after normalization)

And user preferences: `{quality: 0.9, savingMoney: 0.3, power: 0.8}`

**Fuzzy process**:

1. **Fuzzification**:
   - Quality 0.7 → {small:0, medium:0.6, large:0.4}
   - Price 0.5 → {small:0, medium:1.0, large:0}
   - Power 0.85 → {small:0, medium:0.3, large:0.7}

2. **Rule evaluation** (example rule):
   - IF quality=large AND price=medium AND power=large THEN score=4
   - T-norm: `max(0.4, 0.1) × max(1.0, 0.7) × max(0.7, 0.2)`
   - Result: `0.4 × 1.0 × 0.7 = 0.28`

3. **Aggregation**: Combine all rules → {0:0, 1:0, 2:0.1, 3:0.5, 4:0.28, 5:0.3, 6:0}

4. **Defuzzification**:
   - `(2×0.1 + 3×0.5 + 4×0.28 + 5×0.3) / (0.1+0.5+0.28+0.3) = 3.74`

**Final score: 3.74 / 6** (good panel for this user's preferences)
