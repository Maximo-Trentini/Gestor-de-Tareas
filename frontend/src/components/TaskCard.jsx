import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';
import styles from './TaskCard.module.css';

const TaskCard = ({ task }) => {
  const completedSteps = task.steps.filter((s) => s.completed).length;
  const totalSteps = task.steps.length;

  return (
    <Link to={`/tasks/${task._id}`} className={styles.card}>
      <div className={styles.imageWrap}>
        {task.image?.url ? (
          <img src={task.image.url} alt={task.title} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>
            <span>🌱</span>
          </div>
        )}
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{task.title}</h3>
        <ProgressBar progress={task.progress} />
        <p className={styles.steps}>
          {completedSteps} de {totalSteps} pasos completados
        </p>
      </div>
    </Link>
  );
};

export default TaskCard;
