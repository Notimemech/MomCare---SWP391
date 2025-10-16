import { useAuth } from "../../hooks/useAuth";
import { UserChat } from "./components/UserChat"
import { UserListPage } from "./components/UserList";

export const ChatPage = () => {
  const { infoUser } = useAuth();

  const isExpertOrAdmin = infoUser?.RoleName === "Expert" || infoUser?.RoleName === "Admin";

  return (
    <>
      {isExpertOrAdmin && (
        <UserListPage />
      )}
      <UserChat />
    </>
  )
}