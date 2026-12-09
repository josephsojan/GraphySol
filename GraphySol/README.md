# LPP Graphical Method Solver

An interactive web application that solves two-variable **Linear Programming Problems (LPP)** using the **Graphical Method**. Built with React, Vite, Plotly.js, and KaTeX, the app plots constraint boundaries, shades the feasible region, identifies corner vertices, and generates a textbook-style step-by-step solution.

---

## Features

- **Maximization & Minimization:** Supports both `Maximize Z` and `Minimize Z` objective functions with two decision variables ($x_1, x_2$).
- **Dynamic Constraint Builder:** Add or remove linear constraints with $\le$, $\ge$, or $=$ inequalities, automatically enforcing non-negativity ($x_1, x_2 \ge 0$).
- **Interactive Feasible Region Graph:** Powered by **Plotly.js** with zoom, pan, hover coordinates, shaded feasible polygons, labeled vertices ($A, B, C, \dots$), and a highlighted optimal point.
- **Step-by-Step Mathematical Breakdown:**
  1. Converts inequalities into boundary equations and calculates $x_1$- and $x_2$-axis intercepts.
  2. Evaluates the objective function $Z = c_1x_1 + c_2x_2$ at every feasible corner vertex in a comparison table.
  3. Detects edge cases including **Infeasible** and **Unbounded** solutions.
- **Textbook Math Typography:** Renders equations and constraints using **KaTeX**.
- **One-Click Problem Presets:** Includes built-in examples for Maximization, Minimization, Unbounded, and Infeasible cases.

---

## Tech Stack

- **Frontend:** React, Vite
- **Graphing & Visualization:** Plotly.js (`react-plotly.js`)
- **Math Rendering:** KaTeX
- **Styling:** Custom Responsive CSS

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS version recommended)
- `npm` (included with Node.js)

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/lpp-graphical-solver.git](https://github.com/your-username/lpp-graphical-solver.git)
   cd lpp-graphical-solver