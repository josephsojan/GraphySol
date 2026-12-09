// src/components/SolutionSection.jsx
import Plot from 'react-plotly.js';
import MathText from './MathText';

export default function SolutionSection({ goal, c1, c2, constraints, solution }) {
  if (!solution) {
    return (
      <div className="card empty-state">
        <h3>Ready to Solve</h3>
        <p>Configure your objective function and constraints on the left, then click <strong>Solve LPP</strong> to generate the graph and step-by-step breakdown.</p>
      </div>
    );
  }

  const { status, lineSteps, cornerPoints, optimal, isRegionOpen } = solution;

  // Calculate smart axis limits from intercepts and corner points
  const interceptX = constraints.map((c) => (Math.abs(c.a) > 1e-7 ? Math.abs(c.rhs / c.a) : 0));
  const interceptY = constraints.map((c) => (Math.abs(c.b) > 1e-7 ? Math.abs(c.rhs / c.b) : 0));
  const maxX = Math.max(10, ...cornerPoints.map((p) => p.x * 1.35), ...interceptX.map((v) => v * 1.25));
  const maxY = Math.max(10, ...cornerPoints.map((p) => p.y * 1.35), ...interceptY.map((v) => v * 1.25));

  // Constraint lines
  const constraintTraces = constraints.map((c, idx) => {
    let xVals = [];
    let yVals = [];

    if (Math.abs(c.b) > 1e-7) {
      xVals = [0, maxX];
      yVals = [c.rhs / c.b, (c.rhs - c.a * maxX) / c.b];
    } else if (Math.abs(c.a) > 1e-7) {
      const xConst = c.rhs / c.a;
      xVals = [xConst, xConst];
      yVals = [0, maxY];
    }

    return {
      x: xVals,
      y: yVals,
      type: 'scatter',
      mode: 'lines',
      name: `C${idx + 1}: ${c.a}x₁ + ${c.b}x₂ ${c.sign} ${c.rhs}`,
      line: { width: 2.5 }
    };
  });

  // Feasible polygon shading (shown when region is closed and bounded)
  const feasiblePolygonTrace =
    !isRegionOpen && cornerPoints.length > 0
      ? [
          {
            x: [...cornerPoints.map((p) => p.x), cornerPoints[0].x],
            y: [...cornerPoints.map((p) => p.y), cornerPoints[0].y],
            fill: 'toself',
            fillcolor: 'rgba(16, 185, 129, 0.22)',
            line: { color: '#059669', width: 2 },
            type: 'scatter',
            mode: 'lines',
            name: 'Feasible Region'
          }
        ]
      : [];

  // Corner point markers
  const cornerMarkersTrace =
    cornerPoints.length > 0
      ? [
          {
            x: cornerPoints.map((p) => p.x),
            y: cornerPoints.map((p) => p.y),
            type: 'scatter',
            mode: 'markers+text',
            marker: { color: '#0f172a', size: 8 },
            text: cornerPoints.map((p) => `${p.name}(${p.x}, ${p.y})`),
            textposition: 'top right',
            name: 'Corner Points'
          }
        ]
      : [];

  // Optimal point star marker
  const optimalPointTrace =
    status === 'OPTIMAL' && optimal
      ? [
          {
            x: [optimal.x],
            y: [optimal.y],
            type: 'scatter',
            mode: 'markers',
            marker: { color: '#ef4444', size: 15, symbol: 'star' },
            name: `Optimal ${optimal.name}(${optimal.x}, ${optimal.y})`
          }
        ]
      : [];

  return (
    <div className="solution-wrapper">
      {/* Graph Card */}
      <div className="card">
        <h2>Graphical Representation</h2>
        {isRegionOpen && status !== 'INFEASIBLE' && (
          <p className="badge-info">
            Note: The feasible region is open (unbounded above/right); corner vertices are plotted below.
          </p>
        )}
        <div className="plot-container">
          <Plot
            data={[...feasiblePolygonTrace, ...constraintTraces, ...cornerMarkersTrace, ...optimalPointTrace]}
            layout={{
              autosize: true,
              height: 440,
              margin: { l: 50, r: 20, t: 30, b: 50 },
              xaxis: { title: 'x₁', range: [0, maxX], zeroline: true, gridcolor: '#e2e8f0' },
              yaxis: { title: 'x₂', range: [0, maxY], zeroline: true, gridcolor: '#e2e8f0' },
              legend: { orientation: 'h', y: -0.2 },
              hovermode: 'closest'
            }}
            useResizeHandler={true}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      {/* Step-by-Step Breakdown Card */}
      <div className="card">
        <h2>Step-by-Step Solution</h2>

        <div className="step-block">
          <h3>Step 1: Boundary Equations & Axis Intercepts</h3>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Constraint</th>
                  <th>Equation</th>
                  <th>x₁-Intercept (x₂ = 0)</th>
                  <th>x₂-Intercept (x₁ = 0)</th>
                </tr>
              </thead>
              <tbody>
                {lineSteps.map((s) => (
                  <tr key={s.id}>
                    <td>C{s.id}</td>
                    <td>
                      <MathText latex={s.equation} />
                    </td>
                    <td>{s.xIntercept}</td>
                    <td>{s.yIntercept}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="step-block">
          <h3>Step 2: Corner Point Evaluation</h3>

          {status === 'INFEASIBLE' && (
            <div className="alert alert-danger">
              <strong>Infeasible Solution:</strong> No point satisfies all constraints simultaneously.
            </div>
          )}

          {status === 'UNBOUNDED' && (
            <div className="alert alert-warning">
              <strong>Unbounded Solution:</strong> The feasible region extends infinitely in the direction of{' '}
              {goal === 'MAX' ? 'increasing' : 'decreasing'} <MathText latex="Z" />, so no finite optimal value exists.
            </div>
          )}

          {status === 'OPTIMAL' && (
            <>
              <p style={{ marginBottom: '10px' }}>
                Objective Function: <MathText latex={`Z = ${c1}x_1 + ${c2}x_2`} />
              </p>
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Vertex</th>
                      <th>Coordinates (x₁, x₂)</th>
                      <th>Value of Z</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cornerPoints.map((pt) => {
                      const isWinner = pt.name === optimal.name;
                      return (
                        <tr key={pt.name} className={isWinner ? 'row-winner' : ''}>
                          <td>{pt.name}</td>
                          <td>
                            ({pt.x}, {pt.y})
                          </td>
                          <td>
                            {pt.z} {isWinner && <span className="pill-win">{goal}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="alert alert-success">
                <strong>Optimal Solution:</strong> {goal === 'MAX' ? 'Maximum' : 'Minimum'}{' '}
                <MathText latex={`Z = ${optimal.z}`} /> at <MathText latex={`x_1 = ${optimal.x},\\ x_2 = ${optimal.y}`} />{' '}
                (Vertex <strong>{optimal.name}</strong>).
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}