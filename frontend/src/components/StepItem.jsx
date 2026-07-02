import styles from './StepItem.module.css';

const StepItem = ({ step, onToggle, disabled }) => {
  return (
    <div className={`${styles.step} ${step.completed ? styles.completed : ''}`}>
      <button
        className={styles.checkbox}
        onClick={() => onToggle(step._id)}
        disabled={disabled}
        aria-label={step.completed ? 'Desmarcar paso' : 'Marcar como completado'}
      >
        {step.completed ? '✓' : ''}
      </button>
      <div className={styles.content}>
        <span className={styles.title}>{step.title}</span>
        {step.description && (
          <p className={styles.description}>{step.description}</p>
        )}
      </div>
    </div>
  );
};

export default StepItem;
