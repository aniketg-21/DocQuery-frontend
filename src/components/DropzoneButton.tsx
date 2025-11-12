import { useRef } from "react";
import { IconCloudUpload, IconDownload, IconX } from "@tabler/icons-react";
import { Button, Group, Text, useMantineTheme } from "@mantine/core";
import { Dropzone, MIME_TYPES } from "@mantine/dropzone";
import classes from "./DropzoneButton.module.css";

interface DropzoneButtonProps {
  onUploadSuccess: (fileName: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  setSessionId: (id: string) => void;
  setError: (id: string) => void;
}

const DropzoneButton: React.FC<DropzoneButtonProps> = ({
  onUploadSuccess,
  loading,
  setLoading,
  setSessionId,
  setError,
}) => {
  const theme = useMantineTheme();
  const openRef = useRef<() => void>(null);
  const handleUpload = async (files: File[]) => {
    setLoading(true);

    const formData = new FormData();
    formData.append("file", files[0]);

    await fetch(`${import.meta.env.VITE_SERVER_API_URL}/api/rag/upload`, {
      method: "POST",
      body: formData,
    })
      .then(async (response) => {
        const data = await response.json();
        setLoading(false);
        if (response.ok) {
          onUploadSuccess(files[0].name);
          setSessionId(data.session_id);
        } else setError(data.detail);
      })
      .catch(() => {
        setLoading(false);
        setError("Something went wrong!");
      });
  };

  return (
    <div className={classes.wrapper}>
      <Dropzone
        openRef={openRef}
        onDrop={handleUpload}
        className={classes.dropzone}
        radius="md"
        accept={[MIME_TYPES.pdf]}
        maxSize={5 * 1024 ** 2}
        loading={loading}
        disabled={loading}
      >
        <div style={{ pointerEvents: "none" }}>
          <Group justify="center">
            <Dropzone.Accept>
              <IconDownload
                size={50}
                color={theme.colors.blue[6]}
                stroke={1.5}
              />
            </Dropzone.Accept>
            <Dropzone.Reject>
              <IconX size={50} color={theme.colors.red[6]} stroke={1.5} />
            </Dropzone.Reject>
            <Dropzone.Idle>
              <IconCloudUpload
                size={50}
                stroke={1.5}
                className={classes.icon}
              />
            </Dropzone.Idle>
          </Group>

          <Text ta="center" fw={700} fz="lg" mt="xl">
            <Dropzone.Accept>Drop files here</Dropzone.Accept>
            <Dropzone.Reject>Pdf file less than 5mb</Dropzone.Reject>
            <Dropzone.Idle>Upload Document to Start Chat</Dropzone.Idle>
          </Text>

          <Text className={classes.description}>
            Drag&apos;n&apos;drop files here to upload. We can accept only{" "}
            <i>.pdf</i> files that are less than 5mb in size.
          </Text>
        </div>
      </Dropzone>

      <Button
        className={classes.control}
        size="md"
        radius="xl"
        onClick={() => openRef.current?.()}
        disabled={loading}
      >
        Select files
      </Button>
    </div>
  );
};

export default DropzoneButton;
