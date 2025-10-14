import { useAuth } from "../../hooks/useAuth";
import { UserChat } from "./components/UserChat"
import { UserListPage } from "./components/UserList";

export const ChatPage = () => {
  const { infoUser } = useAuth();

  const isExpert = infoUser?.RoleName === "Expert";

  return (
    <>
      {isExpert && (
        <UserListPage />
      )}
      <UserChat />
    </>
  )
}