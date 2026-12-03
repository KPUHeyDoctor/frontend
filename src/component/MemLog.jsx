import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { AuthValidator } from '../domain/AuthValidator';
import { authService } from '../services';
import loginImg from '../img/login.png';
import styles from './MemLog.module.css';

function MemLog() {
  const navigate = useNavigate();
  const [member, setMember] = useState({
    phoneNum: '',
    rrNum: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setMember((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const validation = AuthValidator.validateMemberLogin(member);
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.loginMember(validation.payload);
      if (result.ok) {
        navigate(ROUTES.HOME, { replace: true });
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
          <label htmlFor="member-phone">전화번호</label>
        </h4>
        <input
          type="tel"
          id="member-phone"
          className={styles.phonenum}
          value={member.phoneNum}
          required
          autoComplete="tel"
          placeholder="010-0000-0000"
          onChange={handleChange('phoneNum')}
        />

        <h4 className={styles.pw}>
          <label htmlFor="member-rrn">주민등록번호</label>
        </h4>
        <input
          type="password"
          id="member-rrn"
          className={styles.rrnum}
          value={member.rrNum}
          required
          autoComplete="off"
          placeholder="000000-0000000"
          onChange={handleChange('rrNum')}
        />

        <button type="submit" className={styles.logbtn} disabled={isSubmitting}>
          LOGIN
        </button>
      </form>
    </div>
  );
}

export default MemLog;
