import { useState, type FormEvent } from "react";
import type { User } from "../types";
import { request } from "../api";
import { Modal } from "./ui";
export function UserDialog({
  token,
  user,
  onClose,
  onDone,
}: {
  token: string;
  user: User | null;
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(e.currentTarget));
    const body: Record<string, unknown> = {
      ...values,
      is_active: values.is_active === "true",
    };
    if (!body.password) delete body.password;
    try {
      await request(user ? `/users/${user.id}/` : "/users/", token, {
        method: user ? "PATCH" : "POST",
        body: JSON.stringify(body),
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
      title={user ? "Edit user access" : "Add a team member"}
      subtitle="Create and manage auditor or technician access."
      onClose={onClose}
      busy={busy}
    >
      <form onSubmit={submit}>
        <div className="modal-body">
          <label>
            Display name
            <input
              name="first_name"
              defaultValue={user?.first_name}
              maxLength={80}
              placeholder="e.g. Alex Morgan"
              autoFocus
            />
          </label>
          <label>
            Username
            <input
              name="username"
              defaultValue={user?.username}
              required
              maxLength={150}
              autoComplete="off"
            />
          </label>
          <div className="form-row">
            <label>
              Role
              <select name="role" defaultValue={user?.role || "auditor"}>
                <option value="auditor">Auditor · read only</option>
                <option value="technician">Technician · operations</option>
              </select>
            </label>
            <label>
              Account access
              <select
                name="is_active"
                defaultValue={String(user?.is_active ?? true)}
              >
                <option value="true">Active</option>
                <option value="false">Disabled</option>
              </select>
            </label>
          </div>
          <label>
            {user ? "Reset password (optional)" : "Password"}
            <input
              name="password"
              type="password"
              minLength={12}
              maxLength={128}
              required={!user}
              autoComplete="new-password"
              placeholder={
                user
                  ? "Leave blank to keep current password"
                  : "At least 12 characters"
              }
            />
          </label>
          <p className="small-note">
            Use a strong password with at least 12 characters. Common and
            entirely numeric passwords are rejected.
          </p>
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
          <button className="button primary" disabled={busy}>
            {busy ? "Saving…" : "Save user"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
