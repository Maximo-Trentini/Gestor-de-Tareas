import { useState, useEffect } from 'react';
import { tasksAPI, usersAPI, uploadAPI } from '../services/api';
import styles from './Admin.module.css';

const initialTaskForm = {
  title: '',
  description: '',
  image: { url: '', publicId: '' },
  steps: [{ title: '', description: '' }],
};

const Admin = () => {
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState(initialTaskForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // User management state
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'user' });

  useEffect(() => {
    loadTasks();
    loadUsers();
  }, []);

  const loadTasks = async () => {
    try {
      const { data } = await tasksAPI.getAll({});
      setTasks(data);
    } catch {
      console.error('Error al cargar tareas');
    }
  };

  const loadUsers = async () => {
    try {
      const { data } = await usersAPI.getAll();
      setUsers(data);
    } catch {
      console.error('Error al cargar usuarios');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await uploadAPI.uploadImage(file);
      setTaskForm((prev) => ({
        ...prev,
        image: { url: data.url, publicId: data.publicId },
      }));
    } catch {
      setMessage('Error al subir imagen');
    } finally {
      setUploading(false);
    }
  };

  const handleAddStep = () => {
    setTaskForm((prev) => ({
      ...prev,
      steps: [...prev.steps, { title: '', description: '' }],
    }));
  };

  const handleRemoveStep = (index) => {
    setTaskForm((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }));
  };

  const handleStepChange = (index, field, value) => {
    setTaskForm((prev) => {
      const steps = [...prev.steps];
      steps[index] = { ...steps[index], [field]: value };
      return { ...prev, steps };
    });
  };

  const handleEdit = (task) => {
    setEditingTask(task._id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      image: task.image || { url: '', publicId: '' },
      steps: task.steps.length > 0
        ? task.steps.map((s) => ({ title: s.title, description: s.description || '' }))
        : [{ title: '', description: '' }],
    });
    setActiveTab('tasks');
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setTaskForm(initialTaskForm);
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      setMessage('El título es obligatorio');
      return;
    }
    const validSteps = taskForm.steps.filter((s) => s.title.trim());
    if (validSteps.length === 0) {
      setMessage('Debe haber al menos un paso con título');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const payload = {
        ...taskForm,
        steps: validSteps,
      };
      if (editingTask) {
        await tasksAPI.update(editingTask, payload);
        setMessage('Tarea actualizada correctamente');
      } else {
        await tasksAPI.create(payload);
        setMessage('Tarea creada correctamente');
      }
      setEditingTask(null);
      setTaskForm(initialTaskForm);
      loadTasks();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error al guardar tarea');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (id) => {
    if (!confirm('¿Eliminar esta tarea?')) return;
    try {
      await tasksAPI.delete(id);
      loadTasks();
    } catch {
      setMessage('Error al eliminar tarea');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password) return;
    try {
      await usersAPI.create(newUser);
      setNewUser({ username: '', password: '', role: 'user' });
      loadUsers();
      setMessage('Usuario creado');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Error al crear usuario');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('¿Eliminar este usuario?')) return;
    try {
      await usersAPI.delete(id);
      loadUsers();
    } catch {
      setMessage('Error al eliminar usuario');
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await usersAPI.updateRole(id, role);
      loadUsers();
    } catch {
      setMessage('Error al cambiar rol');
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Panel de Administración</h1>

      {message && (
        <div className={styles.message}>
          {message}
          <button onClick={() => setMessage('')} className={styles.closeMsg}>×</button>
        </div>
      )}

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'tasks' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          Gestionar Tareas
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'users' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Gestionar Usuarios
        </button>
      </div>

      {activeTab === 'tasks' && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>
            {editingTask ? 'Editar Tarea' : 'Crear Nueva Tarea'}
          </h2>

          <form onSubmit={handleSubmitTask} className={styles.form}>
            <div className={styles.field}>
              <label>Título</label>
              <input
                type="text"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                placeholder="Nombre de la tarea"
                required
              />
            </div>

            <div className={styles.field}>
              <label>Descripción</label>
              <textarea
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                placeholder="Descripción de la tarea"
                rows={3}
              />
            </div>

            <div className={styles.field}>
              <label>Imagen</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} />
              {uploading && <p className={styles.hint}>Subiendo imagen...</p>}
              {taskForm.image.url && (
                <div className={styles.previewWrap}>
                  <img src={taskForm.image.url} alt="Preview" className={styles.preview} />
                  <button
                    type="button"
                    onClick={() => setTaskForm({ ...taskForm, image: { url: '', publicId: '' } })}
                    className={styles.removeImg}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            <div className={styles.stepsField}>
              <label>Pasos</label>
              {taskForm.steps.map((step, index) => (
                <div key={index} className={styles.stepRow}>
                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => handleStepChange(index, 'title', e.target.value)}
                    placeholder={`Paso ${index + 1}`}
                  />
                  <input
                    type="text"
                    value={step.description}
                    onChange={(e) => handleStepChange(index, 'description', e.target.value)}
                    placeholder="Descripción (opcional)"
                  />
                  {taskForm.steps.length > 1 && (
                    <button type="button" onClick={() => handleRemoveStep(index)} className={styles.removeStep}>
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={handleAddStep} className={styles.addStep}>
                + Agregar paso
              </button>
            </div>

            <div className={styles.formActions}>
              <button type="submit" className={styles.submitBtn} disabled={saving}>
                {saving ? 'Guardando...' : editingTask ? 'Actualizar Tarea' : 'Crear Tarea'}
              </button>
              {editingTask && (
                <button type="button" onClick={handleCancelEdit} className={styles.cancelBtn}>
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <h2 className={styles.sectionTitle}>Tareas Existentes</h2>
          <div className={styles.taskList}>
            {tasks.map((task) => (
              <div key={task._id} className={styles.taskRow}>
                <div className={styles.taskInfo}>
                  <strong>{task.title}</strong>
                  <span className={styles.taskProgress}>{task.progress}%</span>
                </div>
                <div className={styles.taskActions}>
                  <button onClick={() => handleEdit(task)} className={styles.editBtn}>Editar</button>
                  <button onClick={() => handleDeleteTask(task._id)} className={styles.delBtn}>Eliminar</button>
                </div>
              </div>
            ))}
            {tasks.length === 0 && <p className={styles.empty}>No hay tareas</p>}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Crear Usuario</h2>
          <form onSubmit={handleCreateUser} className={styles.form}>
            <div className={styles.field}>
              <label>Usuario</label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                placeholder="Nombre de usuario"
                required
              />
            </div>
            <div className={styles.field}>
              <label>Contraseña</label>
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                placeholder="Contraseña"
                required
                minLength={6}
              />
            </div>
            <div className={styles.field}>
              <label>Rol</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <option value="user">Usuario</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <button type="submit" className={styles.submitBtn}>Crear Usuario</button>
          </form>

          <h2 className={styles.sectionTitle}>Usuarios Existentes</h2>
          <div className={styles.userTable}>
            <div className={styles.userHeader}>
              <span>Usuario</span>
              <span>Rol</span>
              <span>Acciones</span>
            </div>
            {users.map((u) => (
              <div key={u._id} className={styles.userRow}>
                <span className={styles.userName}>{u.username}</span>
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u._id, e.target.value)}
                  className={styles.roleSelect}
                >
                  <option value="user">Usuario</option>
                  <option value="admin">Admin</option>
                </select>
                <button onClick={() => handleDeleteUser(u._id)} className={styles.delBtn}>
                  Eliminar
                </button>
              </div>
            ))}
            {users.length === 0 && <p className={styles.empty}>No hay usuarios</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
