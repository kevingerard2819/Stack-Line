import {
  LayoutGrid,
  Package,
  CheckCircle2,
  ChartNoAxesCombined,
} from "lucide-react";
import type { Warehouse } from "../types";
export function Stats({ data }: { data: Warehouse }) {
  const free = data.capacity - data.occupied;
  return (
    <div className="stats-grid">
      <div className="stat-card">
        <span className="stat-icon blue">
          <LayoutGrid size={21} />
        </span>
        <span className="stat-label">Storage locations</span>
        <strong>
          {data.capacity}
          <small>Total capacity</small>
        </strong>
        <span className="stat-foot">A1 transfer point excluded</span>
      </div>
      <div className="stat-card">
        <span className="stat-icon red">
          <Package size={21} />
        </span>
        <span className="stat-label">Occupied</span>
        <strong>
          {data.occupied}
          <small>pallets in stock</small>
        </strong>
        <span className="stat-foot">
          <i className="mini-dot red" />
          {Math.round((data.occupied / data.capacity) * 100)}% of storage
          capacity
        </span>
      </div>
      <div className="stat-card">
        <span className="stat-icon green">
          <CheckCircle2 size={21} />
        </span>
        <span className="stat-label">Available</span>
        <strong>
          {free}
          <small>free locations</small>
        </strong>
        <span className="stat-foot">
          <i className="mini-dot green" />
          Ready for incoming pallets
        </span>
      </div>
      <div className="stat-card">
        <span className="stat-icon purple">
          <ChartNoAxesCombined size={21} />
        </span>
        <span className="stat-label">Capacity used</span>
        <strong>
          {Math.round((data.occupied / data.capacity) * 100)}
          <span className="percent">%</span>
          <small>of {data.capacity} locations</small>
        </strong>
        <div className="capacity-bar">
          <span
            style={{ width: `${(data.occupied / data.capacity) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
