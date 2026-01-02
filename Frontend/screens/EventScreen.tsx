//screens/EventScreen.tsx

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
  status: "approved" | "pending" | "rejected";
  sponsor?: string;
  auditorium?: {
    name: string;
  };
};


const EventScreen: React.FC<{ user: User }> = ({ user }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      if (!token) throw new Error("No token");

      const res = await fetch(`${API_BASE}/events`, {
        headers: {
        Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Unauthorized");
      }

      const data = await res.json();
      setEvents(data);
    } catch (err) {
        Alert.alert("Session expired", "Please login again");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

const handleDelete = async (id: number) => {
    const token = await getToken();
    if (!token) return;
    Alert.alert("Delete Event", "Are you sure?", [
    { text: "Cancel", style: "cancel" },
    {
      text: "Delete",
      style: "destructive",
      onPress: async () => {
        try {
          setBusyId(id);

          const res = await fetch(
            `${API_BASE}/events/${id}`,{  
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
              },
         });
         

          const data = await res.json();

          if (!res.ok || !data.success) {
            throw new Error(data.message || "Delete failed");
          }

          setEvents(prev => prev.filter(e => e.id !== id));
        } catch {
          Alert.alert("Error", "Delete failed");
        } finally {
          setBusyId(null);
        }
      },
    },
  ]);
};


  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>Approved Events</Text>

      {events.length ? (
        events.map(e => (
          <View key={e.id} style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.cardContent}>
                <Text style={styles.title}>{e.title}</Text>

                <Text style={styles.description} numberOfLines={3}>
                  {e.description}
                </Text>

                <Text style={styles.meta}>
                  {new Date(e.date).toLocaleString()} •{" "}
                  {e.auditorium?.name ?? "Auditorium TBD"}
                </Text>
              </View>

              <View style={styles.cardSide}>
                <View style={styles.status}>
                  <Text style={styles.statusText}>{e.status}</Text>
                </View>

                <Text style={styles.sponsor}>
                  {e.sponsor ?? "No sponsor"}
                </Text>

                {user.role === "admin" && (
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(e.id)}
                    disabled={busyId === e.id}
                  >
                    {busyId === e.id ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.deleteText}>Delete</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        ))
      ) : (
        <Text style={styles.empty}>No approved events yet.</Text>
      )}
    </ScrollView>
  );
};

export default EventScreen;

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  page: {
    backgroundColor: "#f1f5f9",
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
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
  cardTop: {
    flexDirection: "row",
    gap: 12,
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0f172a",
  },
  description: {
    fontSize: 13,
    color: "#475569",
    marginTop: 6,
  },
  meta: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 10,
  },
  cardSide: {
    alignItems: "flex-end",
    gap: 8,
  },
  status: {
    backgroundColor: "#dcfce7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    color: "#166534",
    textTransform: "capitalize",
  },
  sponsor: {
    fontSize: 11,
    color: "#64748b",
  },
  deleteBtn: {
    marginTop: 6,
    backgroundColor: "#dc2626",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "500",
  },
  empty: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 40,
    textAlign: "center",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f5f9",
  },
});
