import { Button, Group, Paper, Text, Overlay } from "@mantine/core";

interface SessionBannerProps {
  clearSession: () => Promise<void>;
  setIsBannerVisible: (visible: boolean) => void;
  setIsChatVisible: (visible: boolean) => void;
}

const SessionBanner: React.FC<SessionBannerProps> = ({
  clearSession,
  setIsBannerVisible,
  setIsChatVisible,
}) => {
  const openSession = () => {
    setIsBannerVisible(false);
    setIsChatVisible(true);
  };

  return (
    <>
      <Overlay opacity={0.6} color="#000" blur={2} fixed zIndex={200} />

      <Paper
        withBorder
        p="lg"
        radius="md"
        shadow="md"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 201,
          width: 320,
        }}
      >
        <Group justify="space-between" mb="xs">
          <Text fz="md" fw={500}>
            Session Exists
          </Text>
        </Group>

        <Text c="dimmed" fz="xs">
          Session already exists. Do you want to open it or create new?
        </Text>

        <Group justify="flex-end" mt="md">
          <Button variant="default" size="xs" onClick={clearSession}>
            Create new
          </Button>
          <Button variant="outline" size="xs" onClick={openSession}>
            Open
          </Button>
        </Group>
      </Paper>
    </>
  );
};

export default SessionBanner;
