import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  type SetStateAction,
  type Dispatch,
} from "react";
import "@mantine/core/styles.css";
import {
  Button,
  Card,
  Group,
  ScrollArea,
  Stack,
  Text,
  Textarea,
  Loader,
  Box,
  LoadingOverlay,
} from "@mantine/core";
import { IconSend } from "@tabler/icons-react";
import useWebSocket, { ReadyState } from "react-use-websocket";
import type { ChatMessage } from "./../types/message";
import MessageBubble from "@components/Message";
import AudioRecorder from "@components/AudioRecorder";

interface ChatHandlerProps {
  loading: boolean;
  sessionId: string;
  chatHistory: ChatMessage[];
  setChatHistory: Dispatch<SetStateAction<ChatMessage[]>>;
  setReadyState: Dispatch<SetStateAction<ReadyState>>;
  setError: Dispatch<SetStateAction<string | null>>;
}

const ChatHandler: React.FC<ChatHandlerProps> = ({
  loading,
  sessionId,
  chatHistory,
  setChatHistory,
  setReadyState,
  setError,
}) => {
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const { sendMessage, lastMessage, readyState } = useWebSocket(
    `${import.meta.env.VITE_SOCKET_URL}/interaction/${sessionId}`,
    {
      shouldReconnect: () => true,
    }
  );

  const scrollViewport = useRef<HTMLDivElement>(null);

  const handleSendMessage = useCallback(() => {
    const trimmed = inputMessage.trim();
    if (!trimmed || readyState !== ReadyState.OPEN) return;

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: trimmed,
    };
    setChatHistory((prev) => [...prev, newUserMsg]);
    setIsTyping(true);
    sendMessage(trimmed);
    setInputMessage("");
  }, [inputMessage, readyState, sendMessage]);

  useEffect(() => {
    if (!lastMessage) return;
    console.log(lastMessage);

    setIsTyping(false);
    setChatHistory((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: "system",
        content: lastMessage.data,
      },
    ]);
  }, [lastMessage]);

  useEffect(() => {
    if (scrollViewport.current) {
      scrollViewport.current.scrollTo({
        top: scrollViewport.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [chatHistory, isTyping]);

  useEffect(() => setReadyState(readyState), [readyState]);

  const isInputDisabled = readyState !== ReadyState.OPEN;

  return (
    <Stack>
      <Box pos="relative">
        <LoadingOverlay
          visible={loading}
          zIndex={2000}
          overlayProps={{ radius: "sm", blur: 2 }}
        />
      </Box>
      <ScrollArea
        h={400}
        viewportRef={scrollViewport}
        offsetScrollbars
        type="always"
      >
        <Stack>
          {chatHistory.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          {isTyping && (
            <Group>
              <Loader size="sm" color="dark" />
              <Text size="sm" c="dimmed">
                Thinking...
              </Text>
            </Group>
          )}
        </Stack>
      </ScrollArea>
      <Card radius="xl" shadow="md" p="sm" mt="sm">
        <Textarea
          placeholder="Message AI Document Assistant"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          autosize
          minRows={1}
          maxRows={5}
          variant="unstyled"
          style={{
            flexGrow: 1,
            paddingLeft: 12,
            fontSize: 14,
          }}
          disabled={isInputDisabled}
        />

        <Group justify="flex-end" gap="xs" ml="xs">
          {!inputMessage.trim() && (
            <AudioRecorder
              sendMessage={sendMessage}
              disabled={isInputDisabled}
              setError={setError}
            />
          )}

          {inputMessage.trim() && (
            <Button
              variant="subtle"
              color="gray"
              size="sm"
              radius="xl"
              onClick={handleSendMessage}
              disabled={isInputDisabled}
              title="Send prompt"
            >
              <IconSend size={20} />
            </Button>
          )}
        </Group>
      </Card>
    </Stack>
  );
};

export default ChatHandler;
