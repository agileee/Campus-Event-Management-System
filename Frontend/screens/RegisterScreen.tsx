//screens/RegisterScreen.tsx
 
import React, { useState } from "react";
import { User } from "../types";
import { jwtDecode } from "jwt-decode";
import { API_BASE } from "../config/api";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";


import { saveToken } from "../utils/token";

type RegisterScreenProps = {
  goLogin: () => void;
  onRegister: (user: User) => void;
};

const RegisterScreen: React.FC<RegisterScreenProps> = ({ goLogin, onRegister }) => {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"student" | "teacher" | "admin">("student");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs: typeof errors = {};

    if (!name.trim()) errs.name = "Name required";

    if (!email.trim()) {
      errs.email = "Email required";
    } else {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(email)) errs.email = "Invalid email";
    }

    if (!password) {
      errs.password = "Password required";
    } else {
      const passRe = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/;
      if (!passRe.test(password)) {
        errs.password = "Must contain uppercase, lowercase & digit";
      }
    }

    if (password !== confirm) errs.confirm = "Passwords don't match";

    return errs;
  };

  const submit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Registration failed");
      }

      if (!data.token) {
          throw new Error("Token missing from server");
      }
      
      await saveToken(data.token);
      const decoded: any = jwtDecode(data.token);

      onRegister({
        ...data.user,
        permissions: decoded.permissions ?? {
          view_events: false,
          propose_events: false,
          approve_events: false,
          manage_users: false,
        },
      });


    } catch (err: any) {
      Alert.alert(
        "Registration Failed",
        err.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.card}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>
            Register as Student, Teacher or Admin
          </Text>

          {/* Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <TextInput
              style={styles.input}
              placeholder="Your Name"
              value={name}
              onChangeText={setName}
            />
            {errors.name && <Text style={styles.error}>{errors.name}</Text>}
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@college.edu"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            {errors.email && <Text style={styles.error}>{errors.email}</Text>}
          </View>

          {/* Role */}
          <View style={styles.field}>
            <Text style={styles.label}>Role</Text>
            <View style={styles.roleRow}>
              {(["student", "teacher", "admin"] as const).map(r => (
                <TouchableOpacity
                  key={r}
                  style={[
                    styles.roleBtn,
                    role === r && styles.roleActive,
                  ]}
                  onPress={() => setRole(r)}
                >
                  <Text
                    style={[
                      styles.roleText,
                      role === r && styles.roleTextActive,
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Passwords */}
          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              {errors.password && (
                <Text style={styles.error}>{errors.password}</Text>
              )}
            </View>

            <View style={styles.half}>
              <Text style={styles.label}>Confirm</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                value={confirm}
                onChangeText={setConfirm}
              />
              {errors.confirm && (
                <Text style={styles.error}>{errors.confirm}</Text>
              )}
            </View>
          </View>

          {/* Register Button */}
          <TouchableOpacity
            style={styles.button}
            onPress={submit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Register</Text>
            )}
          </TouchableOpacity>

          {/* Switch to Login */}
          <Text style={styles.footer}>
            Already have an account?{" "}
            <Text style={styles.link} onPress={goLogin}>
              Login
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default RegisterScreen;

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    padding: 16,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 13,
    textAlign: "center",
    color: "#64748b",
    marginTop: 4,
  },
  field: {
    marginTop: 14,
  },
  label: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5f5",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0f172a",
  },
  row: {
    flexDirection: "row",
    gap: 12,
    marginTop: 14,
  },
  half: {
    flex: 1,
  },
  error: {
    fontSize: 11,
    color: "#dc2626",
    marginTop: 4,
  },
  roleRow: {
    flexDirection: "row",
    gap: 8,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#cbd5f5",
    borderRadius: 8,
    alignItems: "center",
  },
  roleActive: {
    backgroundColor: "#eef2ff",
    borderColor: "#4f46e5",
  },
  roleText: {
    fontSize: 13,
    color: "#334155",
  },
  roleTextActive: {
    color: "#4f46e5",
    fontWeight: "500",
  },
  button: {
    backgroundColor: "#4f46e5",
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 18,
    alignItems: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "500",
  },
  footer: {
    textAlign: "center",
    fontSize: 12,
    color: "#64748b",
    marginTop: 16,
  },
  link: {
    color: "#4f46e5",
    fontWeight: "500",
  },
});
