import type { Location } from "../types";
import { Badge, Empty, dateTime } from "../components/ui";
export function Inventory({
  locations,
  query,
  onSelect,
}: {
  locations: Location[];
  query: string;
  onSelect: (code: string) => void;
}) {
  const rows = locations.filter(
    (item) =>
      item.pallet &&
      `${item.code} ${item.pallet.number} ${item.pallet.product} ${item.pallet.barcode}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return rows.length ? (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Pallet / product</th>
            <th>Barcode</th>
            <th>Location</th>
            <th>Quantity</th>
            <th>Loaded</th>
            <th>
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ code, pallet }) => (
            <tr key={code}>
              <td>
                <strong>{pallet!.number}</strong>
                <span className="table-secondary">{pallet!.product}</span>
              </td>
              <td className="mono">{pallet!.barcode}</td>
              <td>
                <Badge tone="blue">{code}</Badge>
              </td>
              <td>{pallet!.quantity.toLocaleString()} units</td>
              <td>{dateTime(pallet!.loaded_at)}</td>
              <td>
                <button className="text-button" onClick={() => onSelect(code)}>
                  View details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty title={query ? "No matching pallets" : "Your warehouse is empty"}>
      {query
        ? "Try another product, pallet number, or location."
        : "Load your first pallet to start tracking inventory."}
    </Empty>
  );
}
