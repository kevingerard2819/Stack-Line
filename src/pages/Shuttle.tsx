import { Bot, Check, BatteryFull } from "lucide-react";
import type { Warehouse } from "../types";
import { Badge, Empty, Activity } from "../components/ui";
export function ShuttlePage({ data }: { data: Warehouse }) {
  const shuttle = data.shuttle;
  return (
    <>
      <section className="panel shuttle-page">
        {shuttle ? (
          <>
            <div className="shuttle-visual">
              <div className="shuttle-orbit">
                <Bot size={84} strokeWidth={1.3} />
              </div>
              <Badge tone="green">
                <Check size={14} />
                {shuttle.status}
              </Badge>
            </div>
            <div className="shuttle-description">
              <div className="eyebrow">WAREHOUSE SHUTTLE</div>
              <h2>{shuttle.identifier}</h2>
              <p>Transfers pallets between A1 and the 24 storage locations.</p>
              <dl className="detail-list">
                <div>
                  <dt>Operational status</dt>
                  <dd>
                    <Badge tone="green">{shuttle.status}</Badge>
                  </dd>
                </div>
                <div>
                  <dt>Battery level</dt>
                  <dd>
                    <BatteryFull size={21} />
                    {shuttle.battery}%
                  </dd>
                </div>
                <div>
                  <dt>Transfer point</dt>
                  <dd>A1</dd>
                </div>
                <div>
                  <dt>Movement mode</dt>
                  <dd>Immediate transfer</dd>
                </div>
              </dl>
              <div className="battery-track">
                <span style={{ width: `${shuttle.battery}%` }} />
              </div>
              <p className="small-note">
                Status and battery are stored values. This assessment does not
                connect to physical hardware or simulate battery usage.
              </p>
            </div>
          </>
        ) : (
          <Empty title="No shuttle configured">
            Run the demo setup command to prepare your warehouse shuttle.
          </Empty>
        )}
      </section>
      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h2>Recent transfers</h2>
            <p>Latest recorded load and unload operations.</p>
          </div>
        </div>
        <Activity movements={data.movements} />
      </section>
    </>
  );
}
