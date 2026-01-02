//screens/ApprovalScreen.tsx
 
import React, { useEffect, useState } from "react";
import { User } from "../types";
import { API_BASE } from "../config/api";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";

import { getToken } from "../utils/token";

type Event = {
  id: number;
  title: string;
  description: string;
  date: string;
};


const ApprovalsScreen: React.FC<{ user: User }> = ({ user }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const token = await getToken();
      if (!token) throw new Error("No token");

      const res = await fetch(`${API_BASE}/pending-events`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

      if (!res.ok) throw new Error("Unauthorized");

      const data = await res.json();
      setEvents(data);
    } catch {
      Alert.alert("Session expired", "Please login again");
    } finally {
      setLoading(false);
    }
  };

  const review = async (id: number, action: "approve" | "reject") => {
    try {
      const token = await getToken();
      if (!token) throw new Error("No token");

      const res = await fetch(`${API_BASE}/review-event/${id}`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
       },
        body: JSON.stringify({ action }),
      });

      if (!res.ok) throw new Error("Action failed");

      setEvents(prev => prev.filter(e => e.id !== id));
    } catch {
      Alert.alert("Error", "Action failed");
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Pending Approvals</Text>

      {events.length ? (
        events.map(e => (
          <View key={e.id} style={styles.card}>
            <Text style={styles.title}>{e.title}</Text>
            <Text style={styles.desc}>{e.description}</Text>
            <Text style={styles.meta}>{new Date(e.date).toLocaleString()}</Text>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.btn, styles.approve]}
                onPress={() => review(e.id, "approve")}
              >
                <Text style={styles.btnText}>Approve</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, styles.reject]}
                onPress={() => review(e.id, "reject")}
              >
                <Text style={styles.btnText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      ) : (
        <Text style={styles.empty}>No pending events</Text>
      )}
    </ScrollView>
  );
};

export default ApprovalsScreen;

const styles = StyleSheet.create({
  page: { flex:1, backgroundColor: "#f1f5f9" },
  container: { padding: 16 },
  heading: { fontSize: 22, fontWeight: "600", marginBottom: 16 },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  title: { fontSize: 16, fontWeight: "600" },
  desc: { fontSize: 13, color: "#475569", marginVertical: 6 },
  meta: { fontSize: 11, color: "#94a3b8" },
  actions: { flexDirection: "row", gap: 10, marginTop: 10 },
  btn: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  approve: { backgroundColor: "#16a34a" },
  reject: { backgroundColor: "#dc2626" },
  btnText: { color: "#fff", fontWeight: "600" },
  empty: { textAlign: "center", color: "#64748b", marginTop: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
