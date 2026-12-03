import { Link } from 'react-router-dom';
import MobileAppShell from './MobileAppShell';
import styles from './MobileAuthShell.module.css';

/**
 * Wraps existing Login/Join forms cleanly inside the Mobile App Shell
 * without duplicating form state, validation, or PII masking logic.
 */
function MobileAuthShell({ title, backTo, footerPrompt, footerLabel, footerTo, children }) {
  return (
    <MobileAppShell title={title} showBack backTo={backTo}>
      <div className={styles.wrapper}>{children}</div>
      {footerTo && footerLabel && (
        <p className={styles.footerNote}>
          {footerPrompt}
          <Link to={footerTo} className={styles.footerLink}>
            {footerLabel}
          </Link>
        </p>
      )}
    </MobileAppShell>
  );
}

export default MobileAuthShell;
