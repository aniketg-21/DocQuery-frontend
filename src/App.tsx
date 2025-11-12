import React, { useState, useCallback, useEffect } from "react";
import "@mantine/core/styles.css";
import { AppShell, Container, Group, Stack, Image, Badge } from "@mantine/core";
import { ActionToggle } from "@components/ActionToggle";
import DropzoneButton from "@components/DropzoneButton";
import ChatHandler from "@components/ChatHandler";
import type { ChatMessage } from "types/message";
import SessionBanner from "@components/SessionBanner";
import { randomId } from "@mantine/hooks";
import { ReadyState } from "react-use-websocket";
import Toast from "@components/Toast";

const App: React.FC = () => {
  const [sessionId, setSessionId] = useState(() =>
    localStorage.getItem("session_id")
  );

  const [isBannerVisible, setIsBannerVisible] = useState(sessionId !== null);
  const [isLoading, setLoading] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [readyState, setReadyState] = useState<ReadyState>(
    ReadyState.UNINSTANTIATED
  );
  const [error, setError] = useState<string | null>(null);

  const connectionStatus = {
    [ReadyState.CONNECTING]: "Connecting...",
    [ReadyState.OPEN]: "Connected",
    [ReadyState.CLOSING]: "Closing...",
    [ReadyState.CLOSED]: "Disconnected",
    [ReadyState.UNINSTANTIATED]: "Uninstantiated",
  }[readyState];

  const loadHistory = async () => {
    if (!sessionId) return;

    await fetch(
      `${import.meta.env.VITE_SERVER_API_URL}/api/rag/interaction/${sessionId}`
    )
      .then(async (response) => {
        const data = await response.json();
        if (response.ok) {
          data.forEach((item: ChatMessage) => {
            item.id = Date.now() + randomId();
          });
          setChatHistory(() => data);
        } else setError(data.detail);
      })
      .catch(() => setError("Something went wrong!"));
  };

  const clearSession = async () => {
    if (!sessionId) return;

    await fetch(
      `${import.meta.env.VITE_SERVER_API_URL}/api/rag/interaction/${sessionId}`,
      {
        method: "DELETE",
      }
    )
      .then(async (response) => {
        const data = await response.json();
        if (response.ok) {
          setSessionId("");
        } else setError(data.detail);
      })
      .catch(() => setError("Something went wrong!"));
  };

  useEffect(() => {
    setTimeout(() => setError(null), 10000);
  }, [error]);

  useEffect(() => {
    loadHistory();
  }, [isChatVisible]);

  useEffect(() => {
    if (sessionId) {
      localStorage.setItem("session_id", sessionId);
    } else {
      localStorage.removeItem("session_id");
      setLoading(false);
      setIsBannerVisible(false);
    }
  }, [sessionId]);

  const handleUploadSuccess = useCallback((fileName: string) => {
    setIsChatVisible(true);
    setChatHistory([
      {
        id: "1",
        role: "system",
        content: `Document **"${fileName}"** uploaded successfully. I am ready to chat about its content.`,
      },
    ]);
  }, []);

  return (
    <AppShell padding="lg">
      {error && <Toast message={error} />}
      <Container size="sm">
        <Stack>
          <Group justify="space-between">
            <Image radius="md" h={92} w="auto" fit="contain" src="logo.png" />
            <Group>
              {isChatVisible && (
                <Badge
                  color={
                    readyState === ReadyState.OPEN
                      ? "green"
                      : readyState === ReadyState.CONNECTING
                      ? "yellow"
                      : "red"
                  }
                >
                  {connectionStatus}
                </Badge>
              )}
              <ActionToggle />
            </Group>
          </Group>

          {isBannerVisible && (
            <SessionBanner
              clearSession={clearSession}
              setIsBannerVisible={setIsBannerVisible}
              setIsChatVisible={setIsChatVisible}
            />
          )}
          {!isChatVisible ? (
            <Group justify="center" mt="xl" h="75vh">
              <DropzoneButton
                onUploadSuccess={handleUploadSuccess}
                loading={isLoading}
                setLoading={setLoading}
                setSessionId={setSessionId}
                setError={setError}
              />
            </Group>
          ) : (
            <ChatHandler
              loading={isLoading}
              sessionId={sessionId!}
              chatHistory={chatHistory}
              setChatHistory={setChatHistory}
              setReadyState={setReadyState}
              setError={setError}
            />
          )}
        </Stack>
      </Container>
    </AppShell>
  );
};

export default App;
