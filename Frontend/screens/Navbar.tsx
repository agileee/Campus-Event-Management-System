// screens/Navbar.tsx

import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";

import { User } from "../types";

type NavbarProps = {
  user: User | null;
  goHome: () => void;
  goLogin: () => void;
  goRegister: () => void;
  goEvents: () => void;
  goPropose: () => void;
  goApprovals: () => void;
  goUsers: () => void; 
  goProfile: () => void;
  logout: () => void;
};

const Navbar: React.FC<NavbarProps> = ({
  user,
  goHome,
  goLogin,
  goRegister,
  goEvents,
  goPropose,
  goApprovals,
  goUsers,
  goProfile,
  logout,
}) => {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* ROW 1 */}
        <View style={styles.rowOne}>
          <TouchableOpacity style={styles.brand} onPress={goHome}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>CE</Text>
            </View>
            <View>
              <Text style={styles.title}>Campus Events</Text>
              <Text style={styles.subtitle}>
                Organize · Approve · Celebrate
              </Text>
            </View>
          </TouchableOpacity>

          {!user && (
            <View style={styles.authButtons}>
              <TouchableOpacity style={styles.outlineBtn} onPress={goLogin}>
                <Text style={styles.outlineText}>Login</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.primaryBtn} onPress={goRegister}>
                <Text style={styles.primaryText}>Register</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* ROW 2 */}
        {user && (
          <View style={styles.rowTwo}>
            <View style={styles.linksRow}>
              {user.permissions?.view_events && (
                <TouchableOpacity onPress={goEvents}>
                  <Text style={styles.link}>Events</Text>
                </TouchableOpacity>
              )}

              {user.permissions?.propose_events && (
                <TouchableOpacity onPress={goPropose}>
                  <Text style={styles.link}>Propose</Text>
                </TouchableOpacity>
              )}

              {user.permissions?.approve_events && (
                <TouchableOpacity onPress={goApprovals}>
                  <Text style={styles.link}>Approvals</Text>
                </TouchableOpacity>
              )}

              {user.permissions?.manage_users && (
                <TouchableOpacity onPress={goUsers}>
                  <Text style={[styles.link, styles.admin]}>
                    Users
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.userActions}>
              <TouchableOpacity style={styles.userBadge} onPress={goProfile}>
                <Text style={styles.userText}>
                  {user.name} · {user.role}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.outlineBtn} onPress={logout}>
                <Text style={styles.outlineText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

export default Navbar;

/* ---------- STYLES ---------- */
const styles = StyleSheet.create({
  safe: { backgroundColor: "#ffffff" },
  container: {
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingHorizontal: 16,
    paddingTop: 35,
    paddingBottom: 12,
    gap: 10,
  },
  rowOne: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: "#ffffff", fontWeight: "700" },
  title: { fontSize: 16, fontWeight: "600", color: "#0f172a" },
  subtitle: { fontSize: 11, color: "#64748b" },
  authButtons: { flexDirection: "row", gap: 8 },

  rowTwo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  linksRow: { flexDirection: "row", gap: 14 },
  link: { fontSize: 12, color: "#334155" },
  admin: { color: "#334155", fontWeight: "600" },

  userActions: { flexDirection: "row", alignItems: "center", gap: 8 },

  userBadge: {
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  userText: { fontSize: 12, color: "#334155" },

  outlineBtn: {
    borderWidth: 1,
    borderColor: "#cbd5f5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  outlineText: { fontSize: 12, color: "#334155" },

  primaryBtn: {
    backgroundColor: "#4f46e5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  primaryText: { fontSize: 12, color: "#ffffff", fontWeight: "500" },
});
