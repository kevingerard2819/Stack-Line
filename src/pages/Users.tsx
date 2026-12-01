import { useState, useCallback, useEffect } from "react";
import { Plus, ShieldCheck } from "lucide-react";
import type { User } from "../types";
import { request } from "../api";
import { Badge } from "../components/ui";
import { UserDialog } from "../components/UserDialog";
export function UsersPage({
  token,
  onMessage,
}: {
  token: string;
  onMessage: (text: string) => void;
}) {
  const [users, setUsers] = useState<User[]>([]),
    [editing, setEditing] = useState<User | "new" | null>(null),
    [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      setUsers(await request<User[]>("/users/", token));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token]);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>
            Warehouse team <Badge>{users.length}</Badge>
          </h2>
          <p>Auditors inspect. Technicians operate. Admins manage access.</p>
        </div>
        <button className="button primary" onClick={() => setEditing("new")}>
          <Plus size={17} />
          Add user
        </button>
      </div>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Team member</th>
              <th>Username</th>
              <th>Role</th>
              <th>Access</th>
              <th>Manage</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="user-cell">
                    <span className="avatar light">
                      {(user.first_name || user.username)
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    <strong>{user.first_name || user.username}</strong>
                  </div>
                </td>
                <td>{user.username}</td>
                <td>
                  <Badge tone={user.role === "admin" ? "blue" : "neutral"}>
                    {user.role}
                  </Badge>
                </td>
                <td>
                  <Badge tone={user.is_active ? "green" : "red"}>
                    {user.is_active ? "Active" : "Disabled"}
                  </Badge>
                </td>
                <td>
                  {user.role === "admin" ? (
                    <span className="muted">Protected admin</span>
                  ) : (
                    <button
                      className="text-button"
                      onClick={() => setEditing(user)}
                    >
                      Edit access
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="chart-note">
        <ShieldCheck size={18} />
        <p>
          Disabling access or changing a password or role revokes the user's
          current session. Admin accounts are protected from changes in this
          interface.
        </p>
      </div>
      {editing && (
        <UserDialog
          token={token}
          user={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onDone={async () => {
            setEditing(null);
            await load();
            onMessage("User access saved.");
          }}
        />
      )}
    </section>
  );
}
