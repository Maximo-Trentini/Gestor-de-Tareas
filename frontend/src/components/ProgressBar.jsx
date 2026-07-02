import styles from './ProgressBar.module.css';

const ProgressBar = ({ progress }) => {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className={styles.container}>
      <div className={styles.bar}>
        <div
          className={styles.fill}
          style={{ width: `${clamped}%` }}
        />
      </div>
      <span className={styles.label}>{clamped}%</span>
    </div>
  );
};

export default ProgressBar;
