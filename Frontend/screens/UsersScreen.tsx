// screens/UsersScreen.tsx

import React, { useEffect, useState } from "react";
import { User, Permissions } from "../types";
import { API_BASE } from "../config/api";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  ActivityIndicator,
  Alert,
} from "react-native";

import { getToken } from "../utils/token";

type ManagedUser = {
  id: number;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
  permissions: Permissions;
};

const UsersScreen: React.FC<{ user: User }> = ({ user }) => {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  /* ---------- LOAD USERS ---------- */
  const loadUsers = async () => {
    try {
      const token = await getToken();
      if (!token) throw new Error();

      const res = await fetch(`${API_BASE}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error();

      const data = await res.json();
      setUsers(data);
    } catch {
      Alert.alert("Error", "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  /* ---------- UPDATE PERMISSION ---------- */
  const togglePermission = async (
    userId: number,
    key: keyof Permissions,
    value: boolean
  ) => {
    try {
      setSavingId(userId);

      const token = await getToken();
      if (!token) throw new Error();

      const res = await fetch(`${API_BASE}/users/${userId}/permissions`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          permission: key,
          value,
        }),
      });

      if (!res.ok) throw new Error();

      setUsers(prev =>
        prev.map(u =>
          u.id === userId
            ? {
                ...u,
                permissions: { ...u.permissions, [key]: value },
              }
            : u
        )
      );
    } catch {
      Alert.alert("Error", "Permission update failed");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Manage Users</Text>

      {users.map(u => (
        <View key={u.id} style={styles.card}>
          <View style={styles.userHeader}>
            <View>
              <Text style={styles.name}>{u.name}</Text>
              <Text style={styles.email}>{u.email}</Text>
            </View>
            <Text style={styles.role}>{u.role}</Text>
          </View>

          {/* ---- PERMISSIONS ---- */}
          <PermissionRow
            label="View Events"
            value={u.permissions.view_events}
            disabled={savingId === u.id}
            onChange={v =>
              togglePermission(u.id, "view_events", v)
            }
          />

          <PermissionRow
            label="Propose Events"
            value={u.permissions.propose_events}
            disabled={savingId === u.id}
            onChange={v =>
              togglePermission(u.id, "propose_events", v)
            }
          />

          <PermissionRow
            label="Approve Events"
            value={u.permissions.approve_events}
            disabled={savingId === u.id}
            onChange={v =>
              togglePermission(u.id, "approve_events", v)
            }
          />

          <PermissionRow
            label="Manage Users"
            value={u.permissions.manage_users}
            disabled={savingId === u.id || u.id === user.id}
            onChange={v =>
              togglePermission(u.id, "manage_users", v)
            }
          />

          {u.id === user.id && (
            <Text style={styles.note}>
              You cannot modify your own admin access
            </Text>
          )}
        </View>
      ))}
    </ScrollView>
  );
};

export default UsersScreen;

/* ---------- PERMISSION ROW ---------- */
const PermissionRow: React.FC<{
  label: string;
  value: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}> = ({ label, value, disabled, onChange }) => (
  <View style={styles.permRow}>
    <Text style={styles.permLabel}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onChange}
      disabled={disabled}
    />
  </View>
);

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f1f5f9" },
  container: { padding: 16, paddingBottom: 40 },

  heading: {
    fontSize: 22,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 16,
  },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },

  userHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
  },

  email: {
    fontSize: 12,
    color: "#64748b",
  },

  role: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4f46e5",
    textTransform: "uppercase",
  },

  permRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },

  permLabel: {
    fontSize: 14,
    color: "#334155",
  },

  note: {
    marginTop: 6,
    fontSize: 11,
    color: "#dc2626",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
