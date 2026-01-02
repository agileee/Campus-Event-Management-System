//screens/ProposedScreen.tsx

import React, { useState } from "react";
import { User } from "../types";
import { API_BASE } from "../config/api";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { getToken } from "../utils/token";


/* STRICT FORMAT: YYYY-MM-DD HH:MM */
const DATE_TIME_REGEX = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;

const ProposedScreen: React.FC<{ user: User }> = ({ user }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [auditorium, setAuditorium] = useState("");
  const [sponsor, setSponsor] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!title || !description || !dateTime) {
      return Alert.alert("Error", "Required fields missing");
    }

    if (!DATE_TIME_REGEX.test(dateTime)) {
      return Alert.alert(
        "Invalid Date & Time",
        "Use format: YYYY-MM-DD HH:MM\nExample: 2025-03-18 10:00"
      );
    }

    try {
      setLoading(true);
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");

      const res = await fetch(`${API_BASE}/propose-event`, {
        method: "POST",
        headers: { 
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, 
      },
        body: JSON.stringify({
          title,
          description,
          date: dateTime, // send exact format
          auditorium,
          sponsor,
        }),
      });

      const data = await res.json();
      if (!data.success) throw new Error();

      Alert.alert("Success", "Event proposed for approval");

      setTitle("");
      setDescription("");
      setDateTime("");
      setAuditorium("");
      setSponsor("");
    } catch {
      Alert.alert("Session expired", "Please login again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Propose New Event</Text>

        <Text style={styles.label}>Event Title *</Text>
        <TextInput
          style={styles.input}
          placeholder="Tech Symposium 2025"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Description *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Brief description of the event"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.label}>Date & Time (IST) *</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD HH:MM"
          value={dateTime}
          onChangeText={setDateTime}
        />

        <View style={styles.helpBox}>
          <Text style={styles.helpText}>
            • Use a SPACE between date and time{"\n"}
            • Use 24-hour format{"\n"}
            • Do NOT include seconds{"\n"}
            Example: 2025-03-18 10:00
          </Text>
        </View>

        <Text style={styles.label}>Auditorium</Text>
        <TextInput
          style={styles.input}
          placeholder="Main Auditorium"
          value={auditorium}
          onChangeText={setAuditorium}
        />

        <Text style={styles.label}>Sponsor (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Department / Company"
          value={sponsor}
          onChangeText={setSponsor}
        />

        <TouchableOpacity style={styles.btn} onPress={submit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Submit for Approval</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ProposedScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  container: {
    padding: 18,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0f172a",
  },
  subheading: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 18,
  },
  label: {
    paddingTop:20,
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 14,
    fontSize: 15,
  },
  textArea: {
    height: 110,
    textAlignVertical: "top",
  },
  helpBox: {
    backgroundColor: "#eef2ff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  helpText: {
    fontSize: 12,
    color: "#3730a3",
    lineHeight: 18,
  },
  btn: {
    backgroundColor: "#4f46e5",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
