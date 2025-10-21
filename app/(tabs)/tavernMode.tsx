import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from 'react-native-vector-icons/FontAwesome';
import ChatSidebar from "../chatSidebar";

export default function ChatScreen() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<{ id: number; text: string, time: Date}[]>([]);
  const [history, setHistory] = useState<{ id: number; title: string }[]>([]);
  const [inputHeight, setInputHeight] = useState(60);
  const scrollViewRef = useRef<ScrollView>(null);
  const maxHeight = 120;

  const handleSend = () => {
  if (!message.trim()) return;

  const newMessage = {
    id: Date.now(),
    text: message,
    time: new Date(), // <-- timestamp
  };

  setMessages((prev) => [...prev, newMessage]);
  setMessage("");
  setInputHeight(40);
};


  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);
    useEffect(() => {


    console.log('Message has changed:', message);
  }, [message]);

  useEffect(() => {
    if (messages.length === 1) {
      setHistory((prev) => [
        ...prev,
        { id: Date.now(), title: `Chat ${prev.length + 1}` },
      ]);
    }
  }, [messages]);

  const handleSettings = () => {
    Alert.alert("Settings", "Here you could open a configuration screen.");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ChatSidebar
        history={history}
        onSelectChat={(id) => console.log("Open chat:", id)}
        onOpenSettings={handleSettings}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatContainer}
          contentContainerStyle={{ paddingBottom: 160 , paddingTop: 70}}
        >
          {messages.length === 0 ? (
            <Text style={styles.placeholderText}>Start the you adventure...</Text>
          ) : (
            messages.map((msg) => (
              
              <View key={msg.id} style={styles.messageWrapper}>
                <View style={styles.userBubble}>
                  <Text style={styles.messageText}>{msg.text}</Text>
                  <Text style={[styles.messageText, { color: "#999", fontSize: 12, marginTop: 6, alignSelf: "flex-end" }]}>
                    {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        <View style={styles.floatingInputWrapper}>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { height: Math.max(60, inputHeight) }]}
              placeholder="Type your message..."
              value={message}
              onChangeText={setMessage}
              multiline
              onContentSizeChange={(event) => {
                if (event.nativeEvent.contentSize.height < 60) return;
                const newHeight = Math.min(
                  event.nativeEvent.contentSize.height + 0,
                  maxHeight
                );
                setInputHeight(newHeight);
              }}
            />

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.sendButton}
              onPress={handleSend}
            >
              {message.length > 0 ? <Icon name="arrow-up" size={18} color="#fff" />  : <Icon name="circle" size={18} color="#fff" />} 
              
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { flex: 1 },
  chatContainer: { flex: 1, padding: 20 },
  placeholderText: {
    textAlign: "center",
    color: "#999",
    fontSize: 30,
    marginTop: "80%",
  },
  messageWrapper: {
    marginVertical: 6,
    alignItems: "flex-end",
  },
  userBubble: {
    backgroundColor: "#000000ff",
    padding: 10,
    borderRadius: 16,
    maxWidth: "80%",
  },
  messageText: {
    color: "#fff",
    fontSize: 16,
  },
  floatingInputWrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 20,
    backgroundColor: "transparent",
    zIndex: 10,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 6,
  },
  input: {
    flex: 1,
    minHeight: 60,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingVertical: 15,
    borderRadius: 20,
    
    fontSize: 16,
  },
  sendButton: {
    width: 40, 
    height: 40, 
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row', 
    marginTop: "auto",
    marginLeft: 8,
    marginBottom: "auto",
    backgroundColor: "#000000ff",
    borderRadius: "100%",
    padding: 12,
    
  },
  sendText: {
    color: "#fff",
    fontWeight: "600",
  },
});
