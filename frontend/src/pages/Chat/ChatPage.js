import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { UserChat } from "./components/UserChat"
import { UserListPage } from "./components/UserList";

export const ChatPage = () => {
  const { infoUser } = useAuth();
  const [selectedUser, setSelectedUser] = useState(false);

  const isExpertOrAdmin = infoUser?.RoleName === "Expert" || infoUser?.RoleName === "Admin";

  return (
    <>
      {isExpertOrAdmin && (
        <UserListPage onSelectUser={setSelectedUser}/>
      )}
      {infoUser?.RoleName === "Mom" && <UserChat/>}
      {selectedUser && isExpertOrAdmin && <UserChat/>}
    </>
  )
}