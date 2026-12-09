// src/App.jsx
import { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import SolutionSection from './components/SolutionSection';
import MathText from './components/MathText';
import { solveLPP } from './utils/graphysol';
import './App.css';

const PRESETS = {
  maxExample: {
    goal: 'MAX',
    c1: 3,
    c2: 5,
    constraints: [
      { a: 1, b: 0, sign: '<=', rhs: 4 },
      { a: 0, b: 2, sign: '<=', rhs: 12 },
      { a: 3, b: 2, sign: '<=', rhs: 18 }
    ]
  },
  minExample: {
    goal: 'MIN',
    c1: 20,
    c2: 10,
    constraints: [
      { a: 1, b: 2, sign: '<=', rhs: 40 },
      { a: 3, b: 1, sign: '>=', rhs: 30 },
      { a: 4, b: 3, sign: '>=', rhs: 60 }
    ]
  },
  unboundedExample: {
    goal: 'MAX',
    c1: 5,
    c2: 4,
    constraints: [
      { a: 1, b: 1, sign: '>=', rhs: 4 },
      { a: 2, b: 1, sign: '>=', rhs: 6 }
    ]
  },
  infeasibleExample: {
    goal: 'MAX',
    c1: 4,
    c2: 3,
    constraints: [
      { a: 1, b: 1, sign: '<=', rhs: 3 },
      { a: 1, b: 1, sign: '>=', rhs: 7 }
    ]
  }
};

export default function App() {
  const [goal, setGoal] = useState(PRESETS.maxExample.goal);
  const [c1, setC1] = useState(PRESETS.maxExample.c1);
  const [c2, setC2] = useState(PRESETS.maxExample.c2);
  const [constraints, setConstraints] = useState(PRESETS.maxExample.constraints);
  const [solution, setSolution] = useState(null);

  const loadPreset = (key) => {
    const p = PRESETS[key];
    setGoal(p.goal);
    setC1(p.c1);
    setC2(p.c2);
    setConstraints(p.constraints.map((item) => ({ ...item })));
    setSolution(solveLPP(p.goal, p.c1, p.c2, p.constraints));
  };

  const addConstraint = () => {
    setConstraints([...constraints, { a: 1, b: 1, sign: '<=', rhs: 10 }]);
  };

  const removeConstraint = (index) => {
    setConstraints(constraints.filter((_, i) => i !== index));
  };

  const updateConstraint = (index, field, value) => {
    const updated = [...constraints];
    updated[index][field] = field === 'sign' ? value : Number(value);
    setConstraints(updated);
  };

  const handleSolve = () => {
    setSolution(solveLPP(goal, c1, c2, constraints));
  };

  return (
    <div className="app-shell">
      <Header />

      <main className="main-container">
        {/* Preset Bar */}
        <div className="preset-bar">
          <span>Try an example:</span>
          <button onClick={() => loadPreset('maxExample')}>Maximization</button>
          <button onClick={() => loadPreset('minExample')}>Minimization</button>
          <button onClick={() => loadPreset('unboundedExample')}>Unbounded</button>
          <button onClick={() => loadPreset('infeasibleExample')}>Infeasible</button>
        </div>

        {/* Two-Column Split Workspace */}
        <div className="workspace-grid">
          {/* LEFT PANEL: Inputs */}
          <div className="input-panel">
            <div className="card">
              <h2>1. Objective Function</h2>
              <div className="equation-row">
                <select value={goal} onChange={(e) => setGoal(e.target.value)} className="select-box">
                  <option value="MAX">Maximize</option>
                  <option value="MIN">Minimize</option>
                </select>
                <span className="math-label">Z =</span>
                <input
                  type="number"
                  value={c1}
                  onChange={(e) => setC1(Number(e.target.value))}
                  className="num-input"
                />
                <span className="math-label">x₁ +</span>
                <input
                  type="number"
                  value={c2}
                  onChange={(e) => setC2(Number(e.target.value))}
                  className="num-input"
                />
                <span className="math-label">x₂</span>
              </div>
            </div>

            <div className="card">
              <h2>2. Constraints</h2>
              {constraints.map((item, index) => (
                <div key={index} className="equation-row">
                  <input
                    type="number"
                    value={item.a}
                    onChange={(e) => updateConstraint(index, 'a', e.target.value)}
                    className="num-input"
                  />
                  <span className="math-label">x₁ +</span>
                  <input
                    type="number"
                    value={item.b}
                    onChange={(e) => updateConstraint(index, 'b', e.target.value)}
                    className="num-input"
                  />
                  <span className="math-label">x₂</span>
                  <select
                    value={item.sign}
                    onChange={(e) => updateConstraint(index, 'sign', e.target.value)}
                    className="select-box"
                  >
                    <option value="<=">≤</option>
                    <option value=">=">≥</option>
                    <option value="=">=</option>
                  </select>
                  <input
                    type="number"
                    value={item.rhs}
                    onChange={(e) => updateConstraint(index, 'rhs', e.target.value)}
                    className="num-input"
                  />
                  {constraints.length > 1 && (
                    <button onClick={() => removeConstraint(index)} className="btn-remove" title="Remove">
                      ✕
                    </button>
                  )}
                </div>
              ))}

              <p className="non-neg">
                <MathText latex="x_1, x_2 \ge 0" /> (Non-negativity constraint)
              </p>

              <div className="action-buttons">
                <button onClick={addConstraint} className="btn-secondary">
                  + Add Constraint
                </button>
                <button onClick={handleSolve} className="btn-primary">
                  Solve LPP
                </button>
              </div>
            </div>

            {/* Live Formatted Problem Preview */}
            <div className="card preview-card">
              <h3>Formulated Problem</h3>
              <p>
                <MathText latex={`\\text{${goal === 'MAX' ? 'Maximize' : 'Minimize'}} \\quad Z = ${c1}x_1 + ${c2}x_2`} />
              </p>
              <p className="sub-label">Subject to:</p>
              <ul className="preview-list">
                {constraints.map((c, i) => {
                  const texSign = c.sign === '<=' ? '\\le' : c.sign === '>=' ? '\\ge' : '=';
                  return (
                    <li key={i}>
                      <MathText latex={`${c.a}x_1 + ${c.b}x_2 ${texSign} ${c.rhs}`} />
                    </li>
                  );
                })}
                <li>
                  <MathText latex="x_1, x_2 \ge 0" />
                </li>
              </ul>
            </div>
          </div>

          {/* RIGHT PANEL: Graph & Solution */}
          <div className="output-panel">
            <SolutionSection goal={goal} c1={c1} c2={c2} constraints={constraints} solution={solution} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}