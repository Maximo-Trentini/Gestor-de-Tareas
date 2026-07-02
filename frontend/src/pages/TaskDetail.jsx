import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { tasksAPI } from '../services/api';
import { connectSocket, getSocket } from '../services/socket';
import { useAuth } from '../contexts/AuthContext';
import ProgressBar from '../components/ProgressBar';
import StepItem from '../components/StepItem';
import styles from './TaskDetail.module.css';

const TaskDetail = () => {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await tasksAPI.getById(id);
        setTask(data);
      } catch {
        setError('Error al cargar la tarea');
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  useEffect(() => {
    const socket = connectSocket();
    socket.emit('join-task', id);

    const handleStepToggled = (data) => {
      if (data.taskId === id) {
        setTask(data.task);
      }
    };

    const handleTaskUpdated = (updated) => {
      if (updated._id === id) {
        setTask(updated);
      }
    };

    const handleTaskDeleted = (deletedId) => {
      if (deletedId === id) {
        navigate('/', { replace: true });
      }
    };

    socket.on('step-toggled', handleStepToggled);
    socket.on('task-updated', handleTaskUpdated);
    socket.on('task-deleted', handleTaskDeleted);

    return () => {
      socket.emit('leave-task', id);
      socket.off('step-toggled', handleStepToggled);
      socket.off('task-updated', handleTaskUpdated);
      socket.off('task-deleted', handleTaskDeleted);
    };
  }, [id, navigate]);

  const handleToggleStep = async (stepId) => {
    try {
      const { data } = await tasksAPI.toggleStep(id, stepId);
      setTask(data);
    } catch (err) {
      console.error('Error al cambiar paso:', err);
    }
  };

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;
    try {
      await tasksAPI.delete(id);
      navigate('/');
    } catch (err) {
      console.error('Error al eliminar tarea:', err);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner} />
        <p>Cargando tarea...</p>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className={styles.errorPage}>
        <span className={styles.errorIcon}>🍃</span>
        <h2>{error || 'Tarea no encontrada'}</h2>
        <Link to="/" className={styles.backLink}>Volver al inicio</Link>
      </div>
    );
  }

  const completedSteps = task.steps.filter((s) => s.completed).length;
  const totalSteps = task.steps.length;

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.backBtn}>← Volver a tareas</Link>

      <div className={styles.card}>
        <div className={styles.imageWrap}>
          {task.image?.url ? (
            <img src={task.image.url} alt={task.title} className={styles.image} />
          ) : (
            <div className={styles.placeholder}>
              <span>🌿</span>
            </div>
          )}
        </div>

        <div className={styles.body}>
          <div className={styles.header}>
            <h1 className={styles.title}>{task.title}</h1>
            {isAdmin && (
              <div className={styles.actions}>
                <button
                  onClick={() => navigate(`/admin?edit=${task._id}`)}
                  className={styles.editBtn}
                >
                  Editar
                </button>
                <button onClick={handleDelete} className={styles.deleteBtn}>
                  Eliminar
                </button>
              </div>
            )}
          </div>

          {task.description && (
            <p className={styles.description}>{task.description}</p>
          )}

          <div className={styles.progressSection}>
            <div className={styles.progressHeader}>
              <span className={styles.progressLabel}>Progreso</span>
              <span className={styles.progressCount}>
                {completedSteps} de {totalSteps} pasos
              </span>
            </div>
            <ProgressBar progress={task.progress} />
          </div>

          {task.createdBy && (
            <div className={styles.meta}>
              <span className={styles.metaLabel}>Creada por:</span>
              <span className={styles.metaValue}>{task.createdBy.username}</span>
            </div>
          )}

          {task.steps.length > 0 && (
            <div className={styles.stepsSection}>
              <h3 className={styles.stepsTitle}>Pasos</h3>
              <div className={styles.stepsList}>
                {task.steps
                  .sort((a, b) => a.order - b.order)
                  .map((step) => (
                    <StepItem
                      key={step._id}
                      step={step}
                      onToggle={handleToggleStep}
                      disabled={false}
                    />
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
