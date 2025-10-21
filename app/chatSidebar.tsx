import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const SIDEBAR_WIDTH = screenWidth * 0.7;

interface ChatSidebarProps {
  history: { id: number; title: string }[];
  onSelectChat: (id: number) => void;
  onOpenSettings: () => void;
}

export default function ChatSidebar({
  history,
  onSelectChat,
  onOpenSettings,
}: ChatSidebarProps) {
  const [visible, setVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;

  const toggleSidebar = () => {
    Animated.timing(slideAnim, {
      toValue: visible ? -SIDEBAR_WIDTH : 0,
      duration: 30,
      useNativeDriver: true,
    }).start();
    setVisible(!visible);
  };

  return (
    <>
      {/* Sidebar */}
      <Animated.View
        style={[
          styles.sidebar,
          {
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.sidebarTitle}>Chat History</Text>
        </View>

        <View style={styles.historySection}>
          {history.length === 0 ? (
            <Text style={styles.emptyText}>No previous chats</Text>
          ) : (
            history.map((chat) => (
              <TouchableOpacity
                key={chat.id}
                onPress={() => onSelectChat(chat.id)}
                style={styles.chatItem}
              >
                <Text style={styles.chatTitle}>{chat.title}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Settings Section */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={onOpenSettings}
          >
            <Text style={styles.settingsText}>Chat Settings</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Transparent gray overlay on the rest of the screen to dismiss sidebar */}
      {visible && (
        <TouchableOpacity
          activeOpacity={1}
          style={[styles.overlay, { left: SIDEBAR_WIDTH }]}
          onPress={toggleSidebar}
        >
          <View style={{ flex: 1 }} />
        </TouchableOpacity>
      )}

      {/* Toggle button */}
      <TouchableOpacity
        style={[styles.toggleButton, visible && { left: SIDEBAR_WIDTH + 10 }]}
        onPress={toggleSidebar}
      >
        <Text style={styles.toggleText}>{visible ? "⟨" : "☰"}</Text>
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    position: "absolute",
    top: 0,
    left: 0,
    width: SIDEBAR_WIDTH,
    height: "100%",
    backgroundColor: "#24426B",
    paddingTop: 60,
    paddingHorizontal: 16,
    shadowColor: "#000",
    shadowOffset: { width: 3, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 50,
    justifyContent: "space-between",
  },
  header: {
    marginBottom: 10,
  },
  sidebarTitle: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
  },
  historySection: {
    flex: 1,
  },
  emptyText: {
    color: "#e2e1e1ff",
    fontSize: 16,
    marginTop: 10,
  },
  chatItem: {
    color: "fff",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  chatTitle: {
    fontSize: 16,
    color: "#ffffff",
  },
  divider: {
    borderTopWidth: 1,
    borderColor: "#ffffffff",
    marginVertical: 12,
  },
  footer: {
    paddingVertical: 10,
  },
  settingsButton: {
    color: "#000000ff",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  settingsText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#fff",
    marginBottom: 20,
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.25)", // semi-transparent gray
    zIndex: 60,
  },
  toggleButton: {
    position: "absolute",
    top: 50,
    left: 10,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 2,
    zIndex: 100,
    flexDirection: "row",
    marginTop: "auto",
    marginLeft: 8,
    marginBottom: "auto",
  },
  toggleText: {
    color: "black",
    fontSize: 20,
    fontWeight: "600",
  },
});
