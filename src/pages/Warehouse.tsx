import { useState } from "react";
import {
  LayoutGrid,
  Package,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  RefreshCw,
  Search,
  CircleHelp,
  Bot,
  ChevronRight,
  Clock3,
} from "lucide-react";
import type { Warehouse, Location } from "../types";
import { Stats } from "../components/Stats";
import { Badge, Activity, dateTime } from "../components/ui";

type Props = {
  data: Warehouse;
  selected: string | null;
  canOperate: boolean;
  onSelect: (code: string) => void;
  onLoad: () => void;
  onUnload: (location: Location) => void;
  onShuttle: () => void;
  onRefresh: () => Promise<void>;
};
export function WarehousePage({
  data,
  selected,
  canOperate,
  onSelect,
  onLoad,
  onUnload,
  onShuttle,
  onRefresh,
}: Props) {
  const [filter, setFilter] = useState<"all" | "free" | "occupied">("all");
  const location = data.locations.find((item) => item.code === selected);
  return (
    <>
      <Stats data={data} />
      <div className="warehouse-layout">
        <section className="panel floor-panel">
          <div className="panel-heading">
            <div>
              <h2>
                Warehouse floor <Badge>5 × 5 grid</Badge>
              </h2>
              <p>Select a location to inspect its details.</p>
            </div>
            <button
              className="icon-button"
              onClick={onRefresh}
              aria-label="Refresh warehouse"
            >
              <RefreshCw size={17} />
            </button>
          </div>
          <div className="floor-toolbar">
            <div className="segmented" aria-label="Filter locations">
              {(["all", "occupied", "free"] as const).map((value) => (
                <button
                  key={value}
                  className={filter === value ? "selected" : ""}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {value === "all"
                    ? "All locations"
                    : value[0].toUpperCase() + value.slice(1)}
                </button>
              ))}
            </div>
            <span className="floor-caption">NORTH FLOOR</span>
          </div>
          <div
            className="floor-grid"
            role="group"
            aria-label="Warehouse locations"
          >
            <div className="grid-corner" />
            {"ABCDE".split("").map((c) => (
              <div className="column-label" key={c}>
                {c}
              </div>
            ))}
            {[1, 2, 3, 4, 5].map((row) => (
              <div className="grid-row" key={row}>
                <span className="row-label">{row}</span>
                {"ABCDE".split("").map((column) => {
                  const code = column + row;
                  const loc = data.locations.find((item) => item.code === code);
                  const occupied = !!loc?.pallet;
                  return code === "A1" ? (
                    <button
                      key={code}
                      className={`location transfer ${selected === "A1" ? "chosen" : ""}`}
                      onClick={() => onSelect(code)}
                      aria-label="A1 transfer point"
                    >
                      <ArrowDownToLine size={21} />
                      <strong>A1</strong>
                      <span>Transfer point</span>
                    </button>
                  ) : (
                    <button
                      key={code}
                      className={`location ${occupied ? "occupied" : "free"} ${selected === code ? "chosen" : ""} ${filter !== "all" && (filter === "occupied") !== occupied ? "dimmed" : ""}`}
                      onClick={() => onSelect(code)}
                      aria-label={`${code} ${occupied ? "Occupied" : "Free"}`}
                      aria-pressed={selected === code}
                    >
                      {occupied ? (
                        <Package size={21} />
                      ) : (
                        <span className="free-mark">
                          <Plus size={19} />
                        </span>
                      )}
                      <strong>{code}</strong>
                      <span>{occupied ? loc!.pallet!.number : "Free"}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="floor-footer">
            <div className="legend">
              <span>
                <i className="legend-swatch free" />
                Free
              </span>
              <span>
                <i className="legend-swatch occupied" />
                Occupied
              </span>
              <span>
                <i className="legend-swatch transfer" />
                Transfer point
              </span>
            </div>
            <span className="muted">1 pallet per location</span>
          </div>
        </section>
        <div className="right-column">
          <section className="panel detail-panel">
            <div className="panel-heading">
              <h2>Location details</h2>
              {selected && <Badge>{selected}</Badge>}
            </div>
            {selected === "A1" ? (
              <div className="location-details">
                <span className="detail-illustration transfer">
                  <ArrowDownToLine size={32} />
                </span>
                <h3>Transfer point A1</h3>
                <p className="muted">
                  Pallets enter and leave through this point. Transfers complete
                  immediately; A1 never counts as storage.
                </p>
                <Badge tone="blue">Transfer only</Badge>
              </div>
            ) : location ? (
              <div className="location-details">
                <div
                  className={`location-detail-title ${location.pallet ? "red" : "green"}`}
                >
                  <span className="detail-illustration">
                    <Package size={30} />
                  </span>
                  <div>
                    <h3>Location {location.code}</h3>
                    <Badge tone={location.pallet ? "red" : "green"}>
                      {location.pallet ? "Occupied" : "Available"}
                    </Badge>
                  </div>
                </div>
                {location.pallet ? (
                  <>
                    <h3 className="product-title">{location.pallet.product}</h3>
                    <dl className="detail-list">
                      <div>
                        <dt>Pallet number</dt>
                        <dd>{location.pallet.number}</dd>
                      </div>
                      <div>
                        <dt>Barcode</dt>
                        <dd className="mono">{location.pallet.barcode}</dd>
                      </div>
                      <div>
                        <dt>Quantity</dt>
                        <dd>
                          {location.pallet.quantity.toLocaleString()} units
                        </dd>
                      </div>
                      <div>
                        <dt>Loaded</dt>
                        <dd>{dateTime(location.pallet.loaded_at)}</dd>
                      </div>
                    </dl>
                    {canOperate && (
                      <button
                        className="button outline full"
                        onClick={() => {
                          onUnload(location);
                        }}
                      >
                        <ArrowUpFromLine size={17} />
                        Unload pallet
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <p className="muted">
                      This location is ready for its next pallet.
                    </p>
                    {canOperate && (
                      <button
                        className="button primary full"
                        onClick={() => onLoad()}
                      >
                        <Plus size={17} />
                        Load here
                      </button>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="selection-empty">
                <div className="selection-art">
                  <LayoutGrid size={34} />
                  <span>
                    <Search size={16} />
                  </span>
                </div>
                <h3>A place for every pallet</h3>
                <p>
                  Select a location on the floor to see pallet information and
                  available actions.
                </p>
                <span className="small-note">
                  <CircleHelp size={14} />
                  A1 is the shared transfer point
                </span>
              </div>
            )}
          </section>
          <section className="shuttle-mini panel">
            <span className="shuttle-icon">
              <Bot size={27} />
            </span>
            <div>
              <h3>{data.shuttle?.identifier || "Shuttle unavailable"}</h3>
              <p>
                {data.shuttle?.status || "No shuttle configured"} <span>·</span>{" "}
                {data.shuttle?.battery ?? "—"}% battery
              </p>
            </div>
            <button
              className="icon-button"
              aria-label="View shuttle status"
              onClick={() => onShuttle()}
            >
              <ChevronRight size={19} />
            </button>
          </section>
        </div>
      </div>
      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent activity</h2>
            <p>The latest pallet movements across your warehouse.</p>
          </div>
          <Badge>
            <Clock3 size={13} />
            Latest movements
          </Badge>
        </div>
        <Activity movements={data.movements} />
      </section>
    </>
  );
}
