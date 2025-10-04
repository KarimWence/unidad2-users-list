import { useEffect, useState } from 'react'
import ListContainer from './components/ListContainer'
import ListItem from './components/ListItem'
import FormWithInput from './components/FormWithInput'
import { useUsers } from './hooks/useUsers'
import type { User } from './types/User.type'

function App() {
  const { fetchAllIUsers, createUser, updateUser, deleteUser} = useUsers()
  const [list, setList] = useState<User[]>([]);
  const [editingid, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const users = await fetchAllIUsers();
        setList(users);
      } catch (error) {
        console.error("Error fetching users:", error);
        setList([]);
      }
    };
    fetchUsers();
  }, [fetchAllIUsers]);

  const handleOnsSubmit = async ({ name, email }: { name: string; email: string }) => {
    if(!name || !email) return;

    const newUser = {
      id: Math.floor(Math.random() * 10000),
      name,
      email,
      created: new Date().toISOString(),
    };

    try {
      const created = await createUser(newUser);
      setList([...list, created]);
    } catch (error) {
      console.error("Error creating user:", error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteUser(id);
      setList(list.filter(user => user.id !== id));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleEditSubmit = async ({ name, email }: { name: string; email: string }) => {
    if (editingid === null) return;

    const updatedUser = {
      id: editingid,
      name,
      email,
      created: new Date().toISOString(),
    };

    try {
      const updated = await updateUser(updatedUser);
      setList(list.map(user => user.id === editingid ? updated : user));
      setEditingId(null);
    } catch (error) {
      console.error("Error updating user:", error);
    }
  };

  return (
    <div className='container'>
      <h1>Usuarios</h1>

      {editingid === null ? (
        <FormWithInput buttonText="Agregar" onSubmit={handleOnsSubmit} />
      ) : (
        <FormWithInput
          buttonText="Guardar"
          onSubmit={handleEditSubmit}
          initialValues={list.find(user => user.id === editingid) || {name : '', email: ''}}
        />
      )}

      <ListContainer>
        {list.map(user => (
          <ListItem key={user.id}>
            {user.id}: {user.name} - ({user.email})
            <div>
              <button onClick={() => setEditingId(user.id)}>Editar</button>
              <button onClick={() => handleDelete(user.id)}>Eliminar</button>
            </div>
          </ListItem>
        ))}
      </ListContainer>
    </div>
  )
}

export default App
