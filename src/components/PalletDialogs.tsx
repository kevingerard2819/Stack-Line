import { useState, type FormEvent } from "react";
import { ArrowDownToLine, Package } from "lucide-react";
import type { Warehouse, Location } from "../types";
import { request } from "../api";
import { Modal, Badge } from "./ui";
export function LoadDialog({
  token,
  data,
  initial,
  onClose,
  onDone,
}: {
  token: string;
  data: Warehouse;
  initial: string;
  onClose: () => void;
  onDone: (code: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const free = data.locations.filter((item) => !item.pallet);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await request("/loads/", token, {
        method: "POST",
        body: JSON.stringify({ ...values, quantity: Number(values.quantity) }),
      });
      await onDone(String(values.location));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title="Load a pallet"
      subtitle="Transfer goods from A1 to a free storage location."
      onClose={onClose}
      busy={busy}
    >
      <form onSubmit={submit}>
        <div className="modal-body">
          {!free.length ? (
            <div className="form-error" role="alert">
              The warehouse is full. Unload a pallet to free a location.
            </div>
          ) : (
            <>
              <div className="form-row">
                <label>
                  Pallet number
                  <input
                    name="number"
                    required
                    maxLength={40}
                    pattern="[A-Za-z0-9][A-Za-z0-9._\-]*"
                    placeholder="e.g. PLT-2001"
                    autoFocus
                  />
                </label>
                <label>
                  Barcode
                  <input
                    name="barcode"
                    required
                    maxLength={80}
                    pattern="[A-Za-z0-9][A-Za-z0-9._\-]*"
                    placeholder="e.g. STL-200001"
                  />
                </label>
              </div>
              <label>
                Product name
                <input
                  name="product"
                  required
                  maxLength={120}
                  placeholder="e.g. Control modules"
                />
              </label>
              <div className="form-row">
                <label>
                  Quantity
                  <input
                    name="quantity"
                    type="number"
                    required
                    min={1}
                    max={1000000}
                    step={1}
                    placeholder="Number of units"
                  />
                </label>
                <label>
                  Destination
                  <select name="location" required defaultValue={initial}>
                    <option value="" disabled>
                      Select location
                    </option>
                    {free.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.code} · Free
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="info-note">
                <ArrowDownToLine size={18} />
                <span>
                  The shuttle transfers your pallet immediately. Pallet numbers
                  and barcodes must be unique.
                </span>
              </div>
            </>
          )}
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button
            type="button"
            className="button outline"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="button primary" disabled={busy || !free.length}>
            {busy ? "Loading…" : "Confirm load"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function UnloadDialog({
  token,
  location,
  onClose,
  onDone,
}: {
  token: string;
  location: Location;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const pallet = location.pallet!;
  async function unload() {
    setBusy(true);
    setError("");
    try {
      await request("/unloads/", token, {
        method: "POST",
        body: JSON.stringify({ location: location.code, pallet_id: pallet.id }),
      });
      await onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title="Unload this pallet?"
      subtitle={`Return pallet ${pallet.number} from ${location.code} to A1.`}
      onClose={onClose}
      busy={busy}
    >
      <div className="modal-body">
        <div className="unload-summary">
          <Package size={30} />
          <div>
            <strong>{pallet.product}</strong>
            <p>
              {pallet.quantity.toLocaleString()} units · {pallet.number}
            </p>
          </div>
          <Badge>{location.code}</Badge>
        </div>
        <p>
          The pallet will leave warehouse stock and this storage location will
          become available. Its movement history will be retained.
        </p>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
      </div>
      <div className="modal-footer">
        <button className="button outline" disabled={busy} onClick={onClose}>
          Cancel
        </button>
        <button className="button danger" disabled={busy} onClick={unload}>
          {busy ? "Unloading…" : "Confirm unload"}
        </button>
      </div>
    </Modal>
  );
}
