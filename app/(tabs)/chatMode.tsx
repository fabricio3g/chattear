import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Clipboard,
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
import Markdown from "react-native-markdown-display";
import EventSource from "react-native-sse";
import Icon from "react-native-vector-icons/FontAwesome";

import CodeHighlighter from "react-native-code-highlighter";
import { atomOneDark } from "react-syntax-highlighter/dist/esm/styles/hljs";

import EditModal from "../../components/editModal";
import ChatSidebar from "../chatSidebar";

type Message = {
  id: number;
  text: string;
  time: Date;
  streaming?: boolean;
  isUser: boolean;
};

const TypingIndicator = () => (
    <View style={styles.botMessageWrapper}>
      <View style={[styles.messageBubble, styles.botBubble]}>
        <Text style={styles.typingText}>...</Text>
      </View>
    </View>
);

export default function ChatScreen() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<{ id: number; title: string }[]>([]);
  const [inputHeight, setInputHeight] = useState(60);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);

  const scrollViewRef = useRef<ScrollView>(null);
  const esRef = useRef<EventSource | null>(null);

  // All functions (copy, edit, long-press, etc.) remain the same
  const handleCopyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Alert.alert("Copied!", "Message text has been copied to the clipboard.");
  };

  const handleEditMessage = (msg: Message) => {
    setEditingMessage(msg);
    setEditModalVisible(true);
  };

  const saveEditedMessage = (newText: string) => {
    if (!editingMessage) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === editingMessage.id ? { ...m, text: newText } : m
      )
    );
    setEditingMessage(null);
  };

  const handleLongPress = (msg: Message) => {
    Alert.alert(
      "Message Options",
      "What would you like to do?",
      [
        { text: "Copy Text", onPress: () => handleCopyToClipboard(msg.text) },
        { text: "Edit Message", onPress: () => handleEditMessage(msg) },
        { text: "Cancel", style: "cancel" },
      ],
      { cancelable: true }
    );
  };

  const appendToMessage = (id: number, chunk: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, text: m.text + chunk } : m))
    );
  };

  const finalizeStream = (id: number) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, streaming: false } : m))
    );
  };

  const buildApiMessages = () => {
    const apiMessages = messages.map((m) => ({
      role: m.isUser ? "user" : "assistant",
      content: m.text,
    }));
    if (message.trim()) {
      apiMessages.push({ role: "user", content: message });
    }
    return [{ role: "system", content: "You are a helpful assistant." }, ...apiMessages];
  };

  const handleSendStream = async () => {
    if (!message.trim() || isStreaming) return;

    const userMessage: Message = { id: Date.now(), text: message, time: new Date(), isUser: true };
    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setInputHeight(60);
    setIsStreaming(true);
    setIsWaitingForResponse(true);

    const tempId = Date.now() + 1;
    let firstChunkReceived = false;

    try {
      esRef.current = new EventSource("http://192.168.101.102:1234/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "jan-nano",
          messages: buildApiMessages(),
          temperature: 0.7,
          max_tokens: 150,
          stream: true,
        }),
      });

      esRef.current.addEventListener("message", (event) => {
        if (event.data === "[DONE]") {
          setIsWaitingForResponse(false);
          if (firstChunkReceived) {
            finalizeStream(tempId);
          }
          setIsStreaming(false);
          esRef.current?.close();
          return;
        }

        try {
          const parsed = JSON.parse(event.data);
          const delta = parsed?.choices?.[0]?.delta;
          if (delta?.content) {
            if (!firstChunkReceived) {
              firstChunkReceived = true;
              setIsWaitingForResponse(false);
              setMessages((prev) => [
                ...prev,
                { id: tempId, text: delta.content, time: new Date(), isUser: false, streaming: true },
              ]);
            } else {
              appendToMessage(tempId, delta.content);
            }
          }
        } catch (e) { console.error("Error parsing stream data:", e); }
      });

      esRef.current.addEventListener("error", (error) => {
        setIsWaitingForResponse(false);
        console.error("SSE Error:", error);
        Alert.alert("Error", "An error occurred while streaming.");
        if (firstChunkReceived) finalizeStream(tempId);
        setIsStreaming(false);
        esRef.current?.close();
      });
    } catch (err) {
      setIsWaitingForResponse(false);
      console.error("Stream error:", err);
      Alert.alert("Error", "Network error while streaming.");
      setIsStreaming(false);
    }
  };


  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages, isWaitingForResponse]);

  const markdownStyles = {
    text: { color: "#000", fontSize: 16 },
  };

  // --- THE FIX: Simplified renderer for reliable performance ---
  const renderers = {
    fence: (node: any) => {
      // 1. Use `node.content` to reliably get the raw code string.
      const code = node.content ?? '';
      const language = node.attributes?.info || 'javascript';

      return (
        <CodeHighlighter
          key={node.key}
          hljsStyle={atomOneDark}
          language={language}
          containerStyle={styles.codeContainer}
          // 2. Let hljsStyle control the text style for proper coloring.
          // By removing the textStyle prop, we prevent conflicts.
        >
          {code}
        </CodeHighlighter>
      );
    },
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ChatSidebar
        history={[]}
        onSelectChat={() => {}}
        onOpenSettings={() => {}}
      />
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          ref={scrollViewRef}
          style={styles.chatContainer}
          contentContainerStyle={{ paddingBottom: 160, paddingTop: 70 }}
        >
          {messages.length === 0 ? (
            <Text style={styles.placeholderText}>Start the conversation...</Text>
          ) : (
            messages.map((msg) => (
              <TouchableOpacity key={msg.id} onLongPress={() => handleLongPress(msg)} activeOpacity={0.8}>
                <View style={[styles.messageWrapper, msg.isUser ? styles.userMessageWrapper : styles.botMessageWrapper]}>
                  <View style={[styles.messageBubble, msg.isUser ? styles.userBubble : styles.botBubble]}>
                    {msg.isUser ? (
                      <Text style={styles.messageText}>{msg.text}</Text>
                    ) : (
                      <Markdown style={markdownStyles} rules={renderers}>{msg.text}</Markdown>
                    )}
                    <Text style={[msg.isUser ? styles.timeTextUser : styles.timeTextBot]}>
                      {msg.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
          {isWaitingForResponse && <TypingIndicator />}
        </ScrollView>

        <View style={styles.floatingInputWrapper}>
          <View style={styles.inputRow}>
            <TextInput
                style={[styles.input, { height: Math.max(60, inputHeight) }]}
                placeholder="Type your message..."
                value={message}
                onChangeText={setMessage}
                multiline
            />
            <TouchableOpacity
                activeOpacity={0.8}
                style={styles.sendButton}
                onPress={handleSendStream}
                disabled={isStreaming}>
                <Icon name={message.length > 0 && !isStreaming ? "arrow-up" : "circle"} size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

      </KeyboardAvoidingView>

      {editingMessage && (
        <EditModal
          visible={isEditModalVisible}
          initialText={editingMessage.text}
          onClose={() => setEditModalVisible(false)}
          onSave={saveEditedMessage}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f5f5f5" },
  container: { flex: 1 },
  chatContainer: { flex: 1, padding: 20 },
  placeholderText: { textAlign: "center", color: "#999", fontSize: 30, marginTop: "80%" },
  messageWrapper: { marginVertical: 6, alignItems: "flex-start" },
  userMessageWrapper: { alignItems: "flex-end" },
  botMessageWrapper: { alignItems: "flex-start" },
  messageBubble: { padding: 12, borderRadius: 18, maxWidth: "85%" },
  userBubble: { backgroundColor: "#000000ff" },
  botBubble: { backgroundColor: "#ffffffff", borderWidth: 1, borderColor: '#E5E5EA' },
  messageText: { color: "#fff", fontSize: 16 },
  timeTextUser: { color: "#999", fontSize: 12, marginTop: 6, alignSelf: "flex-end" },
  timeTextBot: { color: "#8E8E93", fontSize: 12, marginTop: 6, alignSelf: "flex-end" },
  typingText: { color: '#8E8E93', fontSize: 16, fontWeight: 'bold' },
  floatingInputWrapper: { position: "absolute", left: 16, right: 16, bottom: 20, zIndex: 10 },
  inputRow: {
    flexDirection: "row", alignItems: "flex-end", backgroundColor: "#fff", padding: 8,
    borderRadius: 30, shadowColor: "#000", shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 6,
  },
  input: {
    flex: 1, minHeight: 60, maxHeight: 120, paddingHorizontal: 14,
    paddingVertical: 15, borderRadius: 20, fontSize: 16, color: '#000',
  },
  sendButton: {
    width: 44, height: 44, justifyContent: "center", alignItems: "center",
    marginLeft: 8, backgroundColor: "#000000ff", borderRadius: 22,
  },
  codeContainer: {
    padding: 16,
    minWidth: "100%",
    borderRadius: 8,
  },
});