import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { AuthValidator } from '../domain/AuthValidator';
import { authService } from '../services';
import joinImg from '../img/join.png';
import styles from './EntJoin.module.css';

function EntJoin() {
  const navigate = useNavigate();
  const [enter, setEnter] = useState({
    enterpriseName: '',
    enterpriseId: '',
    enterprisePw: '',
    enterprisePwToCheck: '',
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

    const validation = AuthValidator.validateEnterpriseJoin(enter);
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await authService.joinEnterprise(validation.payload);
      if (result.ok) {
        alert('회원가입이 완료되었습니다.');
        navigate(ROUTES.ENTERPRISE_LOGIN, { replace: true });
      } else {
        alert(result.message);
      }
    } catch (error) {
      alert(error?.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.bg}>
      <div className={styles.join}>
        <img src={joinImg} alt="회원가입" />
      </div>

      <form onSubmit={handleSubmit}>
        <h4 className={styles.name}>
          <label htmlFor="enterprise-join-name">이름</label>
        </h4>
        <input
          type="text"
          id="enterprise-join-name"
          className={styles.hosname}
          value={enter.enterpriseName}
          required
          autoComplete="organization"
          placeholder="병원 이름"
          onChange={handleChange('enterpriseName')}
        />

        <h4 className={styles.id}>
          <label htmlFor="enterprise-join-id">병원아이디</label>
        </h4>
        <input
          type="text"
          id="enterprise-join-id"
          className={styles.hosid}
          value={enter.enterpriseId}
          required
          autoComplete="username"
          placeholder="HeyDoctor"
          onChange={handleChange('enterpriseId')}
        />

        <h4 className={styles.pw}>
          <label htmlFor="enterprise-join-pw">병원비밀번호</label>
        </h4>
        <input
          type="password"
          id="enterprise-join-pw"
          className={styles.hospw}
          value={enter.enterprisePw}
          required
          autoComplete="new-password"
          placeholder="비밀번호"
          onChange={handleChange('enterprisePw')}
        />

        <h4 className={styles.pw}>
          <label htmlFor="enterprise-join-pw-confirm">병원비밀번호 확인</label>
        </h4>
        <input
          type="password"
          id="enterprise-join-pw-confirm"
          className={styles.hospw}
          value={enter.enterprisePwToCheck}
          required
          autoComplete="new-password"
          placeholder="동일한 비밀번호를 입력해주세요."
          onChange={handleChange('enterprisePwToCheck')}
        />

        <button type="submit" className={styles.joinbtn} disabled={isSubmitting}>
          JOIN
        </button>
      </form>
    </div>
  );
}

export default EntJoin;
