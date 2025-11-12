import { Card, Group, Text } from "@mantine/core";
import type { ChatMessage } from "../types/message";

const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === "user";

  const renderText = (text: string) =>
    text
      .split("**")
      .map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i}>{part}</strong>
        ) : (
          <span key={i}>{part}</span>
        )
      );

  const renderAudio = (blob: Blob) => URL.createObjectURL(blob);

  return (
    <Group
      justify={isUser ? "flex-end" : "flex-start"}
      align="flex-end"
      mt="xs"
      mb="xs"
    >
      {message.content instanceof Blob ? (
        <audio controls src={renderAudio(message.content)} />
      ) : (
        <Card
          radius="lg"
          shadow="sm"
          style={{
            backgroundColor: isUser ? "#1E1E1E" : "white",
            color: isUser ? "white" : "#1E1E1E",
            maxWidth: "80%",
          }}
        >
          <Text size="sm">{renderText(message.content)}</Text>
        </Card>
      )}
    </Group>
  );
};

export default MessageBubble;
