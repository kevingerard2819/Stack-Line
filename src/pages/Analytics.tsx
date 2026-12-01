import { useState, useEffect } from "react";
import { CircleHelp, Package, ArrowDownToLine } from "lucide-react";
import type { Warehouse, Analytics } from "../types";
import { request } from "../api";
import { Badge } from "../components/ui";
import { Stats } from "../components/Stats";
export function AnalyticsPage({
  token,
  data,
}: {
  token: string;
  data: Warehouse;
}) {
  const [result, setResult] = useState<Analytics | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    request<Analytics>("/analytics/", token)
      .then((value) => {
        if (active) {
          setResult(value);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [token, data.updated_at]);
  if (error)
    return (
      <div className="error-banner" role="alert">
        {error}
      </div>
    );
  if (!result)
    return <div className="panel empty">Loading occupancy insights…</div>;
  return (
    <>
      <Stats data={data} />
      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h2>Storage capacity over time</h2>
            <p>Past 7 days · 24 storage locations · UTC</p>
          </div>
          <Badge>7 days</Badge>
        </div>
        <div className="chart-legend">
          <span>
            <i className="legend-swatch blue" />
            Occupied
          </span>
          <span>
            <i className="legend-swatch pale" />
            Free capacity
          </span>
        </div>
        <div
          className="occupancy-chart"
          role="img"
          aria-label="Seven-day occupancy chart. Daily occupied and free values are listed in the table below."
        >
          <div className="chart-y">
            {[24, 18, 12, 6, 0].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
          <div className="chart-bars">
            {result.history.map((day) => (
              <div className="chart-column" key={day.day}>
                <div
                  className="stacked-bar"
                  title={`${day.day}: ${day.occupied ?? "missing"} occupied, ${day.free ?? "missing"} free`}
                >
                  {day.occupied === null ? (
                    <span className="missing-bar">No data</span>
                  ) : (
                    <>
                      <span
                        className="free-bar"
                        style={{ height: `${(day.free! / 24) * 100}%` }}
                      >
                        {day.free! > 2 ? day.free : ""}
                      </span>
                      <span
                        className="occupied-bar"
                        style={{ height: `${(day.occupied / 24) * 100}%` }}
                      >
                        {day.occupied > 2 ? day.occupied : ""}
                      </span>
                    </>
                  )}
                </div>
                <span>
                  {new Date(`${day.day}T12:00:00Z`).toLocaleDateString(
                    undefined,
                    { weekday: "short", timeZone: "UTC" },
                  )}
                </span>
                <small>
                  {day.source === "live"
                    ? "Today · live"
                    : day.source === "sample"
                      ? "Sample"
                      : day.source === "missing"
                        ? "Missing"
                        : "Snapshot"}
                </small>
              </div>
            ))}
          </div>
        </div>
        <div className="chart-note">
          <CircleHelp size={18} />
          <p>
            Previous dates show synthetic daily closing occupancy or recorded
            snapshots. Today shows live stock. Sample history illustrates the
            chart and is independent of the seeded pallet movements; missing
            dates are never treated as zero.
          </p>
        </div>
        <details>
          <summary>View daily values</summary>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Date (UTC)</th>
                  <th>Occupied</th>
                  <th>Free</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {result.history.map((day) => (
                  <tr key={day.day}>
                    <td>{day.day}</td>
                    <td>{day.occupied ?? "No data"}</td>
                    <td>{day.free ?? "No data"}</td>
                    <td>{day.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </section>
      <div className="inspection-grid">
        <section className="panel inspection-card">
          <Package size={25} />
          <strong>{result.total_units.toLocaleString()}</strong>
          <h3>Units currently in stock</h3>
          <p>Sum of quantities across occupied locations.</p>
        </section>
        <section className="panel inspection-card">
          <ArrowDownToLine size={25} />
          <strong>{result.total_movements}</strong>
          <h3>Recorded movements</h3>
          <p>All retained load and unload events, including seed data.</p>
        </section>
      </div>
    </>
  );
}
