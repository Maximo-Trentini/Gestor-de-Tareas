import { useState, useEffect, useCallback } from 'react';
import { tasksAPI } from '../services/api';
import { connectSocket, getSocket } from '../services/socket';
import TaskCard from '../components/TaskCard';
import styles from './TaskList.module.css';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      const { data } = await tasksAPI.getAll(params);
      setTasks(data);
    } catch {
      console.error('Error al cargar tareas');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const socket = connectSocket();

    socket.on('task-created', (task) => {
      setTasks((prev) => [task, ...prev]);
    });

    socket.on('task-updated', (updated) => {
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    });

    socket.on('task-deleted', (id) => {
      setTasks((prev) => prev.filter((t) => t._id !== id));
    });

    return () => {
      socket.off('task-created');
      socket.off('task-updated');
      socket.off('task-deleted');
    };
  }, []);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>Mis Tareas</h1>
        <p className={styles.heroSubtitle}>
          Gestiona y da seguimiento a tus proyectos colaborativos
        </p>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>🔍</span>
          <input
            type="text"
            placeholder="Buscar tareas..."
            value={search}
            onChange={handleSearchChange}
            className={styles.searchInput}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={styles.select}
        >
          <option value="">Todos los estados</option>
          <option value="pending">Pendiente</option>
          <option value="in_progress">En progreso</option>
          <option value="completed">Completado</option>
        </select>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Cargando tareas...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>🌱</span>
          <h3>No hay tareas</h3>
          <p>{search ? 'No se encontraron tareas con ese criterio' : 'Aún no se han creado tareas'}</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;
