// App.tsx

import React, { useEffect, useState } from "react";
import { StatusBar, useColorScheme, View, ActivityIndicator, Alert } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { User, Permissions } from "./types";

import Navbar from "./screens/Navbar";
import HomeScreen from "./screens/HomeScreen";
import LoginScreen from "./screens/LoginScreen";
import RegisterScreen from "./screens/RegisterScreen";
import EventScreen from "./screens/EventScreen";
import ProposedScreen from "./screens/ProposedScreen";
import ApprovalsScreen from "./screens/ApprovalsScreen";
import ProfileScreen from "./screens/ProfileScreen";
import UsersScreen from "./screens/UsersScreen";
 

import { jwtDecode } from "jwt-decode";
import { getToken, deleteToken } from "./utils/token";

/* ---------- TYPES ---------- */
type Screen =
  | "home"
  | "login"
  | "register"
  | "events"
  | "propose"
  | "approvals"
  | "profile"
  | "users"; 

type TokenPayload = {
  id: number;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
  permissions: Permissions;
  exp: number;
};

const App: React.FC = () => {
  const isDarkMode = useColorScheme() === "dark";

  const [screen, setScreen] = useState<Screen>("home");
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = await getToken();
      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const decoded = jwtDecode<TokenPayload>(token);

        if (decoded.exp * 1000 < Date.now()) {
          await deleteToken();
          setCheckingAuth(false);
          return;
        }

        setUser({
          id: decoded.id,
          name: decoded.name,
          email: decoded.email,
          role: decoded.role,
          permissions: decoded.permissions ?? {
            view_events: false,
            propose_events: false,
            approve_events: false,
            manage_users: false,
          },
        });

        setScreen("events");
      } catch {
        await deleteToken();
      } finally {
        setCheckingAuth(false);
      }
    };

    initAuth();
  }, []);

  const logout = async () => {
    await deleteToken();
    setUser(null);
    setScreen("home");
  };

  const guardAdmin = () => {
    if (!user || !user.permissions.manage_users) {
      Alert.alert("Access denied", "Admins only");
      setScreen("events");
      return false;
    }
    return true;
  };

  if (checkingAuth) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />

      <View style={{ flex: 1 }}>
        <Navbar
          user={user}
          goHome={() => setScreen("home")}
          goLogin={() => setScreen("login")}
          goRegister={() => setScreen("register")}
          goEvents={() => setScreen("events")}
          goPropose={() => setScreen("propose")}
          goApprovals={() => setScreen("approvals")}
          goUsers={() => {
            if (guardAdmin()) setScreen("users");
          }}
          goProfile={() => setScreen("profile")}
          logout={logout}
        />

        <View style={{ flex: 1 }}>
          {screen === "home" && (
            <HomeScreen
              user={user}
              goLogin={() => setScreen("login")}
              goRegister={() => setScreen("register")}
              goPropose={() => setScreen("propose")}
              goEvents={() => setScreen("events")}
            />
          )}

          {screen === "login" && (
            <LoginScreen
              goRegister={() => setScreen("register")}
              onLogin={(u) => {
                setUser(u);
                setScreen("events");
              }}
            />
          )}

          {screen === "register" && (
            <RegisterScreen
              goLogin={() => setScreen("login")}
              onRegister={(u) => {
                setUser(u)
                setScreen("events");
              }}
            />
          )}

          {screen === "events" && user && user.permissions?.view_events && (
            <EventScreen user={user} />
          )}

          {screen === "propose" && user && user.permissions?.propose_events && (
            <ProposedScreen user={user} />
          )}

          {screen === "approvals" &&
            user &&
            user.permissions?.approve_events && (
              <ApprovalsScreen user={user} />
            )}

          {screen === "users" &&
            user &&
            user.permissions?.manage_users && (
              <UsersScreen user={user} />
            )}

          {screen === "profile" && user && (
            <ProfileScreen user={user} setUser={setUser} />
          )}
        </View>
      </View>
    </SafeAreaProvider>
  );
};

export default App;
