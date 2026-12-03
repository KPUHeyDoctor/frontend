import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { AuthValidator } from '../domain/AuthValidator';
import { authService } from '../services';
import loginImg from '../img/login.png';
import styles from './EntLog.module.css';

function EntLog() {
  const navigate = useNavigate();
  const [enter, setEnter] = useState({
    enterpriseId: '',
    enterprisePw: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setEnter((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validation = AuthValidator.validateEnterpriseLogin(enter);
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.loginEnterprise(validation.payload);
      if (result.ok) {
        navigate(ROUTES.ENTERPRISE_MAIN, { replace: true });
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert(error?.message || '로그인 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.bg}>
      <div className={styles.log}>
        <img src={loginImg} alt="로그인" />
      </div>

      <form onSubmit={handleSubmit}>
        <h4 className={styles.id}>
          <label htmlFor="enterprise-login-id">병원아이디</label>
        </h4>
        <input
          type="text"
          id="enterprise-login-id"
          className={styles.hosid}
          value={enter.enterpriseId}
          required
          autoComplete="username"
          placeholder="HeyDoctor"
          onChange={handleChange('enterpriseId')}
        />

        <h4 className={styles.pw}>
          <label htmlFor="enterprise-login-pw">병원비밀번호</label>
        </h4>
        <input
          type="password"
          id="enterprise-login-pw"
          className={styles.hospw}
          value={enter.enterprisePw}
          required
          autoComplete="current-password"
          placeholder="비밀번호"
          onChange={handleChange('enterprisePw')}
        />

        <button type="submit" className={styles.logbtn} disabled={isSubmitting}>
          LOGIN
        </button>
      </form>
    </div>
  );
}

export default EntLog;
