import { Notification } from "@mantine/core";
import { IconX } from "@tabler/icons-react";

interface ToastProps {
  message: string;
}

const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <Notification
      icon={<IconX size={20} />}
      color={"red"}
      withCloseButton={false}
      pos={"fixed"}
      bottom={20}
      right={20}
      style={{ zIndex: 1000 }}
    >
      {message}
    </Notification>
  );
};

export default Toast;
