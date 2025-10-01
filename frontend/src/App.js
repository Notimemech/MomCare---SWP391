import { useEffect, useState } from "react";

function App() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/user")
      .then(res => res.json())
      .then(data => {
        setUsers(data.recordset);
      })
  }, []);

  return (
    <div>
      <h1>Danh sách Users</h1>
      <ul>
        {users.map(user => (
          <li key={user.UserID}>
            <b>{user.Username}</b> - {user.Email} - {user.Phone}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
