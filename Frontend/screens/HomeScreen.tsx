import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

type User = {
  id: number;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
};

type Props = {
  user: User | null;
  goLogin: () => void;
  goRegister: () => void;
  goPropose: () => void;   
  goEvents: () => void; 
};

const HomeScreen: React.FC<Props> = ({ user, goLogin, goRegister, goPropose, goEvents }) => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>
          Make campus life vibrant — organize events that matter
        </Text>

        <Text style={styles.subtitle}>
          Propose talks, workshops and cultural nights. Teachers and admins can
          review and approve.
        </Text>

        <View style={styles.actions}>
          {user ? (
            <>
              <TouchableOpacity style={styles.primaryBtn} onPress={goPropose}>
                <Text style={styles.primaryText}>Propose an event</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.outlineBtn} onPress={goEvents}>
                <Text style={styles.outlineText}>Browse events</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.primaryBtn} onPress={goLogin}>
                <Text style={styles.primaryText}>Login to propose</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.outlineBtn} onPress={goRegister}>
                <Text style={styles.outlineText}>Create account</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {!user && (
        <View style={styles.features}>
          {[
            {
              title: "Propose events",
              text: "Share ideas and host workshops, talks and socials.",
            },
            {
              title: "Approve & manage",
              text: "Teachers & admins can review proposals.",
            },
            {
              title: "Find events",
              text: "Browse upcoming campus events easily.",
            },
          ].map((f, i) => (
            <View key={i} style={styles.featureCard}>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f1f5f9",
    paddingTop: 60,
    paddingLeft: 20,
    paddingRight: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0f172a",
  },
  subtitle: {
    fontSize: 14,
    color: "#475569",
    marginTop: 10,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    flexWrap: "wrap",
  },
  primaryBtn: {
    backgroundColor: "#4f46e5",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  primaryText: {
    color: "#ffffff",
    fontWeight: "600",
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: "#cbd5f5",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  outlineText: {
    color: "#334155",
  },
  features: {
    marginTop: 24,
    gap: 14,
  },
  featureCard: {
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  featureTitle: {
    fontWeight: "600",
    color: "#0f172a",
  },
  featureText: {
    marginTop: 6,
    fontSize: 13,
    color: "#64748b",
  },
});
