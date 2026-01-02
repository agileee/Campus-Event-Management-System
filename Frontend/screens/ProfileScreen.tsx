// screens/ProfileScreen.tsx

import React, { useState } from "react";
import { User } from "../types";
import { API_BASE } from "../config/api";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import { getToken } from "../utils/token"; 

type Props = {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
};

const ProfileScreen: React.FC<Props> = ({ user, setUser }) => {
  const [mode, setMode] = useState<"view" | "editProfile" | "editPassword">(
    "view"
  );

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  /* ---------- UPDATE NAME + EMAIL ---------- */
  const updateProfile = async () => {
    if (!name.trim() || !email.trim()) {
      return Alert.alert("Error", "Name and email required");
    }

    try {
      setLoading(true);
      const token = await getToken();
      if (!token) throw new Error();

      const res = await fetch(`${API_BASE}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error();

      // ✅ IMPORTANT: keep permissions
      setUser(prev =>
        prev
          ? {
              ...prev,
              name,
              email,
            }
          : prev
      );

      Alert.alert("Success", "Profile updated");
      setMode("view");
    } catch {
      Alert.alert("Error", "Update failed");
      setName(user.name);
      setEmail(user.email);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- CHANGE PASSWORD ---------- */
  const changePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      return Alert.alert("Error", "All fields required");
    }

    if (newPassword !== confirmPassword) {
      return Alert.alert("Error", "Passwords do not match");
    }

    try {
      setLoading(true);
      const token = await getToken();
      if (!token) throw new Error();

      const res = await fetch(`${API_BASE}/change-password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok || !data.success)
        throw new Error(data.message || "Password change failed");

      Alert.alert("Success", "Password changed");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("view");
    } catch (e: any) {
      Alert.alert("Error", e?.message || "Password change failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.heading}>My Profile</Text>

          {/* ---------- VIEW MODE ---------- */}
          {mode === "view" && (
            <>
              <View style={styles.row}>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.value}>{user.name}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{user.email}</Text>
              </View>

              <View style={styles.row}>
                <Text style={styles.label}>Role</Text>
                <Text style={styles.value}>{user.role}</Text>
              </View>

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={() => setMode("editProfile")}
              >
                <Text style={styles.btnText}>Change Name / Email</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => setMode("editPassword")}
              >
                <Text style={styles.btnText}>Change Password</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ---------- EDIT PROFILE ---------- */}
          {mode === "editProfile" && (
            <>
              <Text style={styles.label}>Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={updateProfile}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>Save Changes</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setMode("view");
                  setName(user.name);
                  setEmail(user.email);
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}

          {/* ---------- EDIT PASSWORD ---------- */}
          {mode === "editPassword" && (
            <>
              <TextInput
                style={styles.input}
                placeholder="Current password"
                secureTextEntry
                value={oldPassword}
                onChangeText={setOldPassword}
              />

              <TextInput
                style={styles.input}
                placeholder="New password"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />

              <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={changePassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>Update Password</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setMode("view");
                  setOldPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default ProfileScreen;

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f1f5f9" },
  scroll: { flexGrow: 1, paddingTop: 150, paddingBottom: 20 },
  card: {
    margin: 16,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
  },
  heading: { fontSize: 22, fontWeight: "600", marginBottom: 20 },
  row: { marginBottom: 12 },
  label: { fontSize: 12, color: "#64748b" },
  value: { fontSize: 15, fontWeight: "500", color: "#0f172a" },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5f5",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    color: "#0f172a",
  },
  primaryBtn: {
    backgroundColor: "#4f46e5",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  secondaryBtn: {
    backgroundColor: "#0f766e",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  btnText: { color: "#ffffff", fontWeight: "600" },
  cancelBtn: { marginTop: 10, padding: 12, alignItems: "center" },
  cancelText: { color: "#334155", fontWeight: "600" },
});
